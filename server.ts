import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import {
  validateEducationGuidanceRequest,
  validateExplainRequest,
  validateMentorRequest,
  validateReportRequest,
} from './src/lib/mentorRequestValidator';
import {
  AIServiceError,
  checkRateLimit,
  getAIMetricsSnapshot,
  runCareerExplainAI,
  runCareerMentorAI,
  runCareerReportAI,
  runEducationGuidanceAI,
} from './server/aiService';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Load Firebase projectId and databaseId for server-side ID token verification
let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
let firebaseDatabaseId = process.env.FIREBASE_DATABASE_ID || '(default)';
try {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    firebaseProjectId = parsed.projectId || firebaseProjectId;
    firebaseDatabaseId = parsed.firestoreDatabaseId || firebaseDatabaseId;
  }
} catch {
  // Ignore if config file is absent
}

const BOOTSTRAP_ADMIN_EMAILS = new Set([
  'bharathichavakula6@gmail.com',
  'bharathichavakula225@gmail.com',
]);

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

interface AuthenticatedRequest extends Request {
  authUid?: string;
  authEmail?: string;
  authEmailVerified?: boolean;
  authAdminClaim?: boolean;
  authToken?: string;
  requestId?: string;
}

function attachRequestId(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const incoming = req.headers['x-request-id'];
  const requestId =
    typeof incoming === 'string' && incoming.trim().length > 0
      ? incoming.trim().slice(0, 64)
      : crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('x-request-id', requestId);
  next();
}

async function verifyFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to use AI Career Navigator services.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || !firebaseProjectId) {
    res.status(401).json({ error: 'Invalid authentication context.' });
    return;
  }

  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${firebaseProjectId}`,
      audience: firebaseProjectId,
    });
    if (!payload.sub) {
      res.status(401).json({ error: 'Invalid user token.' });
      return;
    }
    req.authUid = payload.sub;
    req.authEmail = typeof payload.email === 'string' ? payload.email : '';
    req.authEmailVerified = Boolean(payload.email_verified);
    req.authAdminClaim = payload.admin === true || payload.role === 'admin';
    req.authToken = token;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired or invalid token. Please sign in again.' });
  }
}

async function verifyAdminAccess(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.authUid || !req.authEmailVerified) {
    res.status(403).json({ error: 'Verified administrator credentials are required.' });
    return;
  }
  if (req.authAdminClaim || (req.authEmail && BOOTSTRAP_ADMIN_EMAILS.has(req.authEmail.toLowerCase()))) {
    next();
    return;
  }
  if (!req.authToken || !firebaseProjectId) {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }
  try {
    const userDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseProjectId)}/databases/${encodeURIComponent(firebaseDatabaseId)}/documents/users/${encodeURIComponent(req.authUid)}`;
    const docRes = await fetch(userDocUrl, {
      headers: { Authorization: `Bearer ${req.authToken}` },
    });
    if (docRes.ok) {
      const json = (await docRes.json()) as {
        fields?: { role?: { stringValue?: string }; active?: { booleanValue?: boolean } };
      };
      if (json.fields?.role?.stringValue === 'admin' && json.fields?.active?.booleanValue === true) {
        next();
        return;
      }
    }
  } catch {
    // Fall through to 403
  }
  res.status(403).json({ error: 'Administrator privileges required.' });
}

function enforceRateLimit(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const rateKey = req.authUid || req.ip || 'anonymous';
  const check = checkRateLimit(rateKey);
  if (!check.allowed) {
    res.setHeader('Retry-After', String(check.retryAfterSeconds));
    res.status(429).json({
      error: `Rate limit reached. Please wait ${check.retryAfterSeconds} seconds before sending another AI request.`,
    });
    return;
  }
  next();
}

function logNonPiiTelemetry(params: {
  requestId: string;
  endpoint: string;
  status: number;
  latencyMs?: number;
  cached?: boolean;
  safetyFlagged?: boolean;
}) {
  console.info(
    JSON.stringify({
      tag: 'ai_gateway',
      requestId: params.requestId,
      endpoint: params.endpoint,
      status: params.status,
      latencyMs: params.latencyMs ?? 0,
      cached: Boolean(params.cached),
      safetyFlagged: Boolean(params.safetyFlagged),
    })
  );
}

