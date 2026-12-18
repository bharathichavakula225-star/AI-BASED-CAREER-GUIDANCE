export type Language = 'en' | 'te';

export type UserRole = 'student' | 'parent' | 'counselor' | 'admin';

export type ClassLevel = '9' | '10';

export type DimensionKey =
  | 'interest'
  | 'subject_preference'
  | 'logical'
  | 'numerical'
  | 'verbal'
  | 'creativity'
  | 'problem_solving'
  | 'work_style'
  | 'learning_preferences';

export type DimensionScores = Record<DimensionKey, number>;

export type ConfidenceLevel = 'low' | 'moderate' | 'high';

export interface ScoringWeights {
  interestWeight: number;
  aptitudeWeight: number;
  subjectPreferenceWeight: number;
  skillsPreferencesWeight: number;
  updatedBy?: string;
  updatedAt?: string;
}

export interface UserAccountData {
  uid: string;
  displayName: string;
  role: UserRole;
  requestedRole?: 'student' | 'parent' | 'counselor';
  preferredLanguage: Language;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfoData {
  uid: string;
  email: string;
  guardianContactEmail?: string;
  schoolName?: string;
  updatedAt?: unknown;
}

export interface StudentProfileData {
  userId: string;
  displayName: string;
  classLevel: ClassLevel;
  board: string;
  state: string;
  district: string;
  preferredLanguage: Language;
  schoolName?: string;
  interests: string[];
  favouriteSubjects: string[];
  hobbies: string[];
  learningPreferences: string[];
  strengths: string[];
  aspirations: string;
  guardianLinkCode: string;
  linkedGuardianUid?: string;
  linkedCounselorUid?: string;
  consentStatus: 'pending' | 'verified' | 'withdrawn';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GuardianConsentData {
  id?: string;
  studentUid: string;
  studentDisplayName?: string;
  guardianUid: string;
  guardianName: string;
  relationship: 'parent' | 'legal_guardian';
  verificationMethod: 'link_code_and_google_auth' | 'counselor_assisted_verification';
  consentStatus: 'pending' | 'granted' | 'withdrawn';
  dpdpNoticeVersion: string;
  consentScope: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AnswerOption {
  id: string;
  labelEn: string;
  labelTe: string;
  scoreValue: number; // 0 to 100 contribution
  dimensionTag?: string; // e.g., 'science', 'analytical', 'creative', 'people'
  orderIndex: number;
}

export interface AssessmentQuestion {
  id: string;
  assessmentId: string;
  classLevel: ClassLevel;
  dimension: DimensionKey;
  questionType: 'mcq' | 'scenario' | 'rating';
  promptEn: string;
  promptTe: string;
  expertReviewStatus: 'sample_pending_review' | 'expert_reviewed';
  orderIndex: number;
  isActive: boolean;
  options: AnswerOption[];
}

export interface AssessmentMeta {
  id: string;
  classLevel: ClassLevel;
  titleEn: string;
  titleTe: string;
  descriptionEn: string;
  descriptionTe: string;
  expertReviewStatus: 'sample_pending_review' | 'expert_reviewed';
  isActive: boolean;
}

export interface StudentAnswerAttempt {
  id?: string;
  studentUid: string;
  authorizedGuardianUid?: string;
  authorizedCounselorUid?: string;
  assessmentId: string;
  classLevel: ClassLevel;
  status: 'in_progress' | 'completed';
  currentQuestionIndex: number;
  answers: Record<string, string>; // questionId -> optionId
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AssessmentResultData {
  id?: string;
  studentUid: string;
  authorizedGuardianUid?: string;
  authorizedCounselorUid?: string;
  assessmentId: string;
  classLevel: ClassLevel;
  dimensionScores: DimensionScores;
  overallCoverage: number;
  confidenceLevel: ConfidenceLevel;
  limitationsNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CareerSkillItem {
  id?: string;
  careerId: string;
  skillNameEn: string;
  skillNameTe: string;
  skillType: 'core' | 'foundational' | 'emerging';
}

export interface CareerRecord {
  id: string;
  titleEn: string;
  titleTe: string;
  category: string;
  categoryTe: string;
  summaryEn: string;
  summaryTe: string;
  responsibilitiesEn: string[];
  responsibilitiesTe: string[];
  skills: CareerSkillItem[];
  helpfulSubjects: string[];
  afterClass10Paths: string[];
  vocationalAlternativesEn: string[];
  vocationalAlternativesTe: string[];
  relevantCoursesEn: string[];
  relevantCoursesTe: string[];
  eligibilityNotesEn: string;
  eligibilityNotesTe: string;
  approxDurationEn: string;
  approxDurationTe: string;
  resources: { label: string; url: string }[];
  verificationStatus: 'verified_general_guidance' | 'requires_institution_verification';
  sourceUrl: string;
  lastVerifiedDate: string;
  isActive: boolean;
  // Deterministic matching profile (0-100 affinity targets & matching tags)
  dimensionProfile: DimensionScores;
  interestTags: string[];
  workStyleTags: string[];
}

export interface EducationPathRecord {
  id: string;
  code: string;
  nameEn: string;
  nameTe: string;
  subtitleEn: string;
  subtitleTe: string;
  leadsToEn: string;
  leadsToTe: string;
  prerequisitesEn: string;
  prerequisitesTe: string;
  alternativesEn: string;
  alternativesTe: string;
  limitationsEn: string;
  limitationsTe: string;
  stateBoardNoteEn: string;
  stateBoardNoteTe: string;
  sampleCareers: string[];
  sourceUrl: string;
  lastVerifiedDate: string;
}

export interface RecommendationItem {
  id?: string;
  studentUid: string;
  authorizedGuardianUid?: string;
  authorizedCounselorUid?: string;
  resultId: string;
  careerId: string;
  career?: CareerRecord;
  matchScore: number;
  confidence: ConfidenceLevel;
  coverage: number;
  contributingFactors: string[];
  limitations: string;
  factorBreakdown: {
    interestContribution: number;
    aptitudeContribution: number;
    subjectContribution: number;
    skillsStyleContribution: number;
  };
}

export interface SavedCareerData {
  id?: string;
  studentUid: string;
  careerId: string;
  notes?: string;
  createdAt?: unknown;
}

export interface RoadmapStage {
  id: string;
  stageKey: 'current_class' | 'after_class_10' | 'intermediate_vocational' | 'further_education' | 'skill_building' | 'exploration_projects';
  titleEn: string;
  titleTe: string;
  actions: string[];
  milestones: string[];
  resources: string[];
  completed: boolean;
}

export interface RoadmapRecord {
  id?: string;
  studentUid: string;
  authorizedGuardianUid?: string;
  authorizedCounselorUid?: string;
  careerId: string;
  title: string;
  stages: RoadmapStage[];
  alternateRoutes: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReportRecord {
  id?: string;
  studentUid: string;
  authorizedGuardianUid?: string;
  authorizedCounselorUid?: string;
  resultId: string;
  title: string;
  exploratoryDisclaimer: string;
  summaryData: {
    classLevel: ClassLevel;
    board: string;
    state: string;
    overallCoverage: number;
    confidenceLevel: ConfidenceLevel;
    dimensionScores: DimensionScores;
    topCareerTitles: string[];
    nextSteps: string[];
  };
  createdAt?: unknown;
}

export interface CounselorFeedbackData {
  id?: string;
  studentUid: string;
  authorizedGuardianUid?: string;
  counselorUid: string;
  counselorName: string;
  reportId?: string;
  feedbackText: string;
  recommendedNextSteps: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLogData {
  id?: string;
  actorUid: string;
  actorRole: UserRole;
  action: string;
  targetCollection: string;
  targetId: string;
  details?: string;
  createdAt?: unknown;
}

export type AIServiceType = 'mentor' | 'explain' | 'report' | 'education_guidance';

export interface AIUsageRecord {
  id?: string;
  userUid: string;
  serviceType: AIServiceType;
  language: Language;
  model: string;
  promptChars: number;
  responseChars: number;
  latencyMs: number;
  cached: boolean;
  status: 'success' | 'error' | 'rate_limited';
  createdAt?: unknown;
}
