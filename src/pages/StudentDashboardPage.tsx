import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Compass,
  Copy,
  Edit3,
  FileBarChart2,
  Plus,
  Route,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import type {
  AssessmentResultData,
  CareerRecord,
  CounselorFeedbackData,
  Language,
  RecommendationItem,
  RoadmapRecord,
  SavedCareerData,
  StudentAnswerAttempt,
  StudentProfileData,
} from '@/src/types/career';
import type { AppRoute } from '@/src/components/Navbar';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface WeeklyGoal {
  id: string;
  label: string;
  done: boolean;
}

interface StudentDashboardPageProps {
  lang: Language;
  profile: StudentProfileData;
  attempt: StudentAnswerAttempt | null;
  totalQuestions: number;
  latestResult: AssessmentResultData | null;
  recommendations: RecommendationItem[];
  savedCareers: SavedCareerData[];
  recentlyExploredIds: string[];
  careers: CareerRecord[];
  roadmaps: RoadmapRecord[];
  counselorFeedback: CounselorFeedbackData[];
  onNavigate: (route: AppRoute) => void;
  onSelectCareer: (careerId: string) => void;
  onOpenRoadmap: (careerId: string) => void;
}

export function StudentDashboardPage({
  lang,
  profile,
  attempt,
  totalQuestions,
  latestResult,
  recommendations,
  savedCareers,
  recentlyExploredIds,
  careers,
  roadmaps,
  counselorFeedback,
  onNavigate,
  onSelectCareer,
  onOpenRoadmap,
}: StudentDashboardPageProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const storageKey = `aicn_weekly_goals_${profile.userId}`;
  const defaultGoals: WeeklyGoal[] = useMemo(
    () => [
      {
        id: 'goal_1',
        label:
          lang === 'te'
            ? 'స్ట్రీమ్ ఎక్స్‌ప్లోరర్‌లో 2 మార్గాలను పోల్చి చూడండి'
            : 'Compare 2 post-Class 10 pathways in Stream Explorer',
        done: false,
      },
      {
        id: 'goal_2',
        label:
          lang === 'te'
            ? 'మీ ఆసక్తి ఉన్న 1 కెరీర్ రోడ్‌మ్యాప్ తెరిచి చూడండి'
            : 'Review 1 career roadmap and mark a curiosity step',
        done: roadmaps.length > 0,
      },
      {
        id: 'goal_3',
        label:
          lang === 'te'
            ? 'తల్లిదండ్రులు లేదా ఉపాధ్యాయులతో మీ ఫలితాల గురించి చర్చించండి'
            : 'Discuss one career option with a parent or teacher',
        done: false,
      },
    ],
    [lang, roadmaps.length]
  );

  const loadedGoalsKeyRef = useRef<string>(storageKey);
  const [weeklyGoals, setWeeklyGoals] = useState<WeeklyGoal[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) {
        const parsed = JSON.parse(saved) as WeeklyGoal[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return defaultGoals;
  });
  const [newGoalText, setNewGoalText] = useState('');

  useEffect(() => {
    if (loadedGoalsKeyRef.current !== storageKey) {
      loadedGoalsKeyRef.current = storageKey;
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved !== null) {
          const parsed = JSON.parse(saved) as WeeklyGoal[];
          if (Array.isArray(parsed)) {
            setWeeklyGoals(parsed);
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }
      setWeeklyGoals(defaultGoals);
    }
  }, [storageKey, defaultGoals]);

  useEffect(() => {
    if (loadedGoalsKeyRef.current !== storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(weeklyGoals));
    } catch {
      // Ignore storage errors
    }
  }, [storageKey, weeklyGoals]);

  const firstName = profile.displayName.trim().split(' ')[0] || profile.displayName;
  const answeredCount = attempt ? Object.keys(attempt.answers || {}).length : 0;
  const assessmentPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  // Real profile completion calculation
  const profileChecks = [
    Boolean(profile.displayName && profile.board && profile.district),
    profile.interests.length > 0,
    profile.favouriteSubjects.length > 0,
    profile.learningPreferences.length > 0,
    profile.strengths.length > 0,
    profile.hobbies.length > 0 || Boolean(profile.aspirations),
  ];
  const profileCompletionPct = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

  // Career exploration progress metric
  const explorationStepsDone =
    (latestResult ? 1 : 0) +
    (savedCareers.length > 0 ? 1 : 0) +
    (recentlyExploredIds.length > 0 ? 1 : 0) +
    (roadmaps.length > 0 ? 1 : 0);
  const explorationPct = Math.round((explorationStepsDone / 4) * 100);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(profile.guardianLinkCode);
      setCopied(true);
      showToast(lang === 'te' ? 'గార్డియన్ కోడ్ కాపీ చేయబడింది' : 'Guardian Link Code copied', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed — select code manually', 'warning');
    }
  };

  const toggleGoal = (id: string) => {
    setWeeklyGoals((prev) => prev.map((g) => (g.id === id ? { ...g, done: !g.done } : g)));
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = newGoalText.trim();
    if (!val) return;
    setWeeklyGoals((prev) => [
      ...prev.slice(0, 5),
      { id: `g_${Date.now()}`, label: val, done: false },
    ]);
    setNewGoalText('');
  };

  const deleteGoal = (id: string) => {
    setWeeklyGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const savedCareerObjects = savedCareers
    .map((sc) => careers.find((c) => c.id === sc.careerId))
    .filter((c): c is CareerRecord => Boolean(c));

  const recentCareers = recentlyExploredIds
    .map((id) => careers.find((c) => c.id === id))
    .filter((c): c is CareerRecord => Boolean(c))
    .slice(0, 4);

  const topSuggestions = recommendations.slice(0, 3);

  // Real activity timeline derived from existing student state
  const timelineEvents = [
    {
      id: 'tl_profile',
      title: lang === 'te' ? 'విద్యార్థి ప్రొఫైల్ సిద్ధమైంది' : `Class ${profile.classLevel} exploration profile created`,
      meta: `${profile.board} · ${profile.district}, ${profile.state}`,
      done: true,
    },
    {
      id: 'tl_assess',
      title: latestResult
        ? lang === 'te'
          ? 'అన్వేషణ అసెస్‌మెంట్ పూర్తయింది'
          : 'Exploratory assessment completed'
        : answeredCount > 0
          ? lang === 'te'
            ? `అసెస్‌మెంట్ ప్రగతిలో ఉంది (${answeredCount}/${totalQuestions})`
            : `Assessment saved in progress (${answeredCount}/${totalQuestions})`
          : lang === 'te'
            ? 'అసెస్‌మెంట్ ప్రారంభించడానికి సిద్ధంగా ఉంది'
            : 'Ready to begin Class-appropriate assessment',
      meta: latestResult
        ? `${latestResult.overallCoverage}% coverage · ${latestResult.confidenceLevel} confidence`
        : lang === 'te'
          ? 'సమయ పరిమితి లేదు'
          : 'Save & resume anytime',
      done: Boolean(latestResult),
    },
    {
      id: 'tl_saved',
      title:
        savedCareerObjects.length > 0
          ? lang === 'te'
            ? `${savedCareerObjects.length} కెరీర్లు సేవ్ చేయబడ్డాయి`
            : `Bookmarked ${savedCareerObjects.length} career option${savedCareerObjects.length === 1 ? '' : 's'}`
          : lang === 'te'
            ? 'కెరీర్ లైబ్రరీని అన్వేషించండి'
            : 'Bookmark careers to compare paths',
      meta:
        savedCareerObjects.length > 0
          ? savedCareerObjects.slice(0, 2).map((c) => (lang === 'te' ? c.titleTe : c.titleEn)).join(', ')
          : lang === 'te'
            ? '15+ రంగాలు అందుబాటులో ఉన్నాయి'
            : '15+ fields across India',
      done: savedCareerObjects.length > 0,
    },
    {
      id: 'tl_roadmap',
      title:
        roadmaps.length > 0
          ? lang === 'te'
            ? `${roadmaps.length} కెరీర్ రోడ్‌మ్యాప్ సేవ్ చేయబడింది`
            : `Customized ${roadmaps.length} editable roadmap${roadmaps.length === 1 ? '' : 's'}`
          : lang === 'te'
            ? 'మీ మొదటి రోడ్‌మ్యాప్ రూపొందించండి'
            : 'Create a flexible career roadmap',
      meta:
        counselorFeedback.length > 0
          ? `${counselorFeedback.length} counselor note(s) available`
          : lang === 'te'
            ? 'ప్రత్యామ్నాయ మార్గాలతో సహా'
            : 'Includes alternate academic & skill routes',
      done: roadmaps.length > 0,
    },
  ];

  const hasInProgressAssessment = Boolean(attempt && answeredCount > 0 && attempt.status !== 'completed');

  return (
    <div className="space-y-6">
      {/* Welcome Header with First Name + Continue Assessment Header */}
      <div className="saas-card overflow-hidden">
        <div className="bg-[#172554] p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-blue-200">
              {lang === 'te' ? `తరగతి ${profile.classLevel}` : `Class ${profile.classLevel}`} · {profile.board} · {profile.district}, {profile.state}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {t(lang, 'welcomeBack')}, {firstName}
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              {latestResult
                ? lang === 'te'
                  ? 'మీ అన్వేషణ నివేదిక సిద్ధంగా ఉంది. కెరీర్ రంగాలను పోల్చి చూడండి మరియు తల్లిదండ్రులు/కౌన్సిలర్లతో చర్చించండి.'
                  : 'Your exploratory report is ready. Compare streams, review why careers matched, and keep your options open.'
                : hasInProgressAssessment
                  ? lang === 'te'
                    ? `మీరు ${answeredCount}/${totalQuestions} ప్రశ్నలు పూర్తి చేశారు. ఆపిన చోటు నుండి కొనసాగించండి.`
                    : `You have completed ${answeredCount} of ${totalQuestions} questions. Pick up right where you left off.`
                  : lang === 'te'
                    ? 'ఒత్తిడి లేకుండా మీ ఆసక్తులు మరియు బలాలను కనుగొనడానికి అన్వేషణ అసెస్‌మెంట్ ప్రారంభించండి.'
                    : 'Start your gentle, pressure-free discovery assessment to explore interests, reasoning styles, and Class 10 options.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(hasInProgressAssessment ? 'assessment-questions' : 'assessment-intro')}
              className="btn-press inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#172554] bg-white rounded-[8px] hover:bg-[#EFF6FF] whitespace-nowrap"
            >
              {hasInProgressAssessment ? t(lang, 'resumeAssessment') : latestResult ? (lang === 'te' ? 'మళ్లీ అన్వేషించండి' : 'Retake Assessment') : t(lang, 'startAssessment')}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-white/10 border border-white/25 rounded-[8px] hover:bg-white/20 whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {lang === 'te' ? 'ప్రొఫైల్' : 'Edit Profile'}
            </button>
          </div>
        </div>

        {/* Guardian Consent & Link Code Sub-bar */}
        <div className="px-6 py-4 bg-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-t border-[#E2E8F0]">
          <div className="flex items-start gap-3">
            {profile.consentStatus === 'verified' ? (
              <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-[#1E293B]">
                {profile.consentStatus === 'verified'
                  ? t(lang, 'consentVerifiedBanner')
                  : profile.consentStatus === 'withdrawn'
                    ? lang === 'te'
                      ? 'తల్లిదండ్రుల సమ్మతి ఉపసంహరించబడింది.'
                      : 'Parental consent withdrawn. Review Privacy & Consent settings.'
                    : t(lang, 'consentPendingBanner')}
              </p>
              <p className="text-xs text-[#64748B]">
                {lang === 'te'
                  ? 'తల్లిదండ్రుల పోర్టల్‌లో లింక్ చేయడానికి ఈ కోడ్‌ను పంచుకోండి.'
                  : 'Share this code with your parent/guardian to verify DPDP consent.'}
              </p>
            </div>
          </div>

          <div className="app-subpanel flex items-center gap-3 shrink-0 px-3.5 py-2 self-start lg:self-auto">
            <div>
              <span className="block text-[11px] text-[#64748B]">{t(lang, 'guardianLinkCodeLabel')}</span>
              <span className="font-mono-num text-sm font-bold text-[#1E293B]">{profile.guardianLinkCode}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="btn-outline btn-press px-2.5 py-1.5 text-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5 text-[#2563EB]" />}
              {copied ? (lang === 'te' ? 'కాపీ అయింది' : 'Copied') : t(lang, 'copyCode')}
            </button>
          </div>
        </div>
      </div>

      {/* 3 Progress KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="saas-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="caption-label">
              {lang === 'te' ? 'ప్రొఫైల్ పూర్తి' : 'Profile Completion'}
            </p>
            <span className="font-mono-num text-sm font-bold text-[#172554]">{profileCompletionPct}%</span>
          </div>
          <div className="app-progress-track">
            <div
              className="app-progress-fill bg-[#172554]"
              style={{ width: `${Math.max(8, profileCompletionPct)}%` }}
            />
          </div>
          <p className="text-xs text-[#64748B]">
            {profile.interests.length} {lang === 'te' ? 'ఆసక్తులు' : 'interests'} · {profile.favouriteSubjects.length}{' '}
            {lang === 'te' ? 'విషయాలు' : 'subjects'}
          </p>
        </div>

        <div className="saas-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="caption-label">{t(lang, 'assessmentProgress')}</p>
            <span className="font-mono-num text-sm font-bold text-[#2563EB]">
              {answeredCount}/{totalQuestions} ({assessmentPct}%)
            </span>
          </div>
          <div className="app-progress-track">
            <div
              className="app-progress-fill bg-[#2563EB]"
              style={{ width: `${Math.max(6, assessmentPct)}%` }}
            />
          </div>
          <p className="text-xs text-[#64748B]">
            {latestResult
              ? `${latestResult.confidenceLevel} confidence · ${latestResult.overallCoverage}% coverage`
              : lang === 'te'
                ? '9 అంశాల అన్వేషణ'
                : '9-dimension discovery'}
          </p>
        </div>

        <div className="saas-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="caption-label">
              {lang === 'te' ? 'కెరీర్ అన్వేషణ ప్రగతి' : 'Career Exploration Progress'}
            </p>
            <span className="font-mono-num text-sm font-bold text-[#16A34A]">{explorationPct}%</span>
          </div>
          <div className="app-progress-track">
            <div
              className="app-progress-fill bg-[#16A34A]"
              style={{ width: `${Math.max(6, explorationPct)}%` }}
            />
          </div>
          <p className="text-xs text-[#64748B] font-mono-num">
            {savedCareerObjects.length} saved · {roadmaps.length} roadmaps
          </p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: t(lang, 'sideExploreCareers'),
            desc: lang === 'te' ? '15+ కెరీర్లను శోధించి పోల్చండి' : 'Search & compare 15+ fields',
            icon: Compass,
            route: 'recommendations' as AppRoute,
            color: 'text-[#172554] bg-[#EFF6FF]',
          },
          {
            title: t(lang, 'sideStreamExplorer'),
            desc: lang === 'te' ? 'MPC, BiPC, MEC, CEC, ITI పోలిక' : 'Compare MPC, BiPC, ITI & Polytechnic',
            icon: BookOpen,
            route: 'streams' as AppRoute,
            color: 'text-[#2563EB] bg-[#EFF6FF]',
          },
          {
            title: t(lang, 'sideAiMentor'),
            desc: lang === 'te' ? 'తెలుగు లేదా ఇంగ్లీష్‌లో సందేహాలు అడగండి' : 'Ask bilingual guidance questions',
            icon: Sparkles,
            route: 'mentor' as AppRoute,
            color: 'text-[#172554] bg-[#F1F5F9]',
          },
          {
            title: t(lang, 'sideMyResults'),
            desc: lang === 'te' ? 'ప్రింట్ చేయదగిన అన్వేషణ నివేదిక' : 'View & print exploration report',
            icon: FileBarChart2,
            route: 'assessment-results' as AppRoute,
            color: 'text-[#16A34A] bg-[#F0FDF4]',
          },
        ].map((qa) => {
          const Icon = qa.icon;
          return (
            <button
              key={qa.title}
              type="button"
              onClick={() => onNavigate(qa.route)}
              className="saas-card saas-card-interactive p-4 text-left space-y-2.5"
            >
              <div className={`w-9 h-9 rounded-[8px] flex items-center justify-center ${qa.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1E293B]">{qa.title}</p>
                <p className="text-xs text-[#64748B] mt-0.5 leading-snug">{qa.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main 12-Col Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Columns */}
        <div className="lg:col-span-7 space-y-6">
          {/* Top Career Exploration Suggestions */}
          <div className="saas-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#172554]" />
                <h2 className="section-title">
                  {lang === 'te' ? 'టాప్ అన్వేషణ సూచనలు' : 'Top Career Exploration Suggestions'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('recommendations')}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                {lang === 'te' ? 'అన్నీ చూడండి' : 'Explore All'}
              </button>
            </div>

            {topSuggestions.length === 0 ? (
              <div className="app-subpanel p-5 space-y-3">
                <p className="text-sm text-[#64748B]">
                  {lang === 'te'
                    ? 'మీ వ్యక్తిగతీకరించిన అన్వేషణ సూచనలను చూడటానికి అసెస్‌మెంట్ పూర్తి చేయండి.'
                    : 'Complete your exploratory assessment to unlock explainable career matches tailored to your interests and subjects.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('assessment-intro')}
                  className="btn-primary btn-press px-4 py-2 text-xs"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  {t(lang, 'startAssessment')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {topSuggestions.map((rec) => (
                  <button
                    key={rec.careerId}
                    type="button"
                    onClick={() => onSelectCareer(rec.careerId)}
                    className="app-subpanel p-4 hover:border-[#2563EB] hover:bg-white text-left space-y-2 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                      <span className="truncate">{lang === 'te' ? rec.career?.categoryTe : rec.career?.category}</span>
                      <span className="font-mono-num font-bold text-[#2563EB] shrink-0">{rec.matchScore}%</span>
                    </div>
                    <p className="text-sm font-bold text-[#1E293B] leading-snug">
                      {lang === 'te' ? rec.career?.titleTe : rec.career?.titleEn}
                    </p>
                    <p className="text-[11px] text-[#64748B] line-clamp-2">{rec.contributingFactors[0]}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Recently Explored Careers */}
          <div className="saas-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#2563EB]" />
                <h2 className="section-title">
                  {lang === 'te' ? 'ఇటీవల చూసిన కెరీర్లు' : 'Recently Explored Careers'}
                </h2>
              </div>
              <span className="font-mono-num text-xs text-[#64748B]">{recentCareers.length}</span>
            </div>

            {recentCareers.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {lang === 'te'
                  ? 'కెరీర్ లైబ్రరీలో ఏదైనా కెరీర్‌ను తెరిస్తే ఇక్కడ త్వరిత ప్రాప్యత కోసం కనిపిస్తుంది.'
                  : 'Careers you open in the Career Library will appear here for quick return.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recentCareers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCareer(c.id)}
                    className="p-3.5 rounded-[10px] border border-[#E2E8F0] hover:border-[#2563EB] bg-white text-left space-y-1 transition-colors"
                  >
                    <p className="text-xs text-[#64748B]">{lang === 'te' ? c.categoryTe : c.category}</p>
                    <p className="text-sm font-semibold text-[#1E293B] truncate">
                      {lang === 'te' ? c.titleTe : c.titleEn}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Personalized Learning Roadmap */}
          <div className="saas-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Route className="w-5 h-5 text-[#172554]" />
                <h2 className="section-title">
                  {lang === 'te' ? 'వ్యక్తిగత అభ్యాస రోడ్‌మ్యాప్' : 'Personalized Learning Roadmap'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                {lang === 'te' ? 'రోడ్‌మ్యాప్ తెరవండి' : 'Open Builder'}
              </button>
            </div>
            {roadmaps.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {lang === 'te'
                  ? 'కెరీర్ వివరాల నుండి "రోడ్‌మ్యాప్" తెరిచి మీ వ్యక్తిగత ప్రణాళికను సేవ్ చేసుకోండి.'
                  : 'Open any career in the Career Library to customize and save an editable multi-stage roadmap.'}
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]/70">
                {roadmaps.map((rm) => {
                  const doneCount = rm.stages.filter((s) => s.completed).length;
                  return (
                    <div key={rm.id || rm.careerId} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1E293B] truncate">{rm.title}</p>
                        <p className="text-xs text-[#64748B] font-mono-num">
                          {doneCount} / {rm.stages.length} {lang === 'te' ? 'దశలు పూర్తయ్యాయి' : 'stages completed'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenRoadmap(rm.careerId)}
                        className="btn-outline btn-press px-3 py-1.5 text-xs shrink-0"
                      >
                        {lang === 'te' ? 'తెరవండి' : 'Open'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Columns */}
        <div className="lg:col-span-5 space-y-6">
          {/* Weekly Learning Goals */}
          <div className="saas-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#16A34A]" />
                <h2 className="section-title">
                  {lang === 'te' ? 'వారపు అభ్యాస లక్ష్యాలు' : 'Weekly Learning Goals'}
                </h2>
              </div>
              <span className="font-mono-num text-xs text-[#64748B]">
                {weeklyGoals.filter((g) => g.done).length}/{weeklyGoals.length}
              </span>
            </div>

            <div className="space-y-2">
              {weeklyGoals.map((goal) => (
                <div
                  key={goal.id}
                  className="app-subpanel flex items-start justify-between gap-2 p-2.5"
                >
                  <button
                    type="button"
                    onClick={() => toggleGoal(goal.id)}
                    className="flex items-start gap-2.5 text-left flex-1"
                  >
                    {goal.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" />
                    )}
                    <span
                      className={`text-xs sm:text-sm leading-snug ${
                        goal.done ? 'line-through text-[#64748B]' : 'text-[#1E293B]'
                      }`}
                    >
                      {goal.label}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteGoal(goal.id)}
                    className="text-[#94A3B8] hover:text-[#DC2626] p-0.5"
                    aria-label="Remove goal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={addGoal} className="flex gap-2">
              <input
                type="text"
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                placeholder={lang === 'te' ? 'కొత్త లక్ష్యం జోడించండి...' : 'Add a small goal for this week...'}
                maxLength={100}
                className="app-input flex-1 py-2 text-xs"
              />
              <button
                type="submit"
                className="btn-primary btn-press px-3 py-2 text-xs shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === 'te' ? 'జోడించు' : 'Add'}
              </button>
            </form>
          </div>

          {/* Saved Careers */}
          <div className="saas-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-[#2563EB]" />
                <h2 className="section-title">{t(lang, 'savedCareersTitle')}</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('saved-careers')}
                className="text-xs font-semibold text-[#2563EB] hover:underline font-mono-num"
              >
                {savedCareerObjects.length} {lang === 'te' ? 'సేవ్ చేయబడ్డాయి' : 'saved'}
              </button>
            </div>

            {savedCareerObjects.length === 0 ? (
              <p className="text-sm text-[#64748B]">{t(lang, 'noSavedCareers')}</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]/70">
                {savedCareerObjects.slice(0, 4).map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectCareer(c.id)}
                        className="text-sm font-semibold text-[#1E293B] hover:text-[#2563EB] text-left truncate block w-full"
                      >
                        {lang === 'te' ? c.titleTe : c.titleEn}
                      </button>
                      <p className="text-xs text-[#64748B]">
                        {lang === 'te' ? c.categoryTe : c.category} · {c.afterClass10Paths.slice(0, 2).join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenRoadmap(c.id)}
                      className="btn-outline px-2.5 py-1 text-xs shrink-0"
                    >
                      {lang === 'te' ? 'రోడ్‌మ్యాప్' : 'Roadmap'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Career Exploration Activity Timeline */}
          <div className="saas-card p-6 space-y-4">
            <h2 className="section-title">
              {lang === 'te' ? 'అన్వేషణ కాలక్రమం' : 'Exploration Activity Timeline'}
            </h2>
            <div className="space-y-4">
              {timelineEvents.map((ev, idx) => (
                <div key={ev.id} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        ev.done ? 'bg-[#F0FDF4] text-[#16A34A]' : 'bg-[#F1F5F9] text-[#64748B]'
                      }`}
                    >
                      {ev.done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>
                    {idx < timelineEvents.length - 1 && (
                      <div className="w-px h-5 bg-[#E2E8F0] mt-1" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#1E293B]">{ev.title}</p>
                    <p className="text-xs text-[#64748B] truncate">{ev.meta}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Counselor Notes */}
          {counselorFeedback.length > 0 && (
            <div className="saas-card p-6 space-y-3">
              <h2 className="section-title">
                {lang === 'te' ? 'కౌన్సిలర్ సూచనలు' : 'Counselor Feedback'}
              </h2>
              <div className="space-y-3">
                {counselorFeedback.map((fb) => (
                  <div key={fb.id} className="app-subpanel p-3.5 space-y-1.5">
                    <p className="text-xs font-semibold text-[#172554]">{fb.counselorName}</p>
                    <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">{fb.feedbackText}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