function handleAIError(req: AuthenticatedRequest, res: Response, endpoint: string, err: unknown): void {
  const requestId = req.requestId || 'unknown';
  if (err instanceof AIServiceError) {
    logNonPiiTelemetry({ requestId, endpoint, status: err.status });
    res.status(err.status).json({ error: err.message, request_id: requestId });
    return;
  }
  const msg = err instanceof Error ? err.message : String(err);
  logNonPiiTelemetry({ requestId, endpoint, status: 500 });
  console.error(`[${requestId}] Unexpected error on ${endpoint}:`, msg);
  res.status(500).json({ error: 'Unable to complete AI request right now. Please try again.', request_id: requestId });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.use(attachRequestId);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      geminiConfigured: Boolean((process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim()),
      firebaseProjectIdConfigured: Boolean(firebaseProjectId),
      firebaseDatabaseConfigured: Boolean(firebaseDatabaseId),
    });
  });

  app.get('/api/ai/metrics', verifyFirebaseAuth, verifyAdminAccess, (_req: AuthenticatedRequest, res: Response) => {
    res.json(getAIMetricsSnapshot());
  });

  app.post('/api/ai/mentor', verifyFirebaseAuth, enforceRateLimit, async (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId || crypto.randomUUID();
    const validation = validateMentorRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error, request_id: requestId });
      return;
    }

    try {
      const result = await runCareerMentorAI(validation, requestId);
      logNonPiiTelemetry({
        requestId,
        endpoint: '/api/ai/mentor',
        status: 200,
        latencyMs: result.latencyMs,
        cached: result.cached,
        safetyFlagged: result.safetyFlagged,
      });

      const d = result.data;
      res.json({
        ...d,
        // Legacy compatibility aliases for existing UI consumers
        reply: d.summary,
        whySuggestedOrRelevant: d.matching_reasons.join('; '),
        skillsToDevelop: d.skills_to_develop,
        educationOptions: d.education_pathways,
        practicalNextSteps: d.next_steps,
        clarifyingQuestion: d.clarifying_question || '',
        informationGapNote: d.limitations,
        meta: {
          latencyMs: result.latencyMs,
          promptChars: result.promptChars,
          responseChars: result.responseChars,
          cached: result.cached,
        },
      });
    } catch (err) {
      handleAIError(req, res, '/api/ai/mentor', err);
    }
  });

  app.post('/api/ai/explain', verifyFirebaseAuth, enforceRateLimit, async (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId || crypto.randomUUID();
    const validation = validateExplainRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error, request_id: requestId });
      return;
    }

    try {
      const result = await runCareerExplainAI(validation, requestId);
      logNonPiiTelemetry({
        requestId,
        endpoint: '/api/ai/explain',
        status: 200,
        latencyMs: result.latencyMs,
        cached: result.cached,
        safetyFlagged: result.safetyFlagged,
      });
      res.json({
        ...result.data,
        meta: {
          latencyMs: result.latencyMs,
          promptChars: result.promptChars,
          responseChars: result.responseChars,
          cached: result.cached,
        },
      });
    } catch (err) {
      handleAIError(req, res, '/api/ai/explain', err);
    }
  });

  app.post('/api/ai/report', verifyFirebaseAuth, enforceRateLimit, async (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId || crypto.randomUUID();
    const validation = validateReportRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error, request_id: requestId });
      return;
    }

    try {
      const result = await runCareerReportAI(validation, requestId);
      logNonPiiTelemetry({
        requestId,
        endpoint: '/api/ai/report',
        status: 200,
        latencyMs: result.latencyMs,
        cached: result.cached,
        safetyFlagged: result.safetyFlagged,
      });
      res.json({
        ...result.data,
        meta: {
          latencyMs: result.latencyMs,
          promptChars: result.promptChars,
          responseChars: result.responseChars,
          cached: result.cached,
        },
      });
    } catch (err) {
      handleAIError(req, res, '/api/ai/report', err);
    }
  });

  app.post('/api/ai/education-guidance', verifyFirebaseAuth, enforceRateLimit, async (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId || crypto.randomUUID();
    const validation = validateEducationGuidanceRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error, request_id: requestId });
      return;
    }

    try {
      const result = await runEducationGuidanceAI(validation, requestId);
      logNonPiiTelemetry({
        requestId,
        endpoint: '/api/ai/education-guidance',
        status: 200,
        latencyMs: result.latencyMs,
        cached: result.cached,
        safetyFlagged: result.safetyFlagged,
      });
      res.json({
        ...result.data,
        meta: {
          latencyMs: result.latencyMs,
          promptChars: result.promptChars,
          responseChars: result.responseChars,
          cached: result.cached,
        },
      });
    } catch (err) {
      handleAIError(req, res, '/api/ai/education-guidance', err);
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Career Navigator server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
