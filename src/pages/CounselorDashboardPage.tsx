import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  FileText,
  Info,
  Lock,
  MessageSquarePlus,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AssessmentResultData,
  CareerRecord,
  CounselorFeedbackData,
  Language,
  RoadmapRecord,
  StudentProfileData,
  UserAccountData,
} from '@/src/types/career';
import {
  addCounselorFeedback,
  getAuthorizedStudentsForCounselor,
  getCounselorFeedbackForStudent,
  getLatestAssessmentResult,
  getStudentRoadmaps,
} from '@/src/services/dataService';
import { formatUserFacingFirebaseError } from '@/src/lib/firestoreError';
import { generateCareerRecommendations } from '@/src/lib/scoringEngine';
import { DimensionCharts } from '@/src/components/DimensionCharts';
import { CardSkeleton } from '@/src/components/Skeleton';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface DemoAppointment {
  id: string;
  studentName: string;
  date: string;
  time: string;
  topic: string;
  mode: 'video' | 'in_person';
}

interface CounselorDashboardPageProps {
  lang: Language;
  userAccount: UserAccountData | null;
  careers?: CareerRecord[];
  isAuthenticated: boolean;
  activeSubTab?: string;
  onSelectSubTab?: (tab: string) => void;
  onRequireAuth: () => void;
}

