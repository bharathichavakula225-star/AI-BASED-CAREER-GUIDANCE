import { auth } from '@/src/firebase';
import { recordAiUsage } from '@/src/services/dataService';
import type { AIServiceType, Language } from '@/src/types/career';
import type { UnifiedAIResponse } from '@/src/lib/aiSafety';

export interface SafeClientStudentContext {
  classLevel: '9' | '10';
  board: string;
  state: string;
  interests: string[];
  favouriteSubjects: string[];
  strengths: string[];
  topMatchedCareers: string[];
  dimensionScores: Record<string, number> | null;
}

export interface AIResponseWithMeta extends UnifiedAIResponse {
  meta?: {
    latencyMs?: number;
    promptChars?: number;
    responseChars?: number;
    cached?: boolean;
  };
}

export interface ServerAIMetrics {
  model: string;
  geminiConfigured: boolean;
  totalRequests: number;
  cacheHits: number;
  cacheEntries: number;
  rateLimited: number;
  safetyFlagged: number;
  errors: number;
  avgLatencyMs: number;
  byService: Record<AIServiceType, number>;
}

async function postAI<TBody extends Record<string, unknown>>(
  endpoint: string,
  serviceType: AIServiceType,
  language: Language,
  body: TBody
): Promise<AIResponseWithMeta> {
  const user = auth.currentUser;
  const idToken = user ? await user.getIdToken() : '';
  const startedAt = Date.now();

  if (!idToken) {
    throw new Error(
      language === 'te'
        ? 'AI సేవలను ఉపయోగించడానికి దయచేసి ముందుగా సైన్ ఇన్ చేయండి.'
        : 'Please sign in to access AI Career Navigator guidance.'
    );
  }

  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    if (user) {
      void recordAiUsage({
        userUid: user.uid,
        serviceType,
        language,
        model: 'gemini-4-hydrogen',
        promptChars: JSON.stringify(body).length,
        responseChars: 0,
        latencyMs: Date.now() - startedAt,
        cached: false,
        status: 'error',
      });
    }
    throw new Error(
      language === 'te'
        ? 'నెట్‌వర్క్ సమస్య కారణంగా AI సర్వర్‌కు కనెక్ట్ కాలేకపోయాము.'
        : 'Network error while reaching AI Career Navigator. Please check your connection and try again.'
    );
  }

  const data = (await res.json().catch(() => ({}))) as AIResponseWithMeta & { error?: string };
  const latencyMs = data.meta?.latencyMs ?? Date.now() - startedAt;

  if (!res.ok) {
    if (user) {
      void recordAiUsage({
        userUid: user.uid,
        serviceType,
        language,
        model: 'gemini-4-hydrogen',
        promptChars: JSON.stringify(body).length,
        responseChars: 0,
        latencyMs,
        cached: false,
        status: res.status === 429 ? 'rate_limited' : 'error',
      });
    }
    throw new Error(data.error || `AI request failed (${res.status})`);
  }

  if (user) {
    void recordAiUsage({
      userUid: user.uid,
      serviceType,
      language,
      model: 'gemini-4-hydrogen',
      promptChars: data.meta?.promptChars ?? JSON.stringify(body).length,
      responseChars: data.meta?.responseChars ?? JSON.stringify(data).length,
      latencyMs,
      cached: Boolean(data.cached || data.meta?.cached),
      status: 'success',
    });
  }

  return data;
}

export async function askCareerMentor(params: {
  message: string;
  language: Language;
  history: { role: 'user' | 'assistant'; text: string }[];
  useStudentContext: boolean;
  studentContext: SafeClientStudentContext | null;
}) {
  return postAI('/api/ai/mentor', 'mentor', params.language, params);
}

export async function explainCareerWithAI(params: {
  careerId: string;
  careerTitle: string;
  language: Language;
  useStudentContext?: boolean;
  studentContext?: SafeClientStudentContext | null;
}) {
  return postAI('/api/ai/explain', 'explain', params.language, params);
}

export async function generateAIReportSummary(params: {
  language: Language;
  overallCoverage: number;
  confidenceLevel: 'low' | 'moderate' | 'high';
  studentContext: SafeClientStudentContext;
}) {
  return postAI('/api/ai/report', 'report', params.language, params);
}

export async function askEducationGuidance(params: {
  streamCode: string;
  question: string;
  language: Language;
  useStudentContext?: boolean;
  studentContext?: SafeClientStudentContext | null;
}) {
  return postAI('/api/ai/education-guidance', 'education_guidance', params.language, params);
}

export async function fetchServerAIMetrics(): Promise<ServerAIMetrics | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const idToken = await user.getIdToken();
  const res = await fetch('/api/ai/metrics', {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) return null;
  return (await res.json()) as ServerAIMetrics;
}

export function buildSafeStudentContext(params: {
  profile: {
    classLevel: '9' | '10';
    board: string;
    state: string;
    interests: string[];
    favouriteSubjects: string[];
    strengths: string[];
  } | null;
  latestResult: {
    classLevel: '9' | '10';
    dimensionScores: Record<string, number>;
  } | null;
  recommendations: { career?: { titleEn: string } | null; careerId: string }[];
}): SafeClientStudentContext | null {
  const { profile, latestResult, recommendations } = params;
  if (!profile && !latestResult) return null;
  return {
    classLevel: profile?.classLevel || latestResult?.classLevel || '10',
    board: profile?.board || 'CBSE',
    state: profile?.state || 'India',
    interests: profile?.interests || [],
    favouriteSubjects: profile?.favouriteSubjects || [],
    strengths: profile?.strengths || [],
    topMatchedCareers: recommendations
      .slice(0, 4)
      .map((r) => r.career?.titleEn || r.careerId),
    dimensionScores: latestResult?.dimensionScores || null,
  };
}

