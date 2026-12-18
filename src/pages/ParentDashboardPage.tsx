import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ClipboardCheck,
  FileBarChart2,
  GitBranch,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  AssessmentResultData,
  CareerRecord,
  CounselorFeedbackData,
  EducationPathRecord,
  GuardianConsentData,
  Language,
  StudentProfileData,
} from '@/src/types/career';
import {
  getCounselorFeedbackForStudent,
  getGuardianConsents,
  getLatestAssessmentResult,
  getLinkedStudentsForGuardian,
  linkGuardianByCode,
  updateGuardianConsentStatus,
} from '@/src/services/dataService';
import { formatUserFacingFirebaseError } from '@/src/lib/firestoreError';
import { generateCareerRecommendations } from '@/src/lib/scoringEngine';
import { DimensionCharts } from '@/src/components/DimensionCharts';
import { CardSkeleton } from '@/src/components/Skeleton';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface ParentDashboardPageProps {
  lang: Language;
  uid: string;
  guardianName: string;
  careers: CareerRecord[];
  educationPaths?: EducationPathRecord[];
  isAuthenticated: boolean;
  activeSubTab?: string;
  onSelectSubTab?: (tab: string) => void;
  onRequireAuth: () => void;
}

export function ParentDashboardPage({
  lang,
  uid,
  guardianName,
  careers,
  educationPaths = [],
  isAuthenticated,
  activeSubTab = 'overview',
  onSelectSubTab,
  onRequireAuth,
}: ParentDashboardPageProps) {
  const { showToast } = useToast();
  const [localTab, setLocalTab] = useState(activeSubTab || 'overview');
  const [linkCode, setLinkCode] = useState('');
  const [relationship, setRelationship] = useState<'parent' | 'legal_guardian'>('parent');
  const [students, setStudents] = useState<StudentProfileData[]>([]);
  const [consents, setConsents] = useState<GuardianConsentData[]>([]);
  const [selectedStudentIdx, setSelectedStudentIdx] = useState(0);
  const [childResult, setChildResult] = useState<AssessmentResultData | null>(null);
  const [childFeedback, setChildFeedback] = useState<CounselorFeedbackData[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (activeSubTab) {
      setLocalTab(activeSubTab);
    }
  }, [activeSubTab]);

  const changeTab = (tab: string) => {
    setLocalTab(tab);
    onSelectSubTab?.(tab);
  };

  const loadChildDetails = async (student: StudentProfileData) => {
    try {
      const [res, fb] = await Promise.all([
        getLatestAssessmentResult(student.userId, student.classLevel, 'parent'),
        getCounselorFeedbackForStudent(student.userId, 'parent'),
      ]);
      setChildResult(res);
      setChildFeedback(fb);
    } catch (err) {
      setErrorMsg(formatUserFacingFirebaseError(err, lang));
    }
  };

  const loadGuardianData = async () => {
    if (!uid) return;
    setLoading(true);
    try {
      const [linked, consentList] = await Promise.all([
        getLinkedStudentsForGuardian(uid),
        getGuardianConsents(uid, 'parent'),
      ]);
      setStudents(linked);
      setConsents(consentList);
      if (linked.length > 0) {
        const idx = Math.min(selectedStudentIdx, linked.length - 1);
        setSelectedStudentIdx(idx);
        await loadChildDetails(linked[idx]);
      } else {
        setChildResult(null);
        setChildFeedback([]);
      }
    } catch (err) {
      setErrorMsg(formatUserFacingFirebaseError(err, lang));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && uid) {
      void loadGuardianData();
    } else {
      setStudents([]);
      setConsents([]);
      setSelectedStudentIdx(0);
      setChildResult(null);
      setChildFeedback([]);
      setErrorMsg('');
    }
  }, [isAuthenticated, uid]);

  const handleSelectStudent = (idx: number) => {
    setSelectedStudentIdx(idx);
    const st = students[idx];
    if (st) {
      void loadChildDetails(st);
    }
  };

  const handleLinkStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!linkCode.trim()) {
      setErrorMsg(
        lang === 'te' ? 'దయచేసి గార్డియన్ లింక్ కోడ్ నమోదు చేయండి.' : 'Please enter the Guardian Link Code.'
      );
      return;
    }
    setSubmitting(true);
    try {
      await linkGuardianByCode({
        linkCode: linkCode.trim(),
        guardianUid: uid,
        guardianName,
        relationship,
      });
      setLinkCode('');
      showToast(
        lang === 'te'
          ? 'విద్యార్థి ప్రొఫైల్ లింక్ చేయబడింది మరియు DPDP సమ్మతి నమోదు చేయబడింది.'
          : 'Child profile linked and verifiable parental consent granted.',
        'success'
      );
      await loadGuardianData();
    } catch (err) {
      const msg = formatUserFacingFirebaseError(err, lang);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConsentToggle = async (consent: GuardianConsentData, newStatus: 'granted' | 'withdrawn') => {
    if (!consent.id) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await updateGuardianConsentStatus({
        consentId: consent.id,
        studentUid: consent.studentUid,
        guardianUid: uid,
        status: newStatus,
      });
      showToast(
        newStatus === 'granted'
          ? lang === 'te'
            ? 'సమ్మతి మళ్లీ ఆమోదించబడింది.'
            : 'Parental consent granted.'
          : lang === 'te'
            ? 'సమ్మతి ఉపసంహరించబడింది.'
            : 'Parental consent withdrawn.',
        newStatus === 'granted' ? 'success' : 'warning'
      );
      await loadGuardianData();
    } catch (err) {
      const msg = formatUserFacingFirebaseError(err, lang);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="saas-card p-10 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#1E293B]">{t(lang, 'parentTitle')}</h1>
          <p className="text-sm text-[#64748B]">
            {lang === 'te'
              ? 'మీ పిల్లల కెరీర్ అన్వేషణ మరియు DPDP సమ్మతిని నిర్వహించడానికి సైన్ ఇన్ చేయండి.'
              : 'Sign in with Google to verify your Guardian Link Code and manage DPDP parental consent.'}
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="btn-primary btn-press px-5 py-2.5 text-sm"
          >
            {t(lang, 'signIn')}
          </button>
        </div>
      </div>
    );
  }

  const activeStudent = students[selectedStudentIdx] || null;
  const activeConsent = activeStudent
    ? consents.find((c) => c.studentUid === activeStudent.userId)
    : consents[0];

  const topMatches =
    childResult && activeStudent
      ? generateCareerRecommendations({
          studentUid: activeStudent.userId,
          resultId: childResult.id || 'latest',
          assessmentResult: childResult,
          studentProfile: activeStudent,
          careers,
          lang,
        }).slice(0, 3)
      : [];

  const recommendedStreamCodes = new Set(
    topMatches.flatMap((m) => m.career?.afterClass10Paths || [])
  );

  const tabItems = [
    { id: 'overview', label: t(lang, 'sideParentOverview') },
    { id: 'students', label: `${t(lang, 'sideLinkedStudents')} (${students.length})` },
    { id: 'progress', label: t(lang, 'sideAssessmentProgress') },
    { id: 'reports', label: t(lang, 'sideCareerReports') },
    { id: 'pathways', label: lang === 'te' ? 'విద్యా మార్గాలు' : 'Education Pathways' },
    { id: 'feedback', label: `${t(lang, 'sideCounselorFeedback')} (${childFeedback.length})` },
    { id: 'consents', label: t(lang, 'sideConsentPrivacy') },
  ];

  const showSection = (section: 'students' | 'progress' | 'reports' | 'pathways' | 'feedback' | 'consents') =>
    localTab === 'overview' || localTab === section;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="page-title">{t(lang, 'parentTitle')}</h1>
          <p className="text-sm text-[#64748B]">
            {lang === 'te'
              ? 'అనుమతి ఉన్న పిల్లల అన్వేషణ నివేదికలు, స్ట్రీమ్ పోలిక మరియు DPDP సమ్మతి నియంత్రణలు.'
              : 'Access authorized child exploration summaries, compare Class 10 pathways, and manage DPDP parental consent.'}
          </p>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="app-tabs">
        {tabItems.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => changeTab(tab.id)}
            className={`app-tab ${localTab === tab.id ? 'app-tab-active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Parent Overview KPI Strip */}
      {localTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="saas-card p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{t(lang, 'sideLinkedStudents')}</span>
              <Users className="w-4 h-4 text-[#172554]" />
            </div>
            <p className="font-mono-num text-2xl font-bold text-[#1E293B]">{students.length}</p>
          </div>
          <div className="saas-card p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{lang === 'te' ? 'సమ్మతి స్థితి' : 'Consent Status'}</span>
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
            </div>
            <p className="text-lg font-bold text-[#1E293B] capitalize">
              {activeStudent ? activeStudent.consentStatus : '—'}
            </p>
          </div>
          <div className="saas-card p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{lang === 'te' ? 'అసెస్‌మెంట్ కవరేజ్' : 'Assessment Coverage'}</span>
              <ClipboardCheck className="w-4 h-4 text-[#2563EB]" />
            </div>
            <p className="font-mono-num text-2xl font-bold text-[#1E293B]">
              {childResult ? `${childResult.overallCoverage}%` : '0%'}
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="app-alert app-alert-danger">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Link Child Card */}
      {showSection('students') && (
        <div className="saas-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#172554]" />
            <h2 className="section-title">{t(lang, 'parentLinkTitle')}</h2>
          </div>
          <form onSubmit={handleLinkStudent} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5 space-y-1">
              <label htmlFor="guardianCodeInput" className="block text-xs font-medium text-[#64748B]">
                {t(lang, 'parentLinkPrompt')}
              </label>
              <input
                id="guardianCodeInput"
                type="text"
                value={linkCode}
                onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
                placeholder="e.g. NAV-ABC123-4821"
                className="app-input font-mono-num"
              />
            </div>
            <div className="md:col-span-3 space-y-1">
              <label htmlFor="relationshipSelect" className="block text-xs font-medium text-[#64748B]">
                {lang === 'te' ? 'సంబంధం' : 'Relationship'}
              </label>
              <select
                id="relationshipSelect"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value as 'parent' | 'legal_guardian')}
                className="app-select"
              >
                <option value="parent">{lang === 'te' ? 'తల్లి / తండ్రి' : 'Parent'}</option>
                <option value="legal_guardian">{lang === 'te' ? 'చట్టబద్ధ సంరక్షకులు' : 'Legal Guardian'}</option>
              </select>
            </div>
            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary btn-press w-full px-4 py-2.5 text-sm"
              >
                {submitting ? t(lang, 'loading') : t(lang, 'verifyLinkBtn')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Linked Child & Sections */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
        </div>
      ) : students.length === 0 && localTab !== 'pathways' ? (
        <div className="saas-card p-10 text-center space-y-2">
          <Users className="w-8 h-8 text-[#64748B] mx-auto opacity-60" />
          <p className="text-sm font-semibold text-[#1E293B]">
            {lang === 'te' ? 'ఇంకా ఏ విద్యార్థి ప్రొఫైల్ లింక్ కాలేదు' : 'No linked student profiles yet'}
          </p>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            {lang === 'te'
              ? 'మీ పిల్లల డ్యాష్‌బోర్డ్‌లో ఉన్న గార్డియన్ లింక్ కోడ్‌ను పైన నమోదు చేయండి.'
              : 'Ask your child to share their Guardian Link Code from their Student Dashboard and enter it above.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {students.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {students.map((st, idx) => (
                <button
                  key={st.userId}
                  type="button"
                  onClick={() => handleSelectStudent(idx)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] border transition-colors ${
                    idx === selectedStudentIdx
                      ? 'bg-[#172554] text-white border-[#172554]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#1E293B]'
                  }`}
                >
                  {st.displayName} (Class {st.classLevel})
                </button>
              ))}
            </div>
          )}

          {activeStudent && (
            <>
              {/* Consent Control Card */}
              {(showSection('students') || showSection('consents')) && (
                <div className="saas-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {activeStudent.consentStatus === 'verified' ? (
                      <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold text-[#1E293B]">
                        {activeStudent.displayName} · Class {activeStudent.classLevel} ({activeStudent.board})
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        DPDP Consent Status:{' '}
                        <strong className="capitalize text-[#1E293B]">{activeStudent.consentStatus}</strong> ·{' '}
                        {activeStudent.district}, {activeStudent.state}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {lang === 'te'
                          ? 'సమ్మతి పరిధి: ప్రొఫైల్ అన్వేషణ, 9-అంశాల స్కోరింగ్, ఐచ్ఛిక AI మెంటార్ సందర్భం.'
                          : 'Consent Scope: Profile exploration, 9-dimension scoring, opt-in anonymized AI mentor context.'}
                      </p>
                    </div>
                  </div>

                  {activeConsent && (
                    <div className="flex items-center gap-2 shrink-0">
                      {activeConsent.consentStatus !== 'granted' ? (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void handleConsentToggle(activeConsent, 'granted')}
                          className="btn-press px-4 py-2 text-xs font-semibold text-white bg-[#16A34A] rounded-[8px] hover:bg-emerald-700"
                        >
                          {t(lang, 'grantConsent')}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void handleConsentToggle(activeConsent, 'withdrawn')}
                          className="btn-danger btn-press px-4 py-2 text-xs"
                        >
                          {t(lang, 'withdrawConsent')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Child Assessment Progress */}
              {showSection('progress') && (
                childResult ? (
                  <div className="saas-card p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="section-title">
                        {lang === 'te'
                          ? 'విద్యార్థి అన్వేషణ ప్రొఫైల్ (నిర్ణయం కాదు)'
                          : 'Exploratory Assessment Profile (Non-Predictive)'}
                      </h3>
                      <span className="font-mono-num text-xs text-[#64748B]">
                        Coverage: {childResult.overallCoverage}% · {childResult.confidenceLevel} confidence
                      </span>
                    </div>
                    <DimensionCharts scores={childResult.dimensionScores} lang={lang} />
                  </div>
                ) : (
                  <div className="saas-card p-6 text-sm text-[#64748B]">
                    {lang === 'te'
                      ? 'విద్యార్థి ఇంకా అసెస్‌మెంట్ పూర్తి చేయలేదు.'
                      : 'Your child has not completed an exploratory assessment yet.'}
                  </div>
                )
              )}

              {/* Career Exploration Reports */}
              {showSection('reports') && (
                <div className="saas-card p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <FileBarChart2 className="w-4 h-4 text-[#172554]" />
                    <h3 className="section-title">
                      {lang === 'te' ? 'ప్రముఖ అన్వేషణ రంగాలు' : 'Top Exploratory Career Suggestions'}
                    </h3>
                  </div>
                  {topMatches.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {topMatches.map((m) => (
                        <div key={m.careerId} className="app-subpanel p-4 space-y-1.5">
                          <p className="text-sm font-semibold text-[#1E293B]">
                            {lang === 'te' ? m.career?.titleTe : m.career?.titleEn}
                          </p>
                          <p className="font-mono-num text-xs text-[#2563EB] font-bold">
                            {m.matchScore}% alignment
                          </p>
                          <p className="text-xs text-[#64748B] leading-relaxed">{m.contributingFactors[0]}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#64748B]">
                      {lang === 'te'
                        ? 'అసెస్‌మెంట్ పూర్తయిన తర్వాత సూచనలు కనిపిస్తాయి.'
                        : 'Career exploration reports will appear after your child completes an assessment.'}
                    </p>
                  )}
                </div>
              )}

              {/* Child-Contextual Education Pathway Comparison */}
              {showSection('pathways') && educationPaths.length > 0 && (
                <div className="saas-card p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GitBranch className="w-4 h-4 text-[#2563EB]" />
                      <h3 className="section-title">
                        {lang === 'te'
                          ? `${activeStudent.displayName} కోసం 10వ తరగతి తర్వాత మార్గాల పోలిక`
                          : `Post-Class 10 Pathway Comparison for ${activeStudent.displayName}`}
                      </h3>
                    </div>
                    <span className="text-xs text-[#64748B]">
                      {activeStudent.board} · {activeStudent.state}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {educationPaths.map((p) => {
                      const matchesChild = Array.from(recommendedStreamCodes).some((code) =>
                        p.code.toLowerCase().includes(code.toLowerCase()) ||
                        code.toLowerCase().includes(p.code.toLowerCase())
                      );
                      return (
                        <div
                          key={p.id}
                          className={`p-4 rounded-[10px] border space-y-2 ${
                            matchesChild
                              ? 'bg-[#EFF6FF] border-[#BFDBFE]'
                              : 'bg-[#F5F7FB] border-[#E2E8F0]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-mono-num font-bold text-[#172554]">{p.code}</span>
                            {matchesChild && (
                              <span className="text-[11px] font-semibold text-[#2563EB]">
                                {lang === 'te' ? 'సూచించిన కెరీర్లకు దగ్గరగా ఉంది' : 'Aligns with top explored areas'}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-[#1E293B]">
                            {lang === 'te' ? p.nameTe : p.nameEn}
                          </p>
                          <p className="text-xs text-[#64748B] leading-relaxed">
                            {lang === 'te' ? p.leadsToTe : p.leadsToEn}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            <strong className="text-[#1E293B]">
                              {lang === 'te' ? 'ప్రత్యామ్నాయాలు: ' : 'Alternatives: '}
                            </strong>
                            {lang === 'te' ? p.alternativesTe : p.alternativesEn}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Counselor Feedback visible to parent */}
              {showSection('feedback') && (
                <div className="saas-card p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#2563EB]" />
                    <h3 className="section-title">
                      {lang === 'te' ? 'కౌన్సిలర్ సూచనలు' : 'Counselor Guidance & Notes'}
                    </h3>
                  </div>
                  {childFeedback.length === 0 ? (
                    <p className="text-sm text-[#64748B]">
                      {lang === 'te' ? 'ఇంకా కౌన్సిలర్ సూచనలు లేవు.' : 'No counselor feedback notes yet.'}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {childFeedback.map((fb) => (
                        <div key={fb.id} className="app-subpanel p-4 text-sm space-y-1.5">
                          <p className="text-xs font-semibold text-[#172554]">{fb.counselorName}</p>
                          <p className="text-[#1E293B]">{fb.feedbackText}</p>
                          {fb.recommendedNextSteps.length > 0 && (
                            <ul className="list-disc pl-4 text-xs text-[#64748B] pt-1">
                              {fb.recommendedNextSteps.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
