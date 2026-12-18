import { GoogleGenAI } from '@google/genai';
import { CAREERS_LIBRARY } from '../src/data/careersData';
import { EDUCATION_PATHS } from '../src/data/educationPathsData';
import {
  UNIFIED_AI_JSON_SCHEMA,
  selectRelevantCatalogContext,
  validateAndSanitizeAIResponse,
  type UnifiedAIResponse,
} from '../src/lib/aiSafety';
import type {
  ValidatedEducationGuidanceRequest,
  ValidatedExplainRequest,
  ValidatedMentorRequest,
  ValidatedReportRequest,
} from '../src/lib/mentorRequestValidator';
import type { AIServiceType, Language } from '../src/types/career';

export const GEMINI_MODEL = 'gemini-4-hydrogen';
const REQUEST_TIMEOUT_MS = 25_000;
const MAX_RETRIES = 2;

// Sliding-window per-UID/IP rate limiter: 20 requests per 60 seconds
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateLimitStore = new Map<string, number[]>();

// Bounded LRU cache (15 min TTL, max 100 entries) strictly for non-personal queries
const CACHE_TTL_MS = 15 * 60_000;
const CACHE_MAX_ENTRIES = 100;
interface CacheEntry {
  data: UnifiedAIResponse;
  expiresAt: number;
}
const responseCache = new Map<string, CacheEntry>();

const metrics = {
  totalRequests: 0,
  cacheHits: 0,
  rateLimited: 0,
  safetyFlagged: 0,
  errors: 0,
  totalLatencyMs: 0,
  byService: {
    mentor: 0,
    explain: 0,
    report: 0,
    education_guidance: 0,
  } as Record<AIServiceType, number>,
};

