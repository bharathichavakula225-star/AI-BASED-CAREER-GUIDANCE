import type { CareerRecord, EducationPathRecord, Language } from '../types/career';

export interface UnifiedAIResponse {
  summary: string;
  career_options: string[];
  matching_reasons: string[];
  strengths: string[];
  skills_to_develop: string[];
  education_pathways: string[];
  alternative_options: string[];
  next_steps: string[];
  limitations: string;
  clarifying_question?: string;
  cached?: boolean;
  request_id?: string;
}

export const UNIFIED_AI_JSON_SCHEMA = {
  type: 'object',
  properties: {
    summary: {
      type: 'string',
      description: 'Clear, supportive student-friendly summary in requested language (English or Telugu).',
    },
    career_options: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 4 relevant career areas grounded in the provided catalog.',
    },
    matching_reasons: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 4 reasons connecting the career/pathway to interests, subjects, or questions.',
    },
    strengths: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 3 positive strengths or habits relevant to this exploration.',
    },
    skills_to_develop: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 4 practical skills a Class 9 or 10 student can start building.',
    },
    education_pathways: {
      type: 'array',
      items: { type: 'string' },
      description: 'Relevant post-Class 10 streams (MPC, BiPC, MEC, CEC, Polytechnic, ITI, Vocational) or UG paths.',
    },
    alternative_options: {
      type: 'array',
      items: { type: 'string' },
      description: '1 to 3 flexible alternative or vocational/skill routes so students know no single stream locks them out.',
    },
    next_steps: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 3 low-pressure exploratory actions including talking with parents, teachers, or school counselors.',
    },
    limitations: {
      type: 'string',
      description: 'Explicit uncertainty/limitation statement reminding that this is exploratory guidance, not a prediction, and cutoffs/admissions require official board verification.',
    },
    clarifying_question: {
      type: 'string',
      description: 'Optional gentle follow-up question to help narrow exploration, or empty string.',
    },
  },
  required: [
    'summary',
    'career_options',
    'matching_reasons',
    'strengths',
    'skills_to_develop',
    'education_pathways',
    'alternative_options',
    'next_steps',
    'limitations',
  ],
};

const FORBIDDEN_PATTERNS: { pattern: RegExp; replacementEn: string; replacementTe: string }[] = [
  {
    pattern: /\b(you will definitely|guaranteed to become|guaranteed salary|100% certain|destined to be|predicted future)\b/gi,
    replacementEn: 'you may explore',
    replacementTe: 'మీరు అన్వేషించవచ్చు',
  },
  {
    pattern: /\b(unsuitable for you|never succeed in|you cannot do|academically weak|diagnosed with|iq score)\b/gi,
    replacementEn: 'requires further exploration with a teacher or counselor',
    replacementTe: 'ఉపాధ్యాయులు లేదా కౌన్సిలర్‌తో చర్చించదగిన అంశం',
  },
  {
    pattern: /\b(only choice|best stream for everyone|inferior stream)\b/gi,
    replacementEn: 'one of several valid pathways',
    replacementTe: 'అందుబాటులో ఉన్న పలు మార్గాలలో ఒకటి',
  },
];

export function sanitizeGuidanceText(text: string, lang: Language): { cleaned: string; flagged: boolean } {
  let cleaned = String(text || '').trim();
  let flagged = false;
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.pattern.test(cleaned)) {
      flagged = true;
      cleaned = cleaned.replace(
        rule.pattern,
        lang === 'te' ? rule.replacementTe : rule.replacementEn
      );
    }
  }
  return { cleaned, flagged };
}

function sanitizeList(raw: unknown, lang: Language, maxItems = 5): { items: string[]; flagged: boolean } {
  if (!Array.isArray(raw)) return { items: [], flagged: false };
  let flagged = false;
  const items = raw
    .map((item) => {
      const res = sanitizeGuidanceText(String(item || ''), lang);
      if (res.flagged) flagged = true;
      return res.cleaned;
    })
    .filter((s) => s.length > 0)
    .slice(0, maxItems);
  return { items, flagged };
}

export function defaultLimitationsDisclaimer(lang: Language): string {
  return lang === 'te'
    ? 'ఇది తరగతి 9/10 విద్యార్థుల కోసం అన్వేషణాత్మక మార్గదర్శనం మాత్రమే; భవిష్యత్తు ఫలితాలకు హామీ కాదు. ప్రవేశ నియమాలు, ఫీజులు మరియు కటాఫ్‌లను అధికారిక బోర్డు లేదా సంస్థ వెబ్‌సైట్లలో ధృవీకరించండి.'
    : 'Exploratory educational guidance only—not a definitive prediction or guaranteed outcome. Admission cutoffs, fees, and eligibility rules vary by state board and institution and must be verified on official portals.';
}

