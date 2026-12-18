import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '@/src/firebase';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { ToastProvider, useToast } from '@/src/components/ToastContext';
import { Navbar, type AppRoute } from '@/src/components/Navbar';
import { AppShellLayout, type WorkspaceNotification } from '@/src/components/AppShellLayout';
import { LandingPage } from '@/src/pages/LandingPage';
import { AuthPage } from '@/src/pages/AuthPage';
import { OnboardingPage } from '@/src/pages/OnboardingPage';
import { StudentDashboardPage } from '@/src/pages/StudentDashboardPage';
import { AssessmentIntroPage } from '@/src/pages/AssessmentIntroPage';
import { AssessmentQuestionsPage } from '@/src/pages/AssessmentQuestionsPage';
import { AssessmentResultsPage } from '@/src/pages/AssessmentResultsPage';
import { CareerRecommendationsPage } from '@/src/pages/CareerRecommendationsPage';
import { CareerDetailsPage } from '@/src/pages/CareerDetailsPage';
import { StreamComparisonPage } from '@/src/pages/StreamComparisonPage';
import { CareerRoadmapPage } from '@/src/pages/CareerRoadmapPage';
import { AIMentorPage } from '@/src/pages/AIMentorPage';
import { ParentDashboardPage } from '@/src/pages/ParentDashboardPage';
import { CounselorDashboardPage } from '@/src/pages/CounselorDashboardPage';
import { AdminDashboardPage } from '@/src/pages/AdminDashboardPage';
import { CatalogManagementPage } from '@/src/pages/CatalogManagementPage';
import { PrivacySettingsPage } from '@/src/pages/PrivacySettingsPage';
import { NotificationsPage } from '@/src/pages/NotificationsPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';
import {
  getCounselorFeedbackForStudent,
  getLatestAssessmentResult,
  getSavedCareers,
  getScoringWeights,
  getStudentAssessmentAttempt,
  getStudentProfile,
  getStudentRoadmaps,
  getUserAccount,
  loadCareersCatalog,
  loadEducationPaths,
  loadQuestionsForClass,
  saveAssessmentProgress,
  saveAssessmentResultAndRecommendations,
  saveStudentRoadmap,
  toggleSavedCareer,
  updateUserLanguage,
} from '@/src/services/dataService';
import {
  computeAssessmentScores,
  DEFAULT_SCORING_WEIGHTS,
  generateCareerRecommendations,
} from '@/src/lib/scoringEngine';
import {
  checkRouteAccess,
  getDefaultRouteForRole,
  pathToRoute,
  routeToPath,
} from '@/src/lib/router';
import { CAREERS_LIBRARY } from '@/src/data/careersData';
import { EDUCATION_PATHS } from '@/src/data/educationPathsData';
import {
  CLASS_10_QUESTIONS,
  CLASS_9_QUESTIONS,
  filterQuestionsByFocus,
  type AssessmentFocusCategory,
} from '@/src/data/assessmentsData';
import type {
  AssessmentQuestion,
  AssessmentResultData,
  CareerRecord,
  CounselorFeedbackData,
  EducationPathRecord,
  Language,
  RoadmapRecord,
  SavedCareerData,
  ScoringWeights,
  StudentAnswerAttempt,
  StudentProfileData,
  UserAccountData,
} from '@/src/types/career';
import { t } from '@/src/i18n/translations';

const LAST_ROUTE_STORAGE_KEY = 'aicn_last_safe_route';

