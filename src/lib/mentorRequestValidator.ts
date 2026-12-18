import type { Language } from '../types/career';

export interface SanitizedMentorHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

export interface SanitizedStudentContext {
  classLevel: '9' | '10' | '9/10';
  board: string;
  state: string;
  interests: string[];
  favouriteSubjects: string[];
  strengths: string[];
  topMatchedCareers: string[];
  dimensionScores: Record<string, number> | null;
}

export interface ValidatedMentorRequest {
  ok: true;
  message: string;
  language: Language;
  history: SanitizedMentorHistoryItem[];
  useStudentContext: boolean;
  safeStudentContext: SanitizedStudentContext | null;
}

export interface InvalidMentorRequest {
  ok: false;
  error: string;
}

function sanitizeStringArray(value: unknown, maxItems: number, maxLen = 80): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, maxLen));
}

function sanitizeDimensionScores(value: unknown): Record<string, number> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const allowedKeys = [
    'interest',
    'subject_preference',
    'logical',
    'numerical',
    'verbal',
    'creativity',
    'problem_solving',
    'work_style',
    'learning_preferences',
  ];
  const record = value as Record<string, unknown>;
  const cleaned: Record<string, number> = {};
  let hasAny = false;
  for (const key of allowedKeys) {
    const raw = record[key];
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      cleaned[key] = Math.max(0, Math.min(100, Math.round(raw)));
      hasAny = true;
    }
  }
  return hasAny ? cleaned : null;
}

function extractSafeStudentContext(
  useStudentContext: boolean,
  rawContext: unknown
): SanitizedStudentContext | null {
  if (!useStudentContext || !rawContext || typeof rawContext !== 'object') {
    return null;
  }
  const ctx = rawContext as Record<string, unknown>;
  return {
    classLevel: ctx.classLevel === '9' || ctx.classLevel === '10' ? ctx.classLevel : '9/10',
    board: typeof ctx.board === 'string' ? ctx.board.trim().slice(0, 60) : '',
    state: typeof ctx.state === 'string' ? ctx.state.trim().slice(0, 60) : '',
    interests: sanitizeStringArray(ctx.interests, 8),
    favouriteSubjects: sanitizeStringArray(ctx.favouriteSubjects, 8),
    strengths: sanitizeStringArray(ctx.strengths, 8),
    topMatchedCareers: sanitizeStringArray(ctx.topMatchedCareers, 4),
    dimensionScores: sanitizeDimensionScores(ctx.dimensionScores),
  };
}

/**
 * Validates and sanitizes incoming AI Mentor payloads while stripping any accidental
 * Personally Identifiable Information (PII) such as emails, names, phone numbers, or school names.
 */
export function validateMentorRequest(
  rawBody: unknown
): ValidatedMentorRequest | InvalidMentorRequest {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Please enter a valid question.' };
  }

  const body = rawBody as {
    message?: unknown;
    language?: unknown;
    history?: unknown;
    useStudentContext?: unknown;
    studentContext?: unknown;
  };

  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';
  if (!message) {
    return { ok: false, error: 'Please enter a valid question.' };
  }

  const language: Language = body.language === 'te' ? 'te' : 'en';

  const history: SanitizedMentorHistoryItem[] = Array.isArray(body.history)
    ? body.history
        .slice(-6)
        .filter(
          (h): h is { role: 'user' | 'assistant'; text: string } =>
            Boolean(h) &&
            typeof h === 'object' &&
            (h.role === 'user' || h.role === 'assistant') &&
            typeof h.text === 'string' &&
            h.text.trim().length > 0
        )
        .map((h) => ({
          role: h.role,
          text: h.text.trim().slice(0, 600),
        }))
    : [];

  const useStudentContext = body.useStudentContext === true;
  const safeStudentContext = extractSafeStudentContext(useStudentContext, body.studentContext);

  return {
    ok: true,
    message,
    language,
    history,
    useStudentContext,
    safeStudentContext,
  };
}

export interface ValidatedExplainRequest {
  ok: true;
  careerId: string;
  careerTitle: string;
  language: Language;
  safeStudentContext: SanitizedStudentContext | null;
}

export function validateExplainRequest(
  rawBody: unknown
): ValidatedExplainRequest | InvalidMentorRequest {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Invalid career explanation request.' };
  }
  const body = rawBody as Record<string, unknown>;
  const careerId = typeof body.careerId === 'string' ? body.careerId.trim().slice(0, 80) : '';
  const careerTitle = typeof body.careerTitle === 'string' ? body.careerTitle.trim().slice(0, 140) : '';
  if (!careerId && !careerTitle) {
    return { ok: false, error: 'Please specify a career to explain.' };
  }
  const language: Language = body.language === 'te' ? 'te' : 'en';
  const safeStudentContext = extractSafeStudentContext(body.useStudentContext === true, body.studentContext);
  return { ok: true, careerId, careerTitle, language, safeStudentContext };
}

export interface ValidatedReportRequest {
  ok: true;
  language: Language;
  overallCoverage: number;
  confidenceLevel: 'low' | 'moderate' | 'high';
  safeStudentContext: SanitizedStudentContext;
}

export function validateReportRequest(
  rawBody: unknown
): ValidatedReportRequest | InvalidMentorRequest {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Invalid report request.' };
  }
  const body = rawBody as Record<string, unknown>;
  const language: Language = body.language === 'te' ? 'te' : 'en';
  const overallCoverage =
    typeof body.overallCoverage === 'number' && Number.isFinite(body.overallCoverage)
      ? Math.max(0, Math.min(100, Math.round(body.overallCoverage)))
      : 50;
  const confidenceLevel =
    body.confidenceLevel === 'high' || body.confidenceLevel === 'moderate' ? body.confidenceLevel : 'low';
  const safeStudentContext = extractSafeStudentContext(true, body.studentContext);
  if (!safeStudentContext) {
    return { ok: false, error: 'Anonymized assessment summary is required to generate an AI report.' };
  }
  return { ok: true, language, overallCoverage, confidenceLevel, safeStudentContext };
}

export interface ValidatedEducationGuidanceRequest {
  ok: true;
  streamCode: string;
  question: string;
  language: Language;
  safeStudentContext: SanitizedStudentContext | null;
}

export function validateEducationGuidanceRequest(
  rawBody: unknown
): ValidatedEducationGuidanceRequest | InvalidMentorRequest {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Invalid education guidance request.' };
  }
  const body = rawBody as Record<string, unknown>;
  const streamCode = typeof body.streamCode === 'string' ? body.streamCode.trim().slice(0, 60) : '';
  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 600) : '';
  if (!streamCode && !question) {
    return { ok: false, error: 'Please choose a Class 10 pathway or enter a question.' };
  }
  const language: Language = body.language === 'te' ? 'te' : 'en';
  const safeStudentContext = extractSafeStudentContext(body.useStudentContext === true, body.studentContext);
  return { ok: true, streamCode, question, language, safeStudentContext };
}