export function validateAndSanitizeAIResponse(
  raw: unknown,
  lang: Language
): { ok: true; data: UnifiedAIResponse; safetyFlagged: boolean } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'AI returned a non-object structured response.' };
  }

  const obj = raw as Record<string, unknown>;
  const summaryRes = sanitizeGuidanceText(String(obj.summary || ''), lang);
  if (!summaryRes.cleaned) {
    return { ok: false, error: 'AI response did not contain a valid summary.' };
  }

  const limitationsRes = sanitizeGuidanceText(String(obj.limitations || ''), lang);
  const clarifyingRes = sanitizeGuidanceText(String(obj.clarifying_question || ''), lang);

  const careerOptionsRes = sanitizeList(obj.career_options, lang, 5);
  const matchingReasonsRes = sanitizeList(obj.matching_reasons, lang, 5);
  const strengthsRes = sanitizeList(obj.strengths, lang, 4);
  const skillsRes = sanitizeList(obj.skills_to_develop, lang, 5);
  const pathwaysRes = sanitizeList(obj.education_pathways, lang, 5);
  const alternativesRes = sanitizeList(obj.alternative_options, lang, 4);
  const nextStepsRes = sanitizeList(obj.next_steps, lang, 4);

  const anyFlagged =
    summaryRes.flagged ||
    limitationsRes.flagged ||
    clarifyingRes.flagged ||
    careerOptionsRes.flagged ||
    matchingReasonsRes.flagged ||
    strengthsRes.flagged ||
    skillsRes.flagged ||
    pathwaysRes.flagged ||
    alternativesRes.flagged ||
    nextStepsRes.flagged;

  return {
    ok: true,
    safetyFlagged: anyFlagged,
    data: {
      summary: summaryRes.cleaned.slice(0, 2200),
      career_options: careerOptionsRes.items,
      matching_reasons: matchingReasonsRes.items,
      strengths: strengthsRes.items,
      skills_to_develop: skillsRes.items,
      education_pathways: pathwaysRes.items,
      alternative_options: alternativesRes.items,
      next_steps:
        nextStepsRes.items.length > 0
          ? nextStepsRes.items
          : [
              lang === 'te'
                ? 'మీ తల్లిదండ్రులు, ఉపాధ్యాయులు మరియు పాఠశాల కౌన్సిలర్‌తో ఈ ఎంపికలను చర్చించండి.'
                : 'Discuss these exploratory ideas with your parents, subject teachers, and school counselor.',
            ],
      limitations: limitationsRes.cleaned || defaultLimitationsDisclaimer(lang),
      clarifying_question: clarifyingRes.cleaned.slice(0, 300),
    },
  };
}

/**
 * Selects only the most relevant careers and education paths for the prompt
 * so Gemini stays grounded in verified catalog entries while minimizing token overhead.
 */
export function selectRelevantCatalogContext(params: {
  query: string;
  careers: CareerRecord[];
  paths: EducationPathRecord[];
  careerId?: string;
  streamCode?: string;
  topMatchedCareers?: string[];
  maxCareers?: number;
  maxPaths?: number;
}): string {
  const {
    query,
    careers,
    paths,
    careerId,
    streamCode,
    topMatchedCareers = [],
    maxCareers = 6,
    maxPaths = 5,
  } = params;

  const keywords = new Set(
    `${query} ${careerId || ''} ${streamCode || ''} ${topMatchedCareers.join(' ')}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 2)
  );

  const scoredCareers = careers
    .filter((c) => c.isActive)
    .map((c) => {
      let score = 0;
      if (careerId && c.id === careerId) score += 100;
      const haystack = `${c.id} ${c.titleEn} ${c.category} ${c.helpfulSubjects.join(' ')} ${c.afterClass10Paths.join(' ')} ${c.interestTags.join(' ')}`.toLowerCase();
      for (const kw of keywords) {
        if (haystack.includes(kw)) score += 4;
      }
      if (topMatchedCareers.some((m) => c.titleEn.toLowerCase().includes(m.toLowerCase()))) {
        score += 12;
      }
      return { career: c, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, maxCareers)
    .map((item) => item.career);

  const scoredPaths = paths
    .map((p) => {
      let score = 0;
      if (streamCode && p.code.toLowerCase().includes(streamCode.toLowerCase())) score += 100;
      const haystack = `${p.code} ${p.nameEn} ${p.leadsToEn} ${p.sampleCareers.join(' ')}`.toLowerCase();
      for (const kw of keywords) {
        if (haystack.includes(kw)) score += 4;
      }
      return { path: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, maxPaths)
    .map((item) => item.path);

  const careerBriefs = scoredCareers
    .map(
      (c) =>
        `- [${c.id}] ${c.titleEn} (${c.category}): After-10th: ${c.afterClass10Paths.join(', ')}; Subjects: ${c.helpfulSubjects.join(', ')}; Courses: ${c.relevantCoursesEn.join(', ')}; Vocational: ${c.vocationalAlternativesEn.join(' | ')}; Duration: ${c.approxDurationEn}; Note: ${c.eligibilityNotesEn}`
    )
    .join('\n');

  const streamBriefs = scoredPaths
    .map(
      (p) =>
        `- [${p.code}] ${p.nameEn}: Leads to: ${p.leadsToEn} | Prereq: ${p.prerequisitesEn} | Limitations: ${p.limitationsEn} | Alternatives: ${p.alternativesEn}`
    )
    .join('\n');

  return `VERIFIED CAREER CATALOG SUBSET:\n${careerBriefs}\n\nVERIFIED CLASS 10 PATHWAYS:\n${streamBriefs}`;
}
