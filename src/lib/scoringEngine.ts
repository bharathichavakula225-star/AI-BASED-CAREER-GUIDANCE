import type {
  AssessmentQuestion,
  AssessmentResultData,
  CareerRecord,
  ConfidenceLevel,
  DimensionKey,
  DimensionScores,
  Language,
  RecommendationItem,
  RoadmapStage,
  ScoringWeights,
  StudentProfileData,
} from '@/src/types/career';

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  interestWeight: 30,
  aptitudeWeight: 25,
  subjectPreferenceWeight: 25,
  skillsPreferencesWeight: 20,
};

export const ALL_DIMENSIONS: DimensionKey[] = [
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

export const SCORING_FORMULA_DOCS = {
  en: {
    title: 'How Exploratory Match Scores Are Calculated',
    steps: [
      'Each active question maps to one of 9 dimensions and stores a normalized 0–100 contribution per option.',
      'For every dimension, answered items are averaged and rounded to an integer in [0, 100]. Unanswered dimensions default to 0 until answered.',
      'Response Coverage = (Answered Active Items ÷ Total Active Items) × 100. Confidence is Low (<50%), Moderate (50–79%), or High (≥80%).',
      'Career Match Score blends 4 admin-configurable weights (default: 30% Interest, 25% Aptitude Proximity, 25% Subject Preference, 20% Work Style & Learning Preferences).',
      'No protected attributes (gender, caste, religion, income, disability) or raw exam cutoffs are ever used in scoring.',
    ],
  },
  te: {
    title: 'అన్వేషణాత్మక మ్యాచ్ స్కోర్లు ఎలా లెక్కించబడతాయి',
    steps: [
      'ప్రతి ప్రశ్న 9 కొలతలలో ఒకదానికి చెందినది మరియు ప్రతి ఎంపికకు 0–100 స్కోరు విలువ ఉంటుంది.',
      'ప్రతి కొలతలో మీరు సమాధానమిచ్చిన ప్రశ్నల సగటు 0–100 మధ్య లెక్కించబడుతుంది.',
      'సమాధాన కవరేజ్ = (సమాధానమిచ్చిన ప్రశ్నలు ÷ మొత్తం ప్రశ్నలు) × 100. 80%+ కవరేజ్ ఉన్నప్పుడు నమ్మకం (Confidence) అధికంగా ఉంటుంది.',
      'కెరీర్ మ్యాచ్ స్కోర్ 4 భారాలపై ఆధారపడుతుంది (డిఫాల్ట్: 30% ఆసక్తి, 25% ఆప్టిట్యూడ్, 25% విషయాలు, 20% పని & అభ్యాస శైలి).',
      'లింగం, కులం, మతం, ఆదాయం లేదా పరీక్ష మార్కుల కటాఫ్‌లు ఎప్పుడూ స్కోరింగ్‌లో ఉపయోగించబడవు.',
    ],
  },
};

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function normalizeWeights(weights: ScoringWeights): {
  interest: number;
  aptitude: number;
  subject: number;
  skills: number;
} {
  const i = Math.max(0, Number(weights.interestWeight) || 0);
  const a = Math.max(0, Number(weights.aptitudeWeight) || 0);
  const s = Math.max(0, Number(weights.subjectPreferenceWeight) || 0);
  const k = Math.max(0, Number(weights.skillsPreferencesWeight) || 0);
  const total = i + a + s + k;
  if (total <= 0) {
    return { interest: 0.3, aptitude: 0.25, subject: 0.25, skills: 0.2 };
  }
  return {
    interest: i / total,
    aptitude: a / total,
    subject: s / total,
    skills: k / total,
  };
}

/**
 * Deterministic scoring function: computes normalized 0-100 dimension scores,
 * response coverage, and confidence level strictly from assessment answers.
 * Never uses protected attributes (gender, caste, religion, disability, income)
 * or raw exam marks as suitability proxies.
 */
export function computeAssessmentScores(
  questions: AssessmentQuestion[],
  answers: Record<string, string>,
  studentUid: string,
  assessmentId: string,
  classLevel: '9' | '10',
  lang: Language = 'en'
): AssessmentResultData & { derivedTags: string[] } {
  const activeQuestions = questions.filter((q) => q.isActive);
  const totals: Record<DimensionKey, { sum: number; count: number }> = {
    interest: { sum: 0, count: 0 },
    subject_preference: { sum: 0, count: 0 },
    logical: { sum: 0, count: 0 },
    numerical: { sum: 0, count: 0 },
    verbal: { sum: 0, count: 0 },
    creativity: { sum: 0, count: 0 },
    problem_solving: { sum: 0, count: 0 },
    work_style: { sum: 0, count: 0 },
    learning_preferences: { sum: 0, count: 0 },
  };

  let answeredCount = 0;
  const derivedTags = new Set<string>();

  for (const question of activeQuestions) {
    const selectedOptionId = answers[question.id];
    if (!selectedOptionId) continue;

    const option = question.options.find((opt) => opt.id === selectedOptionId);
    if (!option) continue;

    answeredCount += 1;
    if (totals[question.dimension]) {
      totals[question.dimension].sum += clampScore(option.scoreValue);
      totals[question.dimension].count += 1;
    }

    if (option.dimensionTag) {
      derivedTags.add(option.dimensionTag.toLowerCase());
    }
  }

  const dimensionScores: DimensionScores = {
    interest: 50,
    subject_preference: 50,
    logical: 50,
    numerical: 50,
    verbal: 50,
    creativity: 50,
    problem_solving: 50,
    work_style: 50,
    learning_preferences: 50,
  };

  for (const dim of ALL_DIMENSIONS) {
    if (totals[dim].count > 0) {
      dimensionScores[dim] = clampScore(totals[dim].sum / totals[dim].count);
    } else {
      dimensionScores[dim] = 0;
    }
  }

  const totalCount = activeQuestions.length || 1;
  const overallCoverage = clampScore((answeredCount / totalCount) * 100);

  let confidenceLevel: ConfidenceLevel = 'low';
  if (overallCoverage >= 80) {
    confidenceLevel = 'high';
  } else if (overallCoverage >= 50) {
    confidenceLevel = 'moderate';
  }

  const limitationsNote =
    lang === 'te'
      ? 'ఇది ప్రాథమిక అన్వేషణాత్మక విశ్లేషణ మాత్రమే. ప్రశ్నలు నిపుణుల సమీక్షకు సూచించబడిన నమూనా అంశాలు. మీ ఆసక్తులు తరగతి 10 తర్వాత కూడా మారవచ్చు; తుది నిర్ణయం కాదు.'
      : 'Exploratory guidance only. Sample assessment items are marked for expert validation. Interests and skills continue to evolve across Classes 9–12; this does not predict your future.';

  return {
    studentUid,
    assessmentId,
    classLevel,
    dimensionScores,
    overallCoverage,
    confidenceLevel,
    limitationsNote,
    derivedTags: Array.from(derivedTags),
  };
}

function computeProfileAlignment(
  studentProfile: Partial<StudentProfileData> | null,
  career: CareerRecord,
  derivedTags: string[]
): {
  interestMatch: number;
  subjectMatch: number;
  skillsStyleMatch: number;
  matchedInterests: string[];
  matchedSubjects: string[];
  matchedStrengths: string[];
} {
  const studentInterests = new Set(
    [
      ...(studentProfile?.interests || []),
      ...(studentProfile?.hobbies || []),
      ...derivedTags,
    ].map((s) => s.toLowerCase().trim())
  );

  const studentSubjects = new Set(
    (studentProfile?.favouriteSubjects || []).map((s) => s.toLowerCase().trim())
  );

  const studentStyles = new Set(
    [
      ...(studentProfile?.strengths || []),
      ...(studentProfile?.learningPreferences || []),
      ...derivedTags,
    ].map((s) => s.toLowerCase().trim())
  );

  const matchedInterests: string[] = [];
  for (const tag of career.interestTags) {
    const lower = tag.toLowerCase();
    for (const si of studentInterests) {
      if (si.includes(lower) || lower.includes(si)) {
        matchedInterests.push(tag);
        break;
      }
    }
  }

  const matchedSubjects: string[] = [];
  for (const subj of career.helpfulSubjects) {
    const lower = subj.toLowerCase();
    for (const ss of studentSubjects) {
      if (ss.includes(lower) || lower.includes(ss)) {
        matchedSubjects.push(subj);
        break;
      }
    }
  }

  const matchedStrengths: string[] = [];
  for (const wTag of career.workStyleTags) {
    const lower = wTag.toLowerCase();
    for (const st of studentStyles) {
      if (st.includes(lower) || lower.includes(st)) {
        matchedStrengths.push(wTag);
        break;
      }
    }
  }

  const interestRatio =
    career.interestTags.length > 0
      ? matchedInterests.length / Math.min(career.interestTags.length, 3)
      : 0.5;
  const subjectRatio =
    career.helpfulSubjects.length > 0
      ? matchedSubjects.length / Math.min(career.helpfulSubjects.length, 3)
      : 0.5;
  const styleRatio =
    career.workStyleTags.length > 0
      ? matchedStrengths.length / Math.min(career.workStyleTags.length, 3)
      : 0.5;

  return {
    interestMatch: clampScore(Math.min(1, interestRatio) * 100),
    subjectMatch: clampScore(Math.min(1, subjectRatio) * 100),
    skillsStyleMatch: clampScore(Math.min(1, styleRatio) * 100),
    matchedInterests: Array.from(new Set(matchedInterests)),
    matchedSubjects: Array.from(new Set(matchedSubjects)),
    matchedStrengths: Array.from(new Set(matchedStrengths)),
  };
}

function computeAptitudeProximity(
  studentScores: DimensionScores,
  targetProfile: DimensionScores
): { score: number; topAlignedDims: DimensionKey[] } {
  const aptitudeDims: DimensionKey[] = [
    'logical',
    'numerical',
    'verbal',
    'creativity',
    'problem_solving',
  ];

  let weightedSum = 0;
  let weightTotal = 0;
  const dimMatches: { dim: DimensionKey; closeness: number }[] = [];

  for (const dim of aptitudeDims) {
    const studentVal = studentScores[dim] ?? 0;
    const targetVal = targetProfile[dim] ?? 50;
    // Higher target importance amplifies contribution when student aligns or exceeds
    const importance = Math.max(0.25, targetVal / 100);
    const diff = Math.abs(studentVal - targetVal);
    // Meeting or exceeding target is rewarded gently; large deficits reduce match smoothly
    const closeness =
      studentVal >= targetVal
        ? Math.max(70, 100 - (studentVal - targetVal) * 0.25)
        : Math.max(0, 100 - diff * 1.15);

    weightedSum += closeness * importance;
    weightTotal += importance;
    dimMatches.push({ dim, closeness });
  }

  dimMatches.sort((a, b) => b.closeness - a.closeness);

  return {
    score: clampScore(weightTotal > 0 ? weightedSum / weightTotal : 50),
    topAlignedDims: dimMatches.slice(0, 2).map((d) => d.dim),
  };
}

const DIMENSION_LABELS: Record<DimensionKey, { en: string; te: string }> = {
  interest: { en: 'Interest Discovery', te: 'ఆసక్తి అన్వేషణ' },
  subject_preference: { en: 'Subject Preferences', te: 'విషయ ప్రాధాన్యతలు' },
  logical: { en: 'Logical Reasoning', te: 'తార్కిక ఆలోచన' },
  numerical: { en: 'Numerical Reasoning', te: 'సంఖ్యాత్మక ఆలోచన' },
  verbal: { en: 'Verbal Communication', te: 'భాషా నైపుణ్యం' },
  creativity: { en: 'Creativity & Design', te: 'సృజనాత్మకత' },
  problem_solving: { en: 'Problem Solving', te: 'సమస్య పరిష్కారం' },
  work_style: { en: 'Work Style Preferences', te: 'పని విధానం' },
  learning_preferences: { en: 'Learning Preferences', te: 'అభ్యాస ప్రాధాన్యతలు' },
};

/**
 * Generates multiple explainable career exploration options ranked by deterministic match.
 * Always produces diverse options with transparent contributing factors and limitations.
 */
export function generateCareerRecommendations(params: {
  studentUid: string;
  resultId: string;
  assessmentResult: AssessmentResultData;
  derivedTags?: string[];
  studentProfile: Partial<StudentProfileData> | null;
  careers: CareerRecord[];
  weights?: ScoringWeights;
  lang?: Language;
}): RecommendationItem[] {
  const {
    studentUid,
    resultId,
    assessmentResult,
    derivedTags = [],
    studentProfile,
    careers,
    weights = DEFAULT_SCORING_WEIGHTS,
    lang = 'en',
  } = params;

  const w = normalizeWeights(weights);
  const scores = assessmentResult.dimensionScores;
  const activeCareers = careers.filter((c) => c.isActive);

  const recommendations: RecommendationItem[] = activeCareers.map((career) => {
    const profileAlign = computeProfileAlignment(studentProfile, career, derivedTags);
    const aptitudeAlign = computeAptitudeProximity(scores, career.dimensionProfile);

    // Blend student's dimension score with profile tag alignment for explainability
    const interestComponent = clampScore(
      scores.interest * 0.45 + profileAlign.interestMatch * 0.55
    );
    const subjectComponent = clampScore(
      scores.subject_preference * 0.4 + profileAlign.subjectMatch * 0.6
    );
    const learningPrefScore = scores.learning_preferences ?? scores.work_style;
    const skillsStyleComponent = clampScore(
      scores.work_style * 0.35 + learningPrefScore * 0.25 + profileAlign.skillsStyleMatch * 0.4
    );
    const aptitudeComponent = aptitudeAlign.score;

    const rawMatch =
      interestComponent * w.interest +
      aptitudeComponent * w.aptitude +
      subjectComponent * w.subject +
      skillsStyleComponent * w.skills;

    const matchScore = clampScore(rawMatch);

    const factors: string[] = [];
    if (profileAlign.matchedInterests.length > 0) {
      factors.push(
        lang === 'te'
          ? `ఆసక్తుల సరిపోలిక: ${profileAlign.matchedInterests.slice(0, 3).join(', ')}`
          : `Aligned interests: ${profileAlign.matchedInterests.slice(0, 3).join(', ')}`
      );
    }
    if (profileAlign.matchedSubjects.length > 0) {
      factors.push(
        lang === 'te'
          ? `ఇష్టమైన విషయాలు: ${profileAlign.matchedSubjects.slice(0, 3).join(', ')}`
          : `Helpful school subjects you like: ${profileAlign.matchedSubjects.slice(0, 3).join(', ')}`
      );
    }
    if (aptitudeAlign.topAlignedDims.length > 0) {
      const dimNames = aptitudeAlign.topAlignedDims
        .map((d) => DIMENSION_LABELS[d][lang])
        .join(' & ');
      factors.push(
        lang === 'te'
          ? `బలమైన అంశాలు: ${dimNames}`
          : `Strong aptitude alignment in ${dimNames}`
      );
    }
    if (profileAlign.matchedStrengths.length > 0) {
      factors.push(
        lang === 'te'
          ? `పని శైలి & బలాలు: ${profileAlign.matchedStrengths.slice(0, 2).join(', ')}`
          : `Work style & strengths match: ${profileAlign.matchedStrengths.slice(0, 2).join(', ')}`
      );
    }
    if (factors.length === 0) {
      factors.push(
        lang === 'te'
          ? 'సమతుల్య అన్వేషణాత్మక నమూనా ఆధారంగా సూచించబడింది'
          : 'Suggested for broad career discovery based on your balanced profile'
      );
    }

    const limitations =
      career.verificationStatus === 'requires_institution_verification'
        ? lang === 'te'
          ? 'సంస్థ మరియు రాష్ట్ర బోర్డు ఆధారంగా అర్హత మరియు కోర్సు వివరాలు ధృవీకరించాలి.'
          : 'Exploratory suggestion only. Institutional eligibility, seat availability, and state-board requirements vary and must be verified locally.'
        : lang === 'te'
          ? 'ఇది అన్వేషణాత్మక సూచన మాత్రమే; భవిష్యత్తు ఫలితాలకు హామీ కాదు. ఉపాధ్యాయులు & కౌన్సిలర్లతో చర్చించండి.'
          : 'Exploratory match based on current Class 9/10 preferences. Not a definitive prediction—discuss with parents, teachers, and a counselor.';

    return {
      studentUid,
      resultId,
      careerId: career.id,
      career,
      matchScore,
      confidence: assessmentResult.confidenceLevel,
      coverage: assessmentResult.overallCoverage,
      contributingFactors: factors.slice(0, 6),
      limitations,
      factorBreakdown: {
        interestContribution: interestComponent,
        aptitudeContribution: aptitudeComponent,
        subjectContribution: subjectComponent,
        skillsStyleContribution: skillsStyleComponent,
      },
    };
  });

  recommendations.sort((a, b) => b.matchScore - a.matchScore);
  return recommendations;
}

export function buildDefaultRoadmapStages(
  career: CareerRecord,
  classLevel: '9' | '10',
  lang: Language = 'en'
): RoadmapStage[] {
  const pathList = career.afterClass10Paths.join(', ');
  const subjectList = career.helpfulSubjects.join(', ');
  const courseList = (lang === 'te' ? career.relevantCoursesTe : career.relevantCoursesEn).slice(0, 2).join('; ');
  const altList = (lang === 'te' ? career.vocationalAlternativesTe : career.vocationalAlternativesEn).slice(0, 2).join('; ');

  if (lang === 'te') {
    return [
      {
        id: 'stage_current',
        stageKey: 'current_class',
        titleTe: `తరగతి ${classLevel} — ప్రాథమిక పునాది`,
        titleEn: `Class ${classLevel} — Building Foundations`,
        actions: [
          `${subjectList} విషయాలపై ఆసక్తితో దృష్టి పెట్టండి.`,
          'విద్యార్థుల ప్రాజెక్టులు లేదా సైన్స్/ఆర్ట్స్ క్లబ్‌లో పాల్గొనండి.',
        ],
        milestones: ['నెలవారీ స్వయం అభ్యాస నోట్‌బుక్ పూర్తి చేయడం'],
        resources: ['NCERT / SCERT పాఠ్యపుస్తకాలు', 'DIKSHA పోర్టల్'],
        completed: false,
      },
      {
        id: 'stage_after10',
        stageKey: 'after_class_10',
        titleTe: 'తరగతి 10 తర్వాత ఎంపికలు',
        titleEn: 'After Class 10 Stream Options',
        actions: [
          `సూచించిన మార్గాలను పరిశీలించండి: ${pathList}.`,
          'మీ రాష్ట్ర బోర్డు మరియు సమీప జూనియర్ కళాశాల/పాలిటెక్నిక్ నియమాలను తనిఖీ చేయండి.',
        ],
        milestones: ['తల్లిదండ్రులు మరియు ఉపాధ్యాయులతో స్ట్రీమ్ చర్చ'],
        resources: ['National Career Service (ncs.gov.in)'],
        completed: false,
      },
      {
        id: 'stage_inter',
        stageKey: 'intermediate_vocational',
        titleTe: 'ఇంటర్మీడియట్ / ఒకేషనల్ / డిప్లొమా',
        titleEn: 'Intermediate / Vocational / Diploma',
        actions: [
          `ప్రధాన మార్గం లేదా ప్రత్యామ్నాయ మార్గాలను అన్వేషించండి (${altList}).`,
        ],
        milestones: ['ప్రాక్టికల్ ల్యాబ్ లేదా నైపుణ్య ప్రాజెక్ట్ పూర్తి చేయడం'],
        resources: ['SWAYAM & Skill India'],
        completed: false,
      },
      {
        id: 'stage_further',
        stageKey: 'further_education',
        titleTe: 'తదుపరి ఉన్నత విద్య',
        titleEn: 'Further Education & Credentials',
        actions: [
          `సంబంధిత డిగ్రీ/డిప్లొమా కోర్సులు పరిశీలించండి: ${courseList}.`,
          'అధికారిక ప్రవేశ నియమాలను విశ్వవిద్యాలయ వెబ్‌సైట్లలో ధృవీకరించండి.',
        ],
        milestones: ['విశ్వవిద్యాలయ అర్హత జాబితా తయారీ'],
        resources: [career.sourceUrl],
        completed: false,
      },
      {
        id: 'stage_skills',
        stageKey: 'skill_building',
        titleTe: 'నైపుణ్య అభివృద్ధి',
        titleEn: 'Skill-Building Plan',
        actions: career.skills.slice(0, 3).map((s) => `${s.skillNameTe} అభ్యాసం చేయండి`),
        milestones: ['ఒక చిన్న పోర్ట్‌ఫోలియో లేదా నైపుణ్య సర్టిఫికెట్'],
        resources: ['NSDC Skill India Portal'],
        completed: false,
      },
      {
        id: 'stage_projects',
        stageKey: 'exploration_projects',
        titleTe: 'అన్వేషణాత్మక ప్రాజెక్టులు',
        titleEn: 'Hands-on Exploration Projects',
        actions: [
          `${career.titleTe} రంగంలో పనిచేస్తున్న నిపుణులతో మాట్లాడండి లేదా సమాచార ఇంటర్వ్యూ చేయండి.`,
          'పాఠశాల ప్రదర్శన కోసం ఒక మినీ ప్రాజెక్ట్ రూపొందించండి.',
        ],
        milestones: ['మినీ ప్రాజెక్ట్ ప్రదర్శన'],
        resources: ['పాఠశాల కెరీర్ కౌన్సిలర్'],
        completed: false,
      },
    ];
  }

  return [
    {
      id: 'stage_current',
      stageKey: 'current_class',
      titleEn: `Class ${classLevel} — Foundations & Curiosity`,
      titleTe: `తరగతి ${classLevel} — పునాది`,
      actions: [
        `Build steady curiosity in helpful subjects: ${subjectList}.`,
        'Join a school club, science/design fair, or peer study circle.',
      ],
      milestones: ['Complete one curiosity notebook on topics you enjoy'],
      resources: ['NCERT / State SCERT Textbooks', 'DIKSHA Learning Portal'],
      completed: false,
    },
    {
      id: 'stage_after10',
      stageKey: 'after_class_10',
      titleEn: 'After Class 10 Pathways',
      titleTe: 'తరగతి 10 తర్వాత మార్గాలు',
      actions: [
        `Explore post-10th pathways: ${pathList}.`,
        'Verify subject availability and eligibility rules with your school and State Board.',
      ],
      milestones: ['Compare 2–3 streams side by side with parents and teachers'],
      resources: ['National Career Service (ncs.gov.in)'],
      completed: false,
    },
    {
      id: 'stage_inter',
      stageKey: 'intermediate_vocational',
      titleEn: 'Intermediate, Polytechnic, or Vocational Track',
      titleTe: 'ఇంటర్మీడియట్ / వొకేషనల్',
      actions: [
        `Keep both academic and skill-oriented routes open (e.g., ${altList}).`,
      ],
      milestones: ['Finish at least one practical workshop or applied module'],
      resources: ['SWAYAM Free Courses', 'Skill India Digital'],
      completed: false,
    },
    {
      id: 'stage_further',
      stageKey: 'further_education',
      titleEn: 'Higher Education & Credential Exploration',
      titleTe: 'ఉన్నత విద్య',
      actions: [
        `Review verified entry paths such as: ${courseList}.`,
        'Check official university/board notifications before making final applications.',
      ],
      milestones: ['Shortlist 3 institutions and confirm eligibility criteria'],
      resources: [career.sourceUrl],
      completed: false,
    },
    {
      id: 'stage_skills',
      stageKey: 'skill_building',
      titleEn: 'Core & Emerging Skill Building',
      titleTe: 'నైపుణ్య అభివృద్ధి',
      actions: career.skills.slice(0, 3).map((s) => `Practice ${s.skillNameEn} (${s.skillType})`),
      milestones: ['Document 2 real examples of applying these skills'],
      resources: ['NSDC Skill India', 'DIKSHA'],
      completed: false,
    },
    {
      id: 'stage_projects',
      stageKey: 'exploration_projects',
      titleEn: 'Real-World Exploration Projects',
      titleTe: 'అన్వేషణాత్మక ప్రాజెక్టులు',
      actions: [
        `Try a low-stakes weekend mini-project related to ${career.titleEn}.`,
        'Have an informational conversation with a teacher, mentor, or practitioner.',
      ],
      milestones: ['Share project learnings with your parent or counselor'],
      resources: ['School Career Counselor'],
      completed: false,
    },
  ];
}