export function checkRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (rateLimitStore.get(key) || []).filter((ts) => ts > windowStart);

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    metrics.rateLimited += 1;
    const oldest = timestamps[0] || now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateLimitStore.set(key, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  if (rateLimitStore.size > 500) {
    // Periodic pruning of stale keys
    for (const [k, list] of rateLimitStore.entries()) {
      if (list.every((ts) => ts <= windowStart)) {
        rateLimitStore.delete(k);
      }
    }
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

function getCached(cacheKey: string): UnifiedAIResponse | null {
  const entry = responseCache.get(cacheKey);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(cacheKey);
    return null;
  }
  // Refresh LRU order
  responseCache.delete(cacheKey);
  responseCache.set(cacheKey, entry);
  return entry.data;
}

function setCached(cacheKey: string, data: UnifiedAIResponse): void {
  if (responseCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(cacheKey, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

export function getAIMetricsSnapshot() {
  const completed = Math.max(1, metrics.totalRequests - metrics.errors);
  return {
    model: GEMINI_MODEL,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    totalRequests: metrics.totalRequests,
    cacheHits: metrics.cacheHits,
    cacheEntries: responseCache.size,
    rateLimited: metrics.rateLimited,
    safetyFlagged: metrics.safetyFlagged,
    errors: metrics.errors,
    avgLatencyMs: Math.round(metrics.totalLatencyMs / completed),
    byService: { ...metrics.byService },
  };
}

export class AIServiceError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function isTransientError(msg: string): boolean {
  const upper = msg.toUpperCase();
  return (
    upper.includes('429') ||
    upper.includes('503') ||
    upper.includes('500') ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('TIMEOUT') ||
    upper.includes('ECONNRESET') ||
    upper.includes('FETCH')
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function invokeGeminiStructured(params: {
  serviceType: AIServiceType;
  language: Language;
  promptInput: string;
  systemInstruction: string;
  requestId: string;
}): Promise<{
  data: UnifiedAIResponse;
  safetyFlagged: boolean;
  latencyMs: number;
  promptChars: number;
  responseChars: number;
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AIServiceError(
      503,
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable AI guidance.'
    );
  }

  const startedAt = Date.now();
  metrics.totalRequests += 1;
  metrics.byService[params.serviceType] += 1;

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const interaction = await Promise.race([
        ai.interactions.create({
          model: GEMINI_MODEL,
          input: params.promptInput,
          system_instruction: params.systemInstruction,
          store: false, // Child privacy: zero server retention
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: UNIFIED_AI_JSON_SCHEMA,
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT: Gemini request exceeded 25s limit')), REQUEST_TIMEOUT_MS)
        ),
      ]);

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new AIServiceError(502, 'AI service returned an empty response. Please try again.');
      }

      const parsed = JSON.parse(rawText);
      const checked = validateAndSanitizeAIResponse(parsed, params.language);
      if (!checked.ok) {
        throw new AIServiceError(502, checked.error);
      }

      if (checked.safetyFlagged) {
        metrics.safetyFlagged += 1;
      }

      const latencyMs = Date.now() - startedAt;
      metrics.totalLatencyMs += latencyMs;

      return {
        data: { ...checked.data, request_id: params.requestId },
        safetyFlagged: checked.safetyFlagged,
        latencyMs,
        promptChars: params.promptInput.length + params.systemInstruction.length,
        responseChars: rawText.length,
      };
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);

      if (msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        metrics.errors += 1;
        throw new AIServiceError(502, 'Gemini API key configuration error. Check GEMINI_API_KEY in Settings > Secrets.');
      }

      if (attempt < MAX_RETRIES && isTransientError(msg)) {
        await sleep(500 * Math.pow(2, attempt));
        continue;
      }
      break;
    }
  }

  metrics.errors += 1;
  if (lastError instanceof AIServiceError) {
    throw lastError;
  }
  const finalMsg = lastError instanceof Error ? lastError.message : String(lastError);
  if (finalMsg.includes('RESOURCE_EXHAUSTED')) {
    throw new AIServiceError(429, 'AI quota limit reached temporarily. Please wait a moment and try again.');
  }
  if (finalMsg.includes('TIMEOUT')) {
    throw new AIServiceError(504, 'AI service timed out. Please try a shorter question.');
  }
  throw new AIServiceError(500, 'Unable to reach AI Career Navigator right now. Please try again.');
}

function baseSafetyRules(language: Language): string {
  return `You are "AI Career Navigator Mentor", an educational guide for Indian students in Classes 9 and 10.
STRICT GUARDRAILS:
1. Respond strictly in ${language === 'te' ? 'clear, warm, student-friendly Telugu (తెలుగు)' : 'clear, encouraging, student-friendly English'}.
2. NEVER predict the future, NEVER claim certainty or guaranteed salaries/outcomes, and NEVER give medical/IQ/personality diagnoses.
3. NEVER rank one Class 10 stream (MPC, BiPC, MEC, CEC, Polytechnic, ITI, Vocational/NSQF) as universally superior. Explain balanced trade-offs.
4. Ground all career/stream claims in the VERIFIED CAREER CATALOG SUBSET below. If exact fees, state cutoffs, or dates are absent, state in "limitations" that local board/institution portals must be checked.
5. Encourage low-pressure exploration and conversations with parents, teachers, and school counselors.`;
}

export async function runCareerMentorAI(
  req: ValidatedMentorRequest,
  requestId: string
) {
  const catalogContext = selectRelevantCatalogContext({
    query: req.message,
    careers: CAREERS_LIBRARY,
    paths: EDUCATION_PATHS,
    topMatchedCareers: req.safeStudentContext?.topMatchedCareers,
  });

  const authorizedBlock = req.safeStudentContext
    ? `ANONYMIZED STUDENT CONTEXT (No PII):\n${JSON.stringify(req.safeStudentContext)}`
    : 'No personal assessment context attached.';

  const historyText = req.history
    .map((item) => `${item.role === 'user' ? 'Student' : 'Mentor'}: ${item.text.slice(0, 500)}`)
    .join('\n');

  const promptInput = historyText
    ? `Recent conversation:\n${historyText}\n\nStudent question:\n${req.message}`
    : `Student question:\n${req.message}`;

  const result = await invokeGeminiStructured({
    serviceType: 'mentor',
    language: req.language,
    promptInput,
    systemInstruction: `${baseSafetyRules(req.language)}\n\n${catalogContext}\n\n${authorizedBlock}`,
    requestId,
  });

  return { ...result, cached: false };
}

export async function runCareerExplainAI(
  req: ValidatedExplainRequest,
  requestId: string
) {
  const canCache = !req.safeStudentContext;
  const cacheKey = `explain:${req.language}:${req.careerId.toLowerCase()}:${req.careerTitle.toLowerCase()}`;

  if (canCache) {
    const cachedData = getCached(cacheKey);
    if (cachedData) {
      metrics.totalRequests += 1;
      metrics.byService.explain += 1;
      metrics.cacheHits += 1;
      return {
        data: { ...cachedData, cached: true, request_id: requestId },
        cached: true,
        safetyFlagged: false,
        latencyMs: 2,
        promptChars: 0,
        responseChars: JSON.stringify(cachedData).length,
      };
    }
  }

  const catalogContext = selectRelevantCatalogContext({
    query: `${req.careerId} ${req.careerTitle}`,
    careers: CAREERS_LIBRARY,
    paths: EDUCATION_PATHS,
    careerId: req.careerId,
    topMatchedCareers: req.safeStudentContext?.topMatchedCareers,
  });

  const authorizedBlock = req.safeStudentContext
    ? `ANONYMIZED STUDENT CONTEXT (No PII):\n${JSON.stringify(req.safeStudentContext)}`
    : 'General Class 9/10 exploratory explanation (no personal context).';

  const promptInput = `Explain the career "${req.careerTitle || req.careerId}" for an Indian Class 9 or 10 student. Cover why it may appeal to students, helpful school subjects, post-10th pathways (including vocational/polytechnic/ITI options), skills to build early, alternative options, and realistic limitations.`;

  const result = await invokeGeminiStructured({
    serviceType: 'explain',
    language: req.language,
    promptInput,
    systemInstruction: `${baseSafetyRules(req.language)}\n\n${catalogContext}\n\n${authorizedBlock}`,
    requestId,
  });

  if (canCache) {
    setCached(cacheKey, result.data);
  }
  return { ...result, cached: false };
}

export async function runCareerReportAI(
  req: ValidatedReportRequest,
  requestId: string
) {
  const catalogContext = selectRelevantCatalogContext({
    query: `${req.safeStudentContext.interests.join(' ')} ${req.safeStudentContext.favouriteSubjects.join(' ')}`,
    careers: CAREERS_LIBRARY,
    paths: EDUCATION_PATHS,
    topMatchedCareers: req.safeStudentContext.topMatchedCareers,
    maxCareers: 7,
  });

  const promptInput = `Summarize an exploratory assessment report for a Class ${req.safeStudentContext.classLevel} student (${req.safeStudentContext.board || 'Indian Board'}, ${req.safeStudentContext.state || 'India'}).
Response coverage: ${req.overallCoverage}% (${req.confidenceLevel} confidence).
Anonymized Assessment & Profile Summary: ${JSON.stringify(req.safeStudentContext)}
Explain strengths neutrally, highlight why the deterministic top careers appeared, suggest Class 10 pathway options and vocational alternatives, and note assessment limitations clearly.`;

  const result = await invokeGeminiStructured({
    serviceType: 'report',
    language: req.language,
    promptInput,
    systemInstruction: `${baseSafetyRules(req.language)}\n\n${catalogContext}`,
    requestId,
  });

  return { ...result, cached: false };
}

export async function runEducationGuidanceAI(
  req: ValidatedEducationGuidanceRequest,
  requestId: string
) {
  const canCache = !req.safeStudentContext;
  const cacheKey = `edu:${req.language}:${req.streamCode.toLowerCase()}:${req.question.toLowerCase().slice(0, 120)}`;

  if (canCache) {
    const cachedData = getCached(cacheKey);
    if (cachedData) {
      metrics.totalRequests += 1;
      metrics.byService.education_guidance += 1;
      metrics.cacheHits += 1;
      return {
        data: { ...cachedData, cached: true, request_id: requestId },
        cached: true,
        safetyFlagged: false,
        latencyMs: 2,
        promptChars: 0,
        responseChars: JSON.stringify(cachedData).length,
      };
    }
  }

  const catalogContext = selectRelevantCatalogContext({
    query: `${req.streamCode} ${req.question}`,
    careers: CAREERS_LIBRARY,
    paths: EDUCATION_PATHS,
    streamCode: req.streamCode,
    topMatchedCareers: req.safeStudentContext?.topMatchedCareers,
  });

  const authorizedBlock = req.safeStudentContext
    ? `ANONYMIZED STUDENT CONTEXT (No PII):\n${JSON.stringify(req.safeStudentContext)}`
    : 'General Class 10 stream comparison query.';

  const promptInput = `Provide neutral Indian post-Class 10 education pathway guidance${req.streamCode ? ` focused on "${req.streamCode}"` : ''}. ${req.question ? `Student/Parent question: ${req.question}` : 'Compare subjects, flexibility, vocational/polytechnic alternatives, and important eligibility caveats.'}`;

  const result = await invokeGeminiStructured({
    serviceType: 'education_guidance',
    language: req.language,
    promptInput,
    systemInstruction: `${baseSafetyRules(req.language)}\n\n${catalogContext}\n\n${authorizedBlock}`,
    requestId,
  });

  if (canCache) {
    setCached(cacheKey, result.data);
  }
  return { ...result, cached: false };
}