export function CounselorDashboardPage({
  lang,
  userAccount,
  careers = [],
  isAuthenticated,
  activeSubTab = 'overview',
  onSelectSubTab,
  onRequireAuth,
}: CounselorDashboardPageProps) {
  const { showToast } = useToast();
  const [localTab, setLocalTab] = useState(activeSubTab || 'overview');
  const [students, setStudents] = useState<StudentProfileData[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfileData | null>(null);
  const [studentResult, setStudentResult] = useState<AssessmentResultData | null>(null);
  const [studentRoadmaps, setStudentRoadmaps] = useState<RoadmapRecord[]>([]);
  const [feedbackList, setFeedbackList] = useState<CounselorFeedbackData[]>([]);
  const [feedbackText, setFeedbackText] = useState('');
  const [nextStepsRaw, setNextStepsRaw] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Local Demo Appointment Scheduler state
  const apptKey = `aicn_counselor_appts_${userAccount?.uid || 'anon'}`;
  const loadedApptKeyRef = useRef<string>(apptKey);
  const [appointments, setAppointments] = useState<DemoAppointment[]>(() => {
    try {
      const raw = localStorage.getItem(apptKey);
      return raw ? (JSON.parse(raw) as DemoAppointment[]) : [];
    } catch {
      return [];
    }
  });
  const [apptStudent, setApptStudent] = useState('');
  const [apptDate, setApptDate] = useState('');
  const [apptTime, setApptTime] = useState('16:00');
  const [apptTopic, setApptTopic] = useState('');
  const [apptMode, setApptMode] = useState<'video' | 'in_person'>('video');

  useEffect(() => {
    if (activeSubTab) {
      setLocalTab(activeSubTab);
    }
  }, [activeSubTab]);

  useEffect(() => {
    if (loadedApptKeyRef.current !== apptKey) {
      loadedApptKeyRef.current = apptKey;
      try {
        const raw = localStorage.getItem(apptKey);
        setAppointments(raw ? (JSON.parse(raw) as DemoAppointment[]) : []);
      } catch {
        setAppointments([]);
      }
    }
  }, [apptKey]);

  useEffect(() => {
    if (loadedApptKeyRef.current !== apptKey) return;
    try {
      localStorage.setItem(apptKey, JSON.stringify(appointments));
    } catch {
      // Ignore storage quota
    }
  }, [appointments, apptKey]);

  const changeTab = (tab: string) => {
    setLocalTab(tab);
    onSelectSubTab?.(tab);
  };

  const isCounselor = userAccount?.role === 'counselor' || userAccount?.role === 'admin';

  useEffect(() => {
    if (!isAuthenticated || !userAccount || !isCounselor) {
      setStudents([]);
      setSelectedStudent(null);
      setStudentResult(null);
      setStudentRoadmaps([]);
      setFeedbackList([]);
      return;
    }
    setLoading(true);
    getAuthorizedStudentsForCounselor(userAccount.uid)
      .then((list) => {
        setStudents(list);
        if (list.length > 0) {
          setApptStudent(list[0].displayName);
          void selectStudent(list[0]);
        } else {
          setSelectedStudent(null);
          setStudentResult(null);
          setStudentRoadmaps([]);
          setFeedbackList([]);
        }
      })
      .catch((err) => setErrorMsg(formatUserFacingFirebaseError(err, lang)))
      .finally(() => setLoading(false));
  }, [isAuthenticated, userAccount?.uid, isCounselor]);

  const selectStudent = async (student: StudentProfileData) => {
    setSelectedStudent(student);
    setErrorMsg('');
    const viewerRole = userAccount?.role === 'admin' ? 'admin' : 'counselor';
    try {
      const [res, fbs, rms] = await Promise.all([
        getLatestAssessmentResult(student.userId, student.classLevel, viewerRole),
        getCounselorFeedbackForStudent(student.userId, viewerRole),
        getStudentRoadmaps(student.userId, viewerRole).catch(() => []),
      ]);
      setStudentResult(res);
      setFeedbackList(fbs);
      setStudentRoadmaps(rms);
    } catch (err) {
      setErrorMsg(formatUserFacingFirebaseError(err, lang));
    }
  };

  const studentRecs = useMemo(() => {
    if (!selectedStudent || !studentResult || careers.length === 0) return [];
    return generateCareerRecommendations({
      studentUid: selectedStudent.userId,
      resultId: studentResult.id || 'latest',
      assessmentResult: studentResult,
      studentProfile: selectedStudent,
      careers,
      lang,
    });
  }, [selectedStudent, studentResult, careers, lang]);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !userAccount) return;
    if (!feedbackText.trim()) {
      setErrorMsg('Please enter feedback guidance before submitting.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const steps = nextStepsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6);

      await addCounselorFeedback({
        studentUid: selectedStudent.userId,
        authorizedGuardianUid: selectedStudent.linkedGuardianUid,
        counselorUid: userAccount.uid,
        counselorName: userAccount.displayName,
        feedbackText: feedbackText.trim(),
        recommendedNextSteps: steps,
      });

      setFeedbackText('');
      setNextStepsRaw('');
      showToast('Counselor feedback saved and shared with student & parent.', 'success');
      const viewerRole = userAccount.role === 'admin' ? 'admin' : 'counselor';
      const updated = await getCounselorFeedbackForStudent(selectedStudent.userId, viewerRole);
      setFeedbackList(updated);
    } catch (err) {
      const msg = formatUserFacingFirebaseError(err, lang);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apptStudent.trim() || !apptDate || !apptTopic.trim()) return;
    setAppointments((prev) => [
      {
        id: `appt_${Date.now()}`,
        studentName: apptStudent.trim(),
        date: apptDate,
        time: apptTime,
        topic: apptTopic.trim(),
        mode: apptMode,
      },
      ...prev,
    ]);
    setApptTopic('');
    showToast('Session scheduled in local preview calendar.', 'success');
  };

  const handleExportStudentReport = () => {
    if (!selectedStudent) return;
    const bundle = {
      exportedAt: new Date().toISOString(),
      student: {
        displayName: selectedStudent.displayName,
        classLevel: selectedStudent.classLevel,
        board: selectedStudent.board,
        state: selectedStudent.state,
        interests: selectedStudent.interests,
        favouriteSubjects: selectedStudent.favouriteSubjects,
      },
      assessmentResult: studentResult,
      topRecommendations: studentRecs.slice(0, 5).map((r) => ({
        title: r.career?.titleEn || r.careerId,
        matchScore: r.matchScore,
        confidence: r.confidence,
        contributingFactors: r.contributingFactors,
      })),
      feedbackHistory: feedbackList,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `counselor-report-${selectedStudent.displayName.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Student career exploration report downloaded.', 'success');
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="saas-card p-10 text-center space-y-4">
          <Lock className="w-8 h-8 text-[#172554] mx-auto" />
          <h1 className="text-2xl font-bold text-[#1E293B]">{t(lang, 'counselorTitle')}</h1>
          <p className="text-sm text-[#64748B]">{t(lang, 'counselorSubtitle')}</p>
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

  if (!isCounselor) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="saas-card p-8 text-center space-y-3">
          <Lock className="w-8 h-8 text-[#D97706] mx-auto" />
          <h1 className="text-xl font-bold text-[#1E293B]">{t(lang, 'counselorTitle')}</h1>
          <p className="text-sm text-[#64748B]">
            {lang === 'te'
              ? 'ఈ విభాగం అడ్మిన్ ఆమోదించిన కెరీర్ కౌన్సిలర్లకు మాత్రమే పరిమితం.'
              : 'Access to student reports requires verified Counselor authorization from an administrator.'}
          </p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: t(lang, 'sideCounselorOverview') },
    { id: 'students', label: `${t(lang, 'sideAssignedStudents')} (${students.length})` },
    { id: 'profiles', label: lang === 'te' ? 'విద్యార్థుల ప్రొఫైల్స్' : 'Student Profiles' },
    { id: 'assessments', label: t(lang, 'sideStudentAssessments') },
    { id: 'recommendations', label: t(lang, 'sideReviewRecommendations') },
    { id: 'feedback', label: t(lang, 'sideFeedbackGuidance') },
    { id: 'progress', label: lang === 'te' ? 'పురోగతి ట్రాకర్' : 'Student Progress' },
    { id: 'reports', label: t(lang, 'sideCareerReports') },
    { id: 'appointments', label: t(lang, 'sideAppointments') },
  ];

  const showSection = (name: string) => localTab === 'overview' || localTab === name;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="page-title">{t(lang, 'counselorTitle')}</h1>
        <p className="text-sm text-[#64748B]">{t(lang, 'counselorSubtitle')}</p>
      </div>

      {/* Sub-navigation */}
      <div className="app-tabs">
        {tabs.map((tab) => (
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

      {/* Overview KPI Strip */}
      {localTab === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="saas-card p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{t(lang, 'sideAssignedStudents')}</span>
              <Users className="w-4 h-4 text-[#172554]" />
            </div>
            <p className="font-mono-num text-2xl font-bold text-[#1E293B]">{students.length}</p>
          </div>
          <div className="saas-card p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{lang === 'te' ? 'ప్రస్తుత విద్యార్థి కవరేజ్' : 'Active Student Coverage'}</span>
              <ClipboardCheck className="w-4 h-4 text-[#2563EB]" />
            </div>
            <p className="font-mono-num text-2xl font-bold text-[#1E293B]">
              {studentResult ? `${studentResult.overallCoverage}%` : '—'}
            </p>
          </div>
          <div className="saas-card p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{lang === 'te' ? 'ఇచ్చిన సూచనలు' : 'Feedback Notes'}</span>
              <MessageSquarePlus className="w-4 h-4 text-[#16A34A]" />
            </div>
            <p className="font-mono-num text-2xl font-bold text-[#1E293B]">{feedbackList.length}</p>
          </div>
          <div className="saas-card p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{t(lang, 'sideAppointments')}</span>
              <Calendar className="w-4 h-4 text-[#2563EB]" />
            </div>
            <p className="font-mono-num text-2xl font-bold text-[#1E293B]">{appointments.length}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="app-alert app-alert-danger">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Appointments Tab */}
      {localTab === 'appointments' ? (
        <div className="space-y-5">
          <div className="app-alert app-alert-warning text-xs">
            <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <p>
              <strong>Local Browser Demo Mode:</strong> Appointment slots created here are saved locally in your browser for workflow preview and are not synced to Firestore.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleAddAppointment} className="lg:col-span-5 saas-card p-6 space-y-4">
              <h2 className="section-title">Schedule Guidance Session</h2>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#64748B]">Student Name</label>
                <input
                  type="text"
                  value={apptStudent}
                  onChange={(e) => setApptStudent(e.target.value)}
                  placeholder="Student display name"
                  required
                  className="app-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#64748B]">Date</label>
                  <input
                    type="date"
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    required
                    className="app-input"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#64748B]">Time</label>
                  <input
                    type="time"
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    required
                    className="app-input"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#64748B]">Mode</label>
                <select
                  value={apptMode}
                  onChange={(e) => setApptMode(e.target.value as 'video' | 'in_person')}
                  className="app-select"
                >
                  <option value="video">Video Call (Parent + Student)</option>
                  <option value="in_person">School Counseling Room</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#64748B]">Discussion Focus</label>
                <input
                  type="text"
                  value={apptTopic}
                  onChange={(e) => setApptTopic(e.target.value)}
                  placeholder="e.g., Post-Class 10 stream comparison"
                  required
                  className="app-input"
                />
              </div>
              <button
                type="submit"
                className="btn-primary btn-press w-full py-2.5 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Session</span>
              </button>
            </form>

            <div className="lg:col-span-7 saas-card p-6 space-y-4">
              <h2 className="section-title">
                Upcoming Sessions (<span className="font-mono-num">{appointments.length}</span>)
              </h2>
              {appointments.length === 0 ? (
                <p className="text-sm text-[#64748B] py-6 text-center">No counseling sessions scheduled yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {appointments.map((ap) => (
                    <div
                      key={ap.id}
                      className="app-subpanel p-4 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-[#1E293B]">{ap.studentName}</p>
                        <p className="text-xs text-[#64748B]">
                          {ap.topic} · {ap.mode === 'video' ? 'Video Call' : 'In Person'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono-num text-xs font-semibold text-[#172554]">
                          {ap.date} · {ap.time}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAppointments((prev) => prev.filter((item) => item.id !== ap.id))}
                          className="text-[#94A3B8] hover:text-[#DC2626]"
                          aria-label="Cancel session"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4"><CardSkeleton lines={5} /></div>
          <div className="lg:col-span-8"><CardSkeleton lines={6} /></div>
        </div>
      ) : students.length === 0 ? (
        <div className="saas-card p-10 text-center space-y-2">
          <Users className="w-8 h-8 text-[#64748B] mx-auto opacity-60" />
          <p className="text-sm font-semibold text-[#1E293B]">No assigned students yet</p>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            No students are currently assigned to your counselor account. Administrators can assign students in the Admin Console.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Student List Sidebar */}
          <div className="lg:col-span-4 saas-card p-4 space-y-2 self-start">
            <h2 className="text-sm font-semibold text-[#1E293B] px-2 pb-2 border-b border-[#E2E8F0]">
              Authorized Students (<span className="font-mono-num">{students.length}</span>)
            </h2>
            {students.map((st) => (
              <button
                key={st.userId}
                type="button"
                onClick={() => void selectStudent(st)}
                className={`w-full text-left p-3 rounded-[8px] transition-colors ${
                  selectedStudent?.userId === st.userId
                    ? 'bg-[#EFF6FF] border border-[#BFDBFE] text-[#172554]'
                    : 'hover:bg-[#F5F7FB] text-[#1E293B]'
                }`}
              >
                <p className="text-sm font-semibold">{st.displayName}</p>
                <p className="text-xs text-[#64748B]">
                  Class {st.classLevel} · {st.board} · Consent: {st.consentStatus}
                </p>
              </button>
            ))}
          </div>

          {/* Student Detail Sections */}
          <div className="lg:col-span-8 space-y-6">
            {selectedStudent && (
              <>
                {/* Assigned Students & Profiles */}
                {(showSection('students') || showSection('profiles')) && (
                  <div className="saas-card p-6 space-y-4">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold text-[#1E293B]">{selectedStudent.displayName}</h2>
                        <p className="text-xs text-[#64748B]">
                          Class {selectedStudent.classLevel} · {selectedStudent.board} · {selectedStudent.district},{' '}
                          {selectedStudent.state}
                          {selectedStudent.schoolName ? ` · ${selectedStudent.schoolName}` : ''}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#16A34A] capitalize">
                        Consent: {selectedStudent.consentStatus}
                      </span>
                    </div>

                    <div className="app-subpanel grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs p-3.5">
                      <div>
                        <p className="text-[#64748B] font-medium">Interests</p>
                        <p className="text-[#1E293B] mt-0.5">{selectedStudent.interests.join(', ') || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[#64748B] font-medium">Favourite Subjects</p>
                        <p className="text-[#1E293B] mt-0.5">{selectedStudent.favouriteSubjects.join(', ') || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[#64748B] font-medium">Aspirations</p>
                        <p className="text-[#1E293B] mt-0.5">{selectedStudent.aspirations || '—'}</p>
                      </div>
                    </div>

                    {localTab === 'profiles' && (
                      <div className="app-subpanel grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs p-3.5">
                        <div>
                          <p className="text-[#64748B] font-medium">Hobbies & Activities</p>
                          <p className="text-[#1E293B] mt-0.5">{selectedStudent.hobbies?.join(', ') || '—'}</p>
                        </div>
                        <div>
                          <p className="text-[#64748B] font-medium">Learning Preferences</p>
                          <p className="text-[#1E293B] mt-0.5">{selectedStudent.learningPreferences?.join(', ') || '—'}</p>
                        </div>
                        <div>
                          <p className="text-[#64748B] font-medium">Self-Identified Strengths</p>
                          <p className="text-[#1E293B] mt-0.5">{selectedStudent.strengths?.join(', ') || '—'}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Assessment Reviews */}
                {showSection('assessments') && (
                  <div className="saas-card p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="section-title">
                        Assessment Review ({selectedStudent.displayName})
                      </h3>
                      {studentResult && (
                        <span className="font-mono-num text-xs text-[#64748B]">
                          Coverage: {studentResult.overallCoverage}% · {studentResult.confidenceLevel} confidence
                        </span>
                      )}
                    </div>
                    {studentResult ? (
                      <DimensionCharts scores={studentResult.dimensionScores} lang={lang} />
                    ) : (
                      <p className="text-sm text-[#64748B]">
                        Student has not submitted an assessment yet.
                      </p>
                    )}
                  </div>
                )}

                {/* Student Progress View */}
                {showSection('progress') && (
                  <div className="saas-card p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#2563EB]" />
                      <h3 className="section-title">
                        Student Exploration & Roadmap Progress
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="app-subpanel p-3.5">
                        <p className="text-[#64748B]">Assessment Status</p>
                        <p className="text-sm font-bold text-[#1E293B] mt-1">
                          {studentResult ? `${studentResult.overallCoverage}% Completed` : 'Pending'}
                        </p>
                      </div>
                      <div className="app-subpanel p-3.5">
                        <p className="text-[#64748B]">Active Roadmaps</p>
                        <p className="text-sm font-bold text-[#1E293B] mt-1 font-mono-num">
                          {studentRoadmaps.length}
                        </p>
                      </div>
                      <div className="app-subpanel p-3.5">
                        <p className="text-[#64748B]">Parental Consent</p>
                        <p className="text-sm font-bold text-[#16A34A] capitalize mt-1">
                          {selectedStudent.consentStatus}
                        </p>
                      </div>
                    </div>
                    {studentRoadmaps.length > 0 && (
                      <div className="space-y-2 pt-2">
                        {studentRoadmaps.map((rm) => {
                          const completedStages = rm.stages.filter((s) => s.completed).length;
                          return (
                            <div
                              key={rm.id || rm.careerId}
                              className="app-subpanel p-3 flex items-center justify-between text-xs"
                            >
                              <span className="font-semibold text-[#1E293B] flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                                {rm.title}
                              </span>
                              <span className="font-mono-num text-[#64748B]">
                                {completedStages}/{rm.stages.length} stages completed
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Career Reports Export */}
                {(localTab === 'reports' || localTab === 'overview') && (
                  <div className="saas-card p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <FileText className="w-5 h-5 text-[#172554] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="section-title">
                          Exploratory Report for {selectedStudent.displayName}
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          Download anonymized scores, career alignments, and counselor notes for review meetings.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportStudentReport}
                      className="btn-outline btn-press px-4 py-2 text-xs"
                    >
                      <Download className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Export JSON Report</span>
                    </button>
                  </div>
                )}

                {/* Review Recommendations */}
                {(localTab === 'recommendations' || localTab === 'overview') && studentRecs.length > 0 && (
                  <div className="saas-card p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#172554]" />
                      <h3 className="section-title">
                        Computed Career Alignments ({studentRecs.slice(0, 4).length})
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {studentRecs.slice(0, 4).map((rec) => (
                        <div key={rec.careerId} className="app-subpanel p-4 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#1E293B]">
                              {lang === 'te' ? rec.career?.titleTe : rec.career?.titleEn}
                            </p>
                            <span className="font-mono-num text-xs font-bold text-[#2563EB]">
                              {rec.matchScore}%
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B]">{rec.contributingFactors[0]}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add Counselor Feedback */}
                {showSection('feedback') && (
                  <>
                    {userAccount.role === 'counselor' ? (
                      <form onSubmit={handleSubmitFeedback} className="saas-card p-6 space-y-4">
                        <div className="flex items-center gap-2">
                          <MessageSquarePlus className="w-5 h-5 text-[#172554]" />
                          <h3 className="section-title">Add Counselor Feedback</h3>
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="fbText" className="block text-xs font-medium text-[#64748B]">
                            Guidance & Exploration Recommendations *
                          </label>
                          <textarea
                            id="fbText"
                            rows={4}
                            value={feedbackText}
                            onChange={(e) => setFeedbackText(e.target.value)}
                            maxLength={1500}
                            placeholder="Encourage broader exploration, suggest conversations with teachers, and recommend practical activities..."
                            className="app-textarea"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="fbSteps" className="block text-xs font-medium text-[#64748B]">
                            Recommended Next Steps (one per line)
                          </label>
                          <textarea
                            id="fbSteps"
                            rows={3}
                            value={nextStepsRaw}
                            onChange={(e) => setNextStepsRaw(e.target.value)}
                            placeholder={'Compare MPC and Polytechnic in Stream Explorer\nTry one hands-on weekend project'}
                            className="app-textarea"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="btn-primary btn-press px-5 py-2.5 text-sm"
                        >
                          {submitting ? t(lang, 'loading') : 'Save Feedback'}
                        </button>
                      </form>
                    ) : (
                      <div className="saas-card p-4 text-xs text-[#64748B]">
                        Note: Only accounts with the Counselor role can post counselor_feedback records under Firestore security rules.
                      </div>
                    )}

                    {feedbackList.length > 0 && (
                      <div className="saas-card p-6 space-y-3">
                        <h3 className="section-title">Previous Feedback History</h3>
                        {feedbackList.map((fb) => (
                          <div key={fb.id} className="app-subpanel p-4 text-sm space-y-1">
                            <p className="text-xs font-semibold text-[#172554]">{fb.counselorName}</p>
                            <p className="text-[#1E293B]">{fb.feedbackText}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