function AppShell() {
  const { showToast } = useToast();
  const initialLocation = useMemo(() => pathToRoute(window.location.pathname), []);
  const [route, setRoute] = useState<AppRoute>(initialLocation.route);
  const [activeSubTab, setActiveSubTab] = useState<string>(initialLocation.subTab || 'overview');
  const [lang, setLang] = useState<Language>('en');
  const [assessmentFocus, setAssessmentFocus] = useState<AssessmentFocusCategory>('all');

  // Auth & User State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccountData | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileData | null>(null);
  const [attempt, setAttempt] = useState<StudentAnswerAttempt | null>(null);
  const [latestResult, setLatestResult] = useState<AssessmentResultData | null>(null);
  const [savedCareers, setSavedCareers] = useState<SavedCareerData[]>([]);
  const [roadmaps, setRoadmaps] = useState<RoadmapRecord[]>([]);
  const [counselorFeedback, setCounselorFeedback] = useState<CounselorFeedbackData[]>([]);

  // Reference Catalogs
  const [careers, setCareers] = useState<CareerRecord[]>(CAREERS_LIBRARY);
  const [educationPaths, setEducationPaths] = useState<EducationPathRecord[]>(EDUCATION_PATHS);
  const [questionsClass9, setQuestionsClass9] = useState<AssessmentQuestion[]>(CLASS_9_QUESTIONS);
  const [questionsClass10, setQuestionsClass10] = useState<AssessmentQuestion[]>(CLASS_10_QUESTIONS);
  const [scoringWeights, setScoringWeights] = useState<ScoringWeights>(DEFAULT_SCORING_WEIGHTS);

  // Selected entity & activity state
  const [selectedCareerId, setSelectedCareerId] = useState<string>(CAREERS_LIBRARY[0].id);
  const [mentorInitialPrompt, setMentorInitialPrompt] = useState<string>('');
  const [derivedTags, setDerivedTags] = useState<string[]>([]);
  const [recentlyExploredIds, setRecentlyExploredIds] = useState<string[]>([]);

  const pushRouteUrl = useCallback((nextRoute: AppRoute, nextSubTab?: string, replace = false) => {
    if (nextRoute === 'not-found') return;
    const nextPath = routeToPath(nextRoute, nextSubTab);
    if (window.location.pathname !== nextPath) {
      if (replace) {
        window.history.replaceState({ route: nextRoute, subTab: nextSubTab }, '', nextPath);
      } else {
        window.history.pushState({ route: nextRoute, subTab: nextSubTab }, '', nextPath);
      }
    }
    try {
      if (nextRoute !== 'auth' && nextRoute !== 'assessment-questions') {
        localStorage.setItem(LAST_ROUTE_STORAGE_KEY, JSON.stringify({ route: nextRoute, subTab: nextSubTab || 'overview' }));
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const syncRouteState = useCallback(
    (nextRoute: AppRoute, nextSubTab?: string, replace = false) => {
      setRoute(nextRoute);
      if (nextSubTab !== undefined) {
        setActiveSubTab(nextSubTab);
      }
      pushRouteUrl(nextRoute, nextSubTab, replace);
    },
    [pushRouteUrl]
  );

  // Browser back/forward navigation support
  useEffect(() => {
    const handlePop = () => {
      const parsed = pathToRoute(window.location.pathname);
      setRoute(parsed.route);
      setActiveSubTab(parsed.subTab || 'overview');
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const loadCatalogs = async () => {
    const [cList, eList, q9, q10, w] = await Promise.all([
      loadCareersCatalog(),
      loadEducationPaths(),
      loadQuestionsForClass('9'),
      loadQuestionsForClass('10'),
      getScoringWeights(),
    ]);
    setCareers(cList);
    setEducationPaths(eList);
    setQuestionsClass9(q9);
    setQuestionsClass10(q10);
    setScoringWeights(w);
  };

  useEffect(() => {
    void loadCatalogs();
  }, []);

  const hydrateUserWorkspace = async (uid: string) => {
    try {
      const raw = localStorage.getItem(`aicn_recent_careers_${uid}`);
      setRecentlyExploredIds(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setRecentlyExploredIds([]);
    }

    const account = await getUserAccount(uid);
    setUserAccount(account);
    if (!account) {
      setStudentProfile(null);
      syncRouteState('onboarding', 'overview', true);
      return;
    }

    setLang(account.preferredLanguage || 'en');

    let loadedProfile: StudentProfileData | null = null;
    if (account.role === 'student') {
      loadedProfile = await getStudentProfile(uid);
      setStudentProfile(loadedProfile);
      if (!loadedProfile) {
        syncRouteState('onboarding', 'overview', true);
        return;
      }

      const assessmentId =
        loadedProfile.classLevel === '9' ? 'class9_exploratory_v1' : 'class10_exploratory_v1';
      const [att, res, saved, rms, fbs] = await Promise.all([
        getStudentAssessmentAttempt(uid, assessmentId),
        getLatestAssessmentResult(uid, loadedProfile.classLevel),
        getSavedCareers(uid),
        getStudentRoadmaps(uid),
        getCounselorFeedbackForStudent(uid),
      ]);
      setAttempt(att);
      setLatestResult(res);
      setSavedCareers(saved);
      setRoadmaps(rms);
      setCounselorFeedback(fbs);
    }

    // Re-check current route access once user role/profile finishes hydrating
    const access = checkRouteAccess({
      route,
      isAuthenticated: true,
      userRole: account.role,
      hasStudentProfile: Boolean(loadedProfile),
    });
    if (!access.allowed && access.redirectRoute) {
      syncRouteState(access.redirectRoute, 'overview', true);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void hydrateUserWorkspace(user.uid);
      } else {
        setUserAccount(null);
        setStudentProfile(null);
        setAttempt(null);
        setLatestResult(null);
        setSavedCareers([]);
        setRoadmaps([]);
        setCounselorFeedback([]);
        setRecentlyExploredIds([]);
      }
    });
    return unsub;
  }, []);

  // Enforce route access guard on unauthenticated/unauthorized URL entry
  useEffect(() => {
    if (!authReady) return;
    if (route === 'not-found' || route === 'landing' || route === 'auth') return;
    const access = checkRouteAccess({
      route,
      isAuthenticated: Boolean(firebaseUser),
      userRole: userAccount?.role,
      hasStudentProfile: Boolean(studentProfile),
    });
    if (!access.allowed && access.redirectRoute) {
      if (firebaseUser && !userAccount) return; // Wait for account hydration
      syncRouteState(access.redirectRoute, 'overview', true);
    }
  }, [authReady, route, firebaseUser, userAccount, studentProfile, syncRouteState]);

  const handleToggleLang = () => {
    const next: Language = lang === 'en' ? 'te' : 'en';
    setLang(next);
    if (firebaseUser && userAccount) {
      void updateUserLanguage(firebaseUser.uid, next);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    syncRouteState('landing', 'overview');
  };

  const activeClassLevel = studentProfile?.classLevel || '10';
  const activeQuestions = activeClassLevel === '9' ? questionsClass9 : questionsClass10;
  const focusedQuestions = useMemo(
    () => filterQuestionsByFocus(activeQuestions, assessmentFocus),
    [activeQuestions, assessmentFocus]
  );
  const activeAssessmentId =
    activeClassLevel === '9' ? 'class9_exploratory_v1' : 'class10_exploratory_v1';

  const recommendations = useMemo(() => {
    if (!latestResult) return [];
    return generateCareerRecommendations({
      studentUid: firebaseUser?.uid || 'guest',
      resultId: latestResult.id || 'latest',
      assessmentResult: latestResult,
      derivedTags,
      studentProfile,
      careers,
      weights: scoringWeights,
      lang,
    });
  }, [latestResult, firebaseUser?.uid, derivedTags, studentProfile, careers, scoringWeights, lang]);

  const handleSaveAssessmentProgress = async (
    currentQuestionIndex: number,
    answers: Record<string, string>,
    status: 'in_progress' | 'completed'
  ) => {
    if (!firebaseUser || !studentProfile) return;
    await saveAssessmentProgress({
      studentUid: firebaseUser.uid,
      assessmentId: activeAssessmentId,
      classLevel: activeClassLevel,
      currentQuestionIndex,
      answers,
      status,
      authorizedGuardianUid: studentProfile.linkedGuardianUid,
      authorizedCounselorUid: studentProfile.linkedCounselorUid,
    });
    setAttempt({
      studentUid: firebaseUser.uid,
      assessmentId: activeAssessmentId,
      classLevel: activeClassLevel,
      status,
      currentQuestionIndex,
      answers,
    });
  };

  const handleSubmitAssessmentComplete = async (answers: Record<string, string>) => {
    if (!firebaseUser || !studentProfile) return;
    await handleSaveAssessmentProgress(activeQuestions.length - 1, answers, 'completed');

    const computed = computeAssessmentScores(
      activeQuestions,
      answers,
      firebaseUser.uid,
      activeAssessmentId,
      activeClassLevel,
      lang
    );

    setDerivedTags(computed.derivedTags);

    const recs = generateCareerRecommendations({
      studentUid: firebaseUser.uid,
      resultId: `${firebaseUser.uid}_${activeAssessmentId}_latest`,
      assessmentResult: computed,
      derivedTags: computed.derivedTags,
      studentProfile,
      careers,
      weights: scoringWeights,
      lang,
    });

    const { resultId } = await saveAssessmentResultAndRecommendations({
      result: computed,
      recommendations: recs,
      profile: studentProfile,
    });

    setLatestResult({ ...computed, id: resultId });
    syncRouteState('assessment-results', 'overview');
  };

  const handleToggleSaveCareer = async (careerId: string) => {
    if (!firebaseUser) {
      syncRouteState('auth', 'overview');
      return;
    }
    const currentlySaved = savedCareers.some((s) => s.careerId === careerId);
    await toggleSavedCareer(firebaseUser.uid, careerId, currentlySaved);
    const updated = await getSavedCareers(firebaseUser.uid);
    setSavedCareers(updated);
  };

  const handleOpenCareerDetails = (careerId: string) => {
    setSelectedCareerId(careerId);
    setRecentlyExploredIds((prev) => {
      const next = [careerId, ...prev.filter((id) => id !== careerId)].slice(0, 8);
      if (firebaseUser?.uid) {
        try {
          localStorage.setItem(`aicn_recent_careers_${firebaseUser.uid}`, JSON.stringify(next));
        } catch {
          // Ignore storage quota
        }
      }
      return next;
    });
    syncRouteState('career-details', 'overview');
  };

  const handleOpenRoadmap = (careerId: string) => {
    if (!firebaseUser) {
      syncRouteState('auth', 'overview');
      return;
    }
    setSelectedCareerId(careerId);
    syncRouteState('roadmap', 'overview');
  };

  const handleAskMentor = (prompt: string) => {
    setMentorInitialPrompt(prompt);
    syncRouteState('mentor', 'overview');
  };

  const handleSaveRoadmap = async (roadmap: RoadmapRecord) => {
    if (!firebaseUser) return;
    await saveStudentRoadmap(roadmap, studentProfile);
    const updated = await getStudentRoadmaps(firebaseUser.uid);
    setRoadmaps(updated);
  };

  const selectedCareer = careers.find((c) => c.id === selectedCareerId) || careers[0];
  const existingRoadmapForSelected =
    roadmaps.find((r) => r.careerId === selectedCareer.id) || null;

  const navigateWithGuard = (target: AppRoute, subTab?: string) => {
    const access = checkRouteAccess({
      route: target,
      isAuthenticated: Boolean(firebaseUser),
      userRole: userAccount?.role,
      hasStudentProfile: Boolean(studentProfile),
    });

    if (!access.allowed && access.redirectRoute) {
      if (access.reason) showToast(access.reason, 'warning');
      syncRouteState(access.redirectRoute, 'overview');
      return;
    }

    let resolvedSubTab = subTab;
    if (!resolvedSubTab) {
      if (target === 'parent' || target === 'counselor' || target === 'admin') {
        resolvedSubTab = 'overview';
      } else if (target === 'catalog-admin') {
        resolvedSubTab = 'careers';
      } else if (target === 'recommendations' || target === 'streams') {
        resolvedSubTab = 'all';
      } else {
        resolvedSubTab = 'overview';
      }
    }

    syncRouteState(target, resolvedSubTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubTabChange = (nextTab: string) => {
    syncRouteState(route, nextTab);
  };

  // Real derived workspace notifications
  const notifications: WorkspaceNotification[] = useMemo(() => {
    const items: WorkspaceNotification[] = [];
    if (userAccount?.role === 'student' && studentProfile) {
      if (studentProfile.consentStatus !== 'verified') {
        items.push({
          id: 'notif-consent',
          title: lang === 'te' ? 'గార్డియన్ సమ్మతి పెండింగ్‌లో ఉంది' : 'Guardian Consent Pending',
          detail:
            lang === 'te'
              ? `మీ లింక్ కోడ్ ${studentProfile.guardianLinkCode} తల్లిదండ్రులతో పంచుకోండి.`
              : `Share Guardian Link Code ${studentProfile.guardianLinkCode} with your parent/guardian.`,
          route: 'dashboard',
        });
      }
      if (!latestResult) {
        items.push({
          id: 'notif-assessment',
          title: lang === 'te' ? 'అన్వేషణ అసెస్‌మెంట్ పూర్తి చేయండి' : 'Complete Exploratory Assessment',
          detail:
            lang === 'te'
              ? 'మీ 9-అంశాల బలాలు మరియు కెరీర్ మ్యాచ్‌లను చూడటానికి అసెస్‌మెంట్ ప్రారంభించండి.'
              : 'Unlock your 9-dimension profile and explainable career matches.',
          route: 'assessment-intro',
        });
      }
      if (counselorFeedback.length > 0) {
        items.push({
          id: 'notif-counselor',
          title: lang === 'te' ? 'కౌన్సిలర్ సూచనలు సిద్ధంగా ఉన్నాయి' : 'New Counselor Feedback',
          detail: `${counselorFeedback[0].counselorName} shared guidance notes on your profile.`,
          route: 'reports',
        });
      }
    }
    return items;
  }, [userAccount?.role, studentProfile, latestResult, counselorFeedback, lang]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FB] text-sm text-[#64748B]">
        {t(lang, 'loading')}
      </div>
    );
  }

  const isPublicLayout = route === 'landing' || route === 'auth' || route === 'not-found';

  const pageContent = (
    <>
      {route === 'landing' && (
        <LandingPage
          lang={lang}
          onNavigate={navigateWithGuard}
          isAuthenticated={Boolean(firebaseUser)}
        />
      )}

      {route === 'auth' && (
        <AuthPage
          lang={lang}
          onSuccessRedirect={() => {
            try {
              const saved = localStorage.getItem(LAST_ROUTE_STORAGE_KEY);
              if (saved) {
                const parsed = JSON.parse(saved) as { route: AppRoute; subTab?: string };
                if (parsed.route && parsed.route !== 'landing' && parsed.route !== 'auth') {
                  const accCheck = checkRouteAccess({
                    route: parsed.route,
                    isAuthenticated: true,
                    userRole: userAccount?.role,
                    hasStudentProfile: Boolean(studentProfile),
                  });
                  if (accCheck.allowed) {
                    syncRouteState(parsed.route, parsed.subTab || 'overview');
                    return;
                  }
                }
              }
            } catch {
              // Fall back to default role route
            }

            if (userAccount?.role === 'admin' || userAccount?.role === 'parent' || userAccount?.role === 'counselor') {
              syncRouteState(getDefaultRouteForRole(userAccount.role), 'overview');
            } else if (studentProfile) {
              syncRouteState('dashboard', 'overview');
            } else {
              syncRouteState('onboarding', 'overview');
            }
          }}
        />
      )}

      {route === 'onboarding' && firebaseUser && (
        <OnboardingPage
          uid={firebaseUser.uid}
          email={firebaseUser.email || ''}
          initialDisplayName={firebaseUser.displayName || ''}
          lang={lang}
          existingAccount={userAccount}
          existingProfile={studentProfile}
          onComplete={(account, profile) => {
            setUserAccount(account);
            setStudentProfile(profile);
            setLang(account.preferredLanguage);
            syncRouteState(getDefaultRouteForRole(account.role), 'overview');
          }}
        />
      )}

      {route === 'dashboard' && studentProfile && (
        <StudentDashboardPage
          lang={lang}
          profile={studentProfile}
          attempt={attempt}
          totalQuestions={activeQuestions.filter((q) => q.isActive).length}
          latestResult={latestResult}
          recommendations={recommendations}
          savedCareers={savedCareers}
          recentlyExploredIds={recentlyExploredIds}
          careers={careers}
          roadmaps={roadmaps}
          counselorFeedback={counselorFeedback}
          onNavigate={navigateWithGuard}
          onSelectCareer={handleOpenCareerDetails}
          onOpenRoadmap={handleOpenRoadmap}
        />
      )}

      {route === 'assessment-intro' && (
        <AssessmentIntroPage
          lang={lang}
          studentUid={firebaseUser?.uid || ''}
          classLevel={activeClassLevel}
          totalQuestions={activeQuestions.filter((q) => q.isActive).length}
          attempt={attempt}
          activeSubTab={activeSubTab}
          onSelectSubTab={handleSubTabChange}
          onStartOrResume={(focus) => {
            setAssessmentFocus(focus || 'all');
            syncRouteState('assessment-questions', focus || 'all');
          }}
          onViewResults={() => syncRouteState('assessment-results', 'overview')}
          onBack={() => syncRouteState('dashboard', 'overview')}
        />
      )}

      {route === 'assessment-questions' && (
        <AssessmentQuestionsPage
          lang={lang}
          classLevel={activeClassLevel}
          questions={focusedQuestions}
          initialAttempt={attempt}
          onSaveProgress={handleSaveAssessmentProgress}
          onSubmitComplete={handleSubmitAssessmentComplete}
          onExitToDashboard={() => syncRouteState('dashboard', 'overview')}
        />
      )}

      {(route === 'assessment-results' || route === 'reports') && (
        <AssessmentResultsPage
          lang={lang}
          profile={studentProfile}
          result={latestResult}
          recommendations={recommendations}
          savedCareers={savedCareers}
          counselorFeedback={counselorFeedback}
          onNavigate={navigateWithGuard}
          onSelectCareer={handleOpenCareerDetails}
          onToggleSave={(id) => void handleToggleSaveCareer(id)}
          onOpenRoadmap={handleOpenRoadmap}
        />
      )}

      {(route === 'recommendations' || route === 'saved-careers') && (
        <CareerRecommendationsPage
          lang={lang}
          careers={careers}
          recommendations={recommendations}
          savedCareers={savedCareers}
          profile={studentProfile}
          latestResult={latestResult}
          isAuthenticated={Boolean(firebaseUser)}
          initialCategory={route === 'recommendations' ? activeSubTab : 'all'}
          initialViewMode={
            route === 'saved-careers'
              ? 'saved'
              : activeSubTab && activeSubTab !== 'all' && activeSubTab !== 'overview'
                ? 'all'
                : recommendations.length > 0
                  ? 'recommended'
                  : 'all'
          }
          onToggleSave={(id) => void handleToggleSaveCareer(id)}
          onSelectCareer={handleOpenCareerDetails}
          onOpenRoadmap={handleOpenRoadmap}
          onAskMentor={handleAskMentor}
        />
      )}

      {route === 'career-details' && (
        <CareerDetailsPage
          lang={lang}
          career={selectedCareer}
          profile={studentProfile}
          latestResult={latestResult}
          recommendations={recommendations}
          isAuthenticated={Boolean(firebaseUser)}
          isSaved={savedCareers.some((s) => s.careerId === selectedCareer.id)}
          onToggleSave={(id) => void handleToggleSaveCareer(id)}
          onOpenRoadmap={handleOpenRoadmap}
          onAskMentor={handleAskMentor}
          onBack={() => syncRouteState('recommendations', 'all')}
        />
      )}

      {route === 'streams' && (
        <StreamComparisonPage
          lang={lang}
          paths={educationPaths}
          initialStreamCode={activeSubTab}
          profile={studentProfile}
          latestResult={latestResult}
          recommendations={recommendations}
          isAuthenticated={Boolean(firebaseUser)}
          onSelectStreamCode={handleSubTabChange}
          onAskMentor={handleAskMentor}
        />
      )}

      {route === 'roadmap' && firebaseUser && (
        <CareerRoadmapPage
          lang={lang}
          studentUid={firebaseUser.uid}
          profile={studentProfile}
          career={selectedCareer}
          existingRoadmap={existingRoadmapForSelected}
          onSaveRoadmap={handleSaveRoadmap}
          onBack={() => syncRouteState('career-details', 'overview')}
        />
      )}

      {route === 'mentor' && (
        <AIMentorPage
          lang={lang}
          isAuthenticated={Boolean(firebaseUser)}
          studentUid={firebaseUser?.uid || 'guest'}
          profile={studentProfile}
          latestResult={latestResult}
          recommendations={recommendations}
          initialPrompt={mentorInitialPrompt}
          onRequireAuth={() => syncRouteState('auth', 'overview')}
        />
      )}

      {route === 'parent' && (
        <ParentDashboardPage
          lang={lang}
          uid={firebaseUser?.uid || ''}
          guardianName={userAccount?.displayName || firebaseUser?.displayName || 'Parent'}
          careers={careers}
          educationPaths={educationPaths}
          isAuthenticated={Boolean(firebaseUser)}
          activeSubTab={activeSubTab}
          onSelectSubTab={handleSubTabChange}
          onRequireAuth={() => syncRouteState('auth', 'overview')}
        />
      )}

      {route === 'counselor' && (
        <CounselorDashboardPage
          lang={lang}
          userAccount={userAccount}
          careers={careers}
          isAuthenticated={Boolean(firebaseUser)}
          activeSubTab={activeSubTab}
          onSelectSubTab={handleSubTabChange}
          onRequireAuth={() => syncRouteState('auth', 'overview')}
        />
      )}

      {route === 'admin' && (
        <AdminDashboardPage
          lang={lang}
          userAccount={userAccount}
          isAuthenticated={Boolean(firebaseUser)}
          scoringWeights={scoringWeights}
          activeSubTab={activeSubTab}
          onSelectSubTab={handleSubTabChange}
          onWeightsUpdated={setScoringWeights}
          onNavigate={navigateWithGuard}
          onRequireAuth={() => syncRouteState('auth', 'overview')}
        />
      )}

      {route === 'catalog-admin' && (
        <CatalogManagementPage
          lang={lang}
          userAccount={userAccount}
          careers={careers}
          questionsClass9={questionsClass9}
          questionsClass10={questionsClass10}
          educationPaths={educationPaths}
          activeSubTab={activeSubTab}
          onSelectSubTab={handleSubTabChange}
          onRefreshCatalog={loadCatalogs}
          onBack={() => navigateWithGuard('admin', 'overview')}
        />
      )}

      {route === 'notifications' && (
        <NotificationsPage
          lang={lang}
          notifications={notifications}
          onNavigate={navigateWithGuard}
        />
      )}

      {route === 'privacy' && (
        <PrivacySettingsPage
          lang={lang}
          isAuthenticated={Boolean(firebaseUser)}
          userAccount={userAccount}
          profile={studentProfile}
          latestResult={latestResult}
          savedCareers={savedCareers}
          roadmaps={roadmaps}
          onAfterDelete={() => {
            setStudentProfile(null);
            setAttempt(null);
            setLatestResult(null);
            setSavedCareers([]);
            setRoadmaps([]);
          }}
        />
      )}

      {route === 'not-found' && (
        <NotFoundPage
          lang={lang}
          fallbackRoute={firebaseUser ? getDefaultRouteForRole(userAccount?.role) : 'landing'}
          onNavigate={(target) => navigateWithGuard(target)}
        />
      )}
    </>
  );

  if (isPublicLayout) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#1E293B]">
        <Navbar
          currentRoute={route}
          onNavigate={navigateWithGuard}
          lang={lang}
          onToggleLang={handleToggleLang}
          userAccount={userAccount}
          isAuthenticated={Boolean(firebaseUser)}
        />
        <main className="flex-1">{pageContent}</main>
        <footer className="no-print bg-white border-t border-[#E2E8F0] mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
            <p>
              {t(lang, 'brand')} ·{' '}
              {lang === 'te'
                ? '9 & 10వ తరగతి విద్యార్థుల కోసం అన్వేషణాత్మక మార్గదర్శకత్వం మాత్రమే'
                : 'Exploratory career guidance for Classes 9 & 10 · Not a definitive career prediction'}
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigateWithGuard('streams')}
                className="hover:text-[#172554]"
              >
                {t(lang, 'navStreams')}
              </button>
              <button
                type="button"
                onClick={() => navigateWithGuard('privacy')}
                className="hover:text-[#172554]"
              >
                {lang === 'te' ? 'గోప్యత & DPDP' : 'Privacy & DPDP'}
              </button>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <AppShellLayout
      lang={lang}
      onToggleLang={handleToggleLang}
      currentRoute={route}
      activeSubTab={activeSubTab}
      onNavigate={navigateWithGuard}
      userAccount={userAccount}
      isAuthenticated={Boolean(firebaseUser)}
      onSignOut={() => void handleSignOut()}
      careers={careers}
      educationPaths={educationPaths}
      onSelectCareer={handleOpenCareerDetails}
      notifications={notifications}
    >
      {pageContent}
    </AppShellLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </ErrorBoundary>
  );
}
