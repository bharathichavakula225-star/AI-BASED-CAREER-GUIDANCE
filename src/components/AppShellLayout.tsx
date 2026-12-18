import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Database,
  FileBarChart2,
  FileText,
  GitBranch,
  Globe,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  PieChart,
  Route,
  Search,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  CareerRecord,
  EducationPathRecord,
  Language,
  UserAccountData,
  UserRole,
} from '@/src/types/career';
import type { AppRoute } from '@/src/components/Navbar';
import { t } from '@/src/i18n/translations';

export interface WorkspaceSubNavItem {
  id: string;
  label: string;
  route: AppRoute;
  subTab: string;
}

export interface WorkspaceNavItem {
  id: string;
  label: string;
  route: AppRoute;
  subTab?: string;
  icon: React.ComponentType<{ className?: string }>;
  groupLabel?: string;
  children?: WorkspaceSubNavItem[];
}

export interface WorkspaceNotification {
  id: string;
  title: string;
  detail: string;
  route: AppRoute;
  subTab?: string;
}

interface AppShellLayoutProps {
  lang: Language;
  onToggleLang: () => void;
  currentRoute: AppRoute;
  activeSubTab: string;
  onNavigate: (route: AppRoute, subTab?: string) => void;
  userAccount: UserAccountData | null;
  isAuthenticated: boolean;
  onSignOut: () => void;
  careers: CareerRecord[];
  educationPaths: EducationPathRecord[];
  onSelectCareer: (careerId: string) => void;
  notifications: WorkspaceNotification[];
  children: React.ReactNode;
}

const COLLAPSE_STORAGE_KEY = 'aicn_sidebar_collapsed';
const EXPANDED_GROUPS_KEY = 'aicn_sidebar_expanded_groups';

export function AppShellLayout({
  lang,
  onToggleLang,
  currentRoute,
  activeSubTab,
  onNavigate,
  userAccount,
  isAuthenticated,
  onSignOut,
  careers,
  educationPaths,
  onSelectCareer,
  notifications,
  children,
}: AppShellLayoutProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COLLAPSE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(EXPANDED_GROUPS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : { 'student-assessment': true };
    } catch {
      return { 'student-assessment': true };
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>([]);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const next = { ...prev, [groupId]: !prev[groupId] };
      try {
        localStorage.setItem(EXPANDED_GROUPS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  // Determine effective sidebar role view
  const effectiveRole: UserRole = useMemo(() => {
    if (currentRoute === 'admin' || currentRoute === 'catalog-admin') {
      return userAccount?.role === 'admin' ? 'admin' : userAccount?.role || 'student';
    }
    if (currentRoute === 'counselor') {
      return userAccount?.role === 'counselor' || userAccount?.role === 'admin'
        ? 'counselor'
        : userAccount?.role || 'student';
    }
    if (currentRoute === 'parent') {
      return 'parent';
    }
    return userAccount?.role || 'student';
  }, [currentRoute, userAccount?.role]);

  const sidebarItems: WorkspaceNavItem[] = useMemo(() => {
    if (effectiveRole === 'parent') {
      return [
        { id: 'parent-overview', label: t(lang, 'sideParentOverview'), route: 'parent', subTab: 'overview', icon: LayoutDashboard, groupLabel: lang === 'te' ? 'కుటుంబ విభాగం' : 'Family Hub' },
        { id: 'parent-students', label: t(lang, 'sideLinkedStudents'), route: 'parent', subTab: 'students', icon: Users },
        { id: 'parent-progress', label: t(lang, 'sideAssessmentProgress'), route: 'parent', subTab: 'progress', icon: ClipboardCheck },
        { id: 'parent-reports', label: t(lang, 'sideCareerReports'), route: 'parent', subTab: 'reports', icon: FileBarChart2 },
        { id: 'parent-pathways', label: lang === 'te' ? 'విద్యా మార్గాల పోలిక' : 'Education Pathways', route: 'parent', subTab: 'pathways', icon: GitBranch },
        { id: 'parent-feedback', label: t(lang, 'sideCounselorFeedback'), route: 'parent', subTab: 'feedback', icon: MessageSquare },
        { id: 'parent-consents', label: t(lang, 'sideConsentPrivacy'), route: 'parent', subTab: 'consents', icon: ShieldCheck, groupLabel: lang === 'te' ? 'సమ్మతి & గోప్యత' : 'Consent & Privacy' },
        { id: 'parent-settings', label: t(lang, 'sidePrivacySettings'), route: 'privacy', icon: Settings },
      ];
    }

    if (effectiveRole === 'counselor') {
      return [
        { id: 'counselor-overview', label: t(lang, 'sideCounselorOverview'), route: 'counselor', subTab: 'overview', icon: LayoutDashboard, groupLabel: lang === 'te' ? 'సమీక్ష' : 'Casework' },
        { id: 'counselor-students', label: t(lang, 'sideAssignedStudents'), route: 'counselor', subTab: 'students', icon: Users },
        { id: 'counselor-profiles', label: lang === 'te' ? 'విద్యార్థుల ప్రొఫైల్స్' : 'Student Profiles', route: 'counselor', subTab: 'profiles', icon: User },
        { id: 'counselor-assessments', label: lang === 'te' ? 'అసెస్‌మెంట్ సమీక్షలు' : 'Assessment Reviews', route: 'counselor', subTab: 'assessments', icon: ClipboardCheck },
        { id: 'counselor-recs', label: t(lang, 'sideReviewRecommendations'), route: 'counselor', subTab: 'recommendations', icon: Compass },
        { id: 'counselor-feedback', label: t(lang, 'sideFeedbackGuidance'), route: 'counselor', subTab: 'feedback', icon: MessageSquare },
        { id: 'counselor-progress', label: lang === 'te' ? 'విద్యార్థి పురోగతి' : 'Student Progress', route: 'counselor', subTab: 'progress', icon: Activity },
        { id: 'counselor-appointments', label: t(lang, 'sideAppointments'), route: 'counselor', subTab: 'appointments', icon: Calendar, groupLabel: lang === 'te' ? 'సెషన్లు & నివేదికలు' : 'Sessions & Reports' },
        { id: 'counselor-reports', label: t(lang, 'sideCareerReports'), route: 'counselor', subTab: 'reports', icon: FileText },
        { id: 'counselor-settings', label: t(lang, 'sideSettings'), route: 'privacy', icon: Settings },
      ];
    }

    if (effectiveRole === 'admin') {
      return [
        { id: 'admin-overview', label: t(lang, 'sideAdminOverview'), route: 'admin', subTab: 'overview', icon: LayoutDashboard, groupLabel: lang === 'te' ? 'నిర్వహణ' : 'Directory' },
        { id: 'admin-users', label: t(lang, 'sideUserManagement'), route: 'admin', subTab: 'users', icon: Users },
        { id: 'admin-students', label: t(lang, 'sideStudentManagement'), route: 'admin', subTab: 'students', icon: User },
        { id: 'admin-parents', label: lang === 'te' ? 'తల్లిదండ్రుల నిర్వహణ' : 'Parent Management', route: 'admin', subTab: 'parents', icon: ShieldCheck },
        { id: 'admin-counselors', label: t(lang, 'sideCounselorManagement'), route: 'admin', subTab: 'counselors', icon: UserCheck },
        { id: 'admin-assessments', label: t(lang, 'sideAssessmentManagement'), route: 'catalog-admin', subTab: 'assessments', icon: ClipboardCheck, groupLabel: lang === 'te' ? 'కేటలాగ్' : 'Catalog' },
        { id: 'admin-questions', label: t(lang, 'sideQuestionBank'), route: 'catalog-admin', subTab: 'questions', icon: HelpCircle },
        { id: 'admin-careers', label: t(lang, 'sideCareerDatabase'), route: 'catalog-admin', subTab: 'careers', icon: Database },
        { id: 'admin-pathways', label: t(lang, 'sideEducationPathways'), route: 'catalog-admin', subTab: 'streams', icon: GitBranch },
        { id: 'admin-ai', label: t(lang, 'sideAiConfig'), route: 'admin', subTab: 'ai-config', icon: Sparkles, groupLabel: lang === 'te' ? 'AI & గవర్నెన్స్' : 'AI & Governance' },
        { id: 'admin-ai-usage', label: lang === 'te' ? 'AI వినియోగ విశ్లేషణ' : 'AI Usage Analytics', route: 'admin', subTab: 'ai-usage', icon: Activity },
        { id: 'admin-rec-analytics', label: lang === 'te' ? 'సూచనల విశ్లేషణ' : 'Recommendation Analytics', route: 'admin', subTab: 'rec-analytics', icon: PieChart },
        { id: 'admin-analytics', label: t(lang, 'sideAnalyticsReports'), route: 'admin', subTab: 'analytics', icon: BarChart3 },
        { id: 'admin-privacy', label: t(lang, 'sidePrivacyManagement'), route: 'admin', subTab: 'consents', icon: ShieldCheck },
        { id: 'admin-audit', label: t(lang, 'sideAuditLogs'), route: 'admin', subTab: 'audit', icon: FileText },
        { id: 'admin-settings', label: t(lang, 'sideSystemSettings'), route: 'admin', subTab: 'weights', icon: Sliders },
      ];
    }

    // Default Student Sidebar with grouped navigation
    return [
      { id: 'student-overview', label: t(lang, 'sideOverview'), route: 'dashboard', icon: LayoutDashboard, groupLabel: lang === 'te' ? 'ప్రధాన విభాగం' : 'Workspace' },
      { id: 'student-profile', label: t(lang, 'sideMyProfile'), route: 'onboarding', icon: User },
      {
        id: 'student-assessment',
        label: t(lang, 'sideCareerAssessment'),
        route: 'assessment-intro',
        subTab: 'overview',
        icon: ClipboardCheck,
        children: [
          { id: 'assess-interest', label: lang === 'te' ? 'ఆసక్తి అన్వేషణ' : 'Interest Assessment', route: 'assessment-intro', subTab: 'interest' },
          { id: 'assess-aptitude', label: lang === 'te' ? 'ఆప్టిట్యూడ్ అన్వేషణ' : 'Aptitude Exploration', route: 'assessment-intro', subTab: 'aptitude' },
          { id: 'assess-subjects', label: lang === 'te' ? 'విషయ ప్రాధాన్యతలు' : 'Subject Preferences', route: 'assessment-intro', subTab: 'subjects' },
          { id: 'assess-history', label: lang === 'te' ? 'పాత అసెస్‌మెంట్లు' : 'Assessment History', route: 'assessment-intro', subTab: 'history' },
        ],
      },
      { id: 'student-results', label: t(lang, 'sideMyResults'), route: 'assessment-results', icon: FileBarChart2 },
      {
        id: 'student-explore',
        label: t(lang, 'sideExploreCareers'),
        route: 'recommendations',
        subTab: 'all',
        icon: Compass,
        groupLabel: lang === 'te' ? 'అన్వేషణ & ప్రణాళిక' : 'Explore & Plan',
        children: [
          { id: 'cat-science', label: lang === 'te' ? 'విజ్ఞాన శాస్త్రం (Science)' : 'Science', route: 'recommendations', subTab: 'Science' },
          { id: 'cat-engineering', label: lang === 'te' ? 'ఇంజనీరింగ్' : 'Engineering', route: 'recommendations', subTab: 'Engineering' },
          { id: 'cat-medical', label: lang === 'te' ? 'వైద్యం & ఆరోగ్యం' : 'Medical', route: 'recommendations', subTab: 'Medical' },
          { id: 'cat-tech', label: lang === 'te' ? 'టెక్నాలజీ' : 'Technology', route: 'recommendations', subTab: 'Technology' },
          { id: 'cat-commerce', label: lang === 'te' ? 'వాణిజ్యం & ఆర్థికం' : 'Commerce', route: 'recommendations', subTab: 'Commerce' },
          { id: 'cat-arts', label: lang === 'te' ? 'కళలు & డిజైన్' : 'Arts & Design', route: 'recommendations', subTab: 'Arts & Design' },
          { id: 'cat-humanities', label: lang === 'te' ? 'హ్యుమానిటీస్' : 'Humanities', route: 'recommendations', subTab: 'Humanities' },
          { id: 'cat-defence', label: lang === 'te' ? 'ప్రభుత్వ & రక్షణ సేవలు' : 'Government & Defence', route: 'recommendations', subTab: 'Government & Defence' },
          { id: 'cat-vocational', label: lang === 'te' ? 'వొకేషనల్ కెరీర్లు' : 'Vocational Careers', route: 'recommendations', subTab: 'Vocational Careers' },
        ],
      },
      {
        id: 'student-streams',
        label: t(lang, 'sideStreamExplorer'),
        route: 'streams',
        subTab: 'all',
        icon: BookOpen,
        children: [
          { id: 'stream-mpc', label: 'MPC', route: 'streams', subTab: 'MPC' },
          { id: 'stream-bipc', label: 'BiPC', route: 'streams', subTab: 'BiPC' },
          { id: 'stream-mec', label: 'MEC', route: 'streams', subTab: 'MEC' },
          { id: 'stream-cec', label: 'CEC', route: 'streams', subTab: 'CEC' },
          { id: 'stream-poly', label: lang === 'te' ? 'పాలిటెక్నిక్' : 'Polytechnic', route: 'streams', subTab: 'Polytechnic' },
          { id: 'stream-iti', label: 'ITI', route: 'streams', subTab: 'ITI' },
        ],
      },
      { id: 'student-roadmap', label: t(lang, 'sideCareerRoadmap'), route: 'roadmap', icon: Route },
      { id: 'student-mentor', label: t(lang, 'sideAiMentor'), route: 'mentor', icon: Sparkles },
      { id: 'student-saved', label: t(lang, 'sideSavedCareers'), route: 'saved-careers', icon: Bookmark, groupLabel: lang === 'te' ? 'ఖాతా & నివేదికలు' : 'Saved & Settings' },
      { id: 'student-reports', label: t(lang, 'sideMyReports'), route: 'reports', icon: FileText },
      { id: 'student-notifications', label: t(lang, 'notificationsTitle'), route: 'notifications', icon: Bell },
      { id: 'student-settings', label: t(lang, 'sideSettings'), route: 'privacy', icon: Settings },
    ];
  }, [effectiveRole, lang]);

  const isNavItemActive = (item: WorkspaceNavItem) => {
    if (item.route === 'assessment-intro' && (currentRoute === 'assessment-intro' || currentRoute === 'assessment-questions')) {
      return true;
    }
    if (item.route === 'recommendations' && currentRoute === 'career-details') {
      return true;
    }
    if (item.subTab && item.children) {
      return currentRoute === item.route;
    }
    if (item.subTab) {
      return currentRoute === item.route && (activeSubTab === item.subTab || (!activeSubTab && item.subTab === 'overview'));
    }
    return currentRoute === item.route;
  };

  const activeItemLabel = useMemo(() => {
    for (const item of sidebarItems) {
      if (item.children) {
        const subMatch = item.children.find(
          (c) => c.route === currentRoute && c.subTab === activeSubTab
        );
        if (subMatch) return `${item.label} · ${subMatch.label}`;
      }
      if (isNavItemActive(item)) return item.label;
    }
    if (currentRoute === 'career-details') return lang === 'te' ? 'కెరీర్ వివరాలు' : 'Career Details';
    if (currentRoute === 'assessment-questions') return t(lang, 'sideCareerAssessment');
    if (currentRoute === 'notifications') return t(lang, 'notificationsTitle');
    if (currentRoute === 'not-found') return '404';
    return t(lang, 'navDashboard');
  }, [sidebarItems, currentRoute, activeSubTab, lang]);

  const roleDisplayName =
    effectiveRole === 'admin'
      ? t(lang, 'roleAdmin')
      : effectiveRole === 'counselor'
        ? lang === 'te' ? 'కౌన్సిలర్' : 'Counselor'
        : effectiveRole === 'parent'
          ? t(lang, 'roleParent')
          : lang === 'te' ? 'విద్యార్థి' : 'Student';

  const visibleNotifications = notifications.filter((n) => !dismissedNotifIds.includes(n.id));

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [], careers: [], streams: [] };
    return {
      pages: sidebarItems.filter((p) => p.label.toLowerCase().includes(q)).slice(0, 4),
      careers: careers
        .filter(
          (c) =>
            c.isActive &&
            (c.titleEn.toLowerCase().includes(q) ||
              c.titleTe.toLowerCase().includes(q) ||
              c.category.toLowerCase().includes(q))
        )
        .slice(0, 5),
      streams: educationPaths
        .filter(
          (p) =>
            p.code.toLowerCase().includes(q) ||
            p.nameEn.toLowerCase().includes(q) ||
            p.nameTe.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [searchQuery, sidebarItems, careers, educationPaths]);

  const handleNavClick = (route: AppRoute, subTab?: string) => {
    setMobileDrawerOpen(false);
    setMobileSearchOpen(false);
    setSearchOpen(false);
    onNavigate(route, subTab);
  };

  const userInitials = (userAccount?.displayName || 'Guest')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('') || 'U';

  const mobileBottomItems = sidebarItems.slice(0, 4);

  const renderSearchDropdown = () => (
    <div className="app-popover absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] p-2 z-50 space-y-2 max-h-96 overflow-y-auto">
      {searchResults.pages.length === 0 &&
      searchResults.careers.length === 0 &&
      searchResults.streams.length === 0 ? (
        <p className="text-xs text-[#64748B] p-3 text-center">
          {lang === 'te' ? 'ఫలితాలు లేవు.' : 'No matching items found.'}
        </p>
      ) : (
        <>
          {searchResults.pages.length > 0 && (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold text-[#64748B]">
                {lang === 'te' ? 'పేజీలు' : 'Pages'}
              </p>
              {searchResults.pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    handleNavClick(p.route, p.subTab);
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs font-medium text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#172554] rounded-[6px]"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
          {searchResults.careers.length > 0 && (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold text-[#64748B]">
                {lang === 'te' ? 'కెరీర్లు' : 'Careers'}
              </p>
              {searchResults.careers.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchOpen(false);
                    setMobileSearchOpen(false);
                    onSelectCareer(c.id);
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#172554] rounded-[6px]"
                >
                  <span className="font-medium block truncate">
                    {lang === 'te' ? c.titleTe : c.titleEn}
                  </span>
                  <span className="text-[11px] text-[#64748B]">{c.category}</span>
                </button>
              ))}
            </div>
          )}
          {searchResults.streams.length > 0 && (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold text-[#64748B]">
                {lang === 'te' ? '10వ తరగతి స్ట్రీమ్స్' : 'Class 10 Pathways'}
              </p>
              {searchResults.streams.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    handleNavClick('streams', st.code);
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs font-medium text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#172554] rounded-[6px]"
                >
                  {st.code} · {lang === 'te' ? st.nameTe : st.nameEn}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderSidebarProfile = (isMobile: boolean) => {
    const isExpanded = !collapsed || isMobile;
    if (!isAuthenticated) {
      return (
        <button
          type="button"
          onClick={() => handleNavClick('auth')}
          title={t(lang, 'signIn')}
          className={`w-full flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors ${
            !isExpanded ? 'justify-center px-2' : ''
          }`}
        >
          <User className="w-4 h-4 shrink-0" />
          {isExpanded && <span>{t(lang, 'signIn')}</span>}
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleNavClick(effectiveRole === 'student' ? 'onboarding' : 'privacy')}
        title={!isExpanded ? `${userAccount?.displayName || 'Learner'} (${roleDisplayName})` : undefined}
        className={`w-full flex items-center gap-2.5 rounded-[10px] p-2 bg-white/10 hover:bg-white/15 border border-white/10 text-left transition-colors ${
          !isExpanded ? 'justify-center' : ''
        }`}
      >
        <span className="w-8 h-8 rounded-[8px] bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center shrink-0">
          {userInitials}
        </span>
        {isExpanded && (
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {userAccount?.displayName || 'Learner'}
            </p>
            <p className="text-[11px] text-slate-300 truncate">{roleDisplayName}</p>
          </div>
        )}
      </button>
    );
  };

  const renderNavList = (isMobile: boolean) => (
    <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
      {sidebarItems.map((item, idx) => {
        const Icon = item.icon;
        const active = isNavItemActive(item);
        const hasChildren = Boolean(item.children && item.children.length > 0);
        const isGroupExpanded = Boolean(expandedGroups[item.id] || active);
        const isExpanded = !collapsed || isMobile;

        return (
          <React.Fragment key={item.id}>
            {item.groupLabel && idx > 0 && (
              <div className={`pt-3 pb-1 ${isExpanded ? 'px-2.5' : 'px-1'}`}>
                {isExpanded ? (
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {item.groupLabel}
                  </p>
                ) : (
                  <div className="h-px bg-white/10 my-1" aria-hidden="true" />
                )}
              </div>
            )}
            {item.groupLabel && idx === 0 && isExpanded && (
              <p className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {item.groupLabel}
              </p>
            )}

            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  if (hasChildren && !collapsed && !isMobile) {
                    toggleGroup(item.id);
                  }
                  handleNavClick(item.route, item.subTab);
                }}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`group w-full flex items-center gap-3 rounded-[8px] px-3 py-2 text-xs sm:text-[13px] font-medium transition-colors ${
                  collapsed && !isMobile ? 'justify-center px-2' : ''
                } ${
                  active
                    ? 'bg-[#2563EB] text-white font-semibold'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 ${
                    active ? 'text-white' : 'text-slate-300 group-hover:text-white'
                  }`}
                />
                {isExpanded && <span className="truncate flex-1 text-left">{item.label}</span>}
                {isExpanded && hasChildren && (
                  <ChevronDown
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleGroup(item.id);
                    }}
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                      isGroupExpanded ? 'rotate-180 text-white' : 'text-slate-300'
                    }`}
                  />
                )}
              </button>

              {hasChildren && isExpanded && isGroupExpanded && (
                <div className="ml-6 pl-2 space-y-0.5 py-0.5">
                  {item.children!.map((child) => {
                    const subActive =
                      currentRoute === child.route && activeSubTab === child.subTab;
                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => handleNavClick(child.route, child.subTab)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-[6px] text-xs transition-colors truncate ${
                          subActive
                            ? 'bg-white/15 text-white font-semibold'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {child.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </nav>
  );

  return (
    <div className="app-shell">
      {/* Desktop Sticky Collapsible Left Navy Sidebar */}
      <aside
        className={`no-print hidden md:flex flex-col sticky top-0 h-screen bg-[#172554] text-white border-r border-[#1E3A8A] shrink-0 transition-[width] duration-200 ease-out z-30 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
        aria-label="Workspace Sidebar"
      >
        {/* Brand Row */}
        <div
          className={`h-[60px] flex items-center border-b border-white/10 px-4 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('landing')}
            className="flex items-center gap-2.5 text-left rounded-[8px] min-w-0"
            title={t(lang, 'brand')}
          >
            <span className="w-8 h-8 rounded-[8px] bg-[#2563EB] flex items-center justify-center text-white shrink-0">
              <Compass className="w-4 h-4" />
            </span>
            {!collapsed && (
              <span className="text-sm font-bold tracking-tight text-white truncate">
                {t(lang, 'brand')}
              </span>
            )}
          </button>
        </div>

        {renderNavList(false)}

        {/* Sidebar Bottom Profile Section + Collapse Toggle */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {renderSidebarProfile(false)}
          <button
            type="button"
            onClick={toggleCollapsed}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>{lang === 'te' ? 'సైడ్‌బార్ కుదించు' : 'Collapse Sidebar'}</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div className="no-print fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#172554] text-white h-full flex flex-col border-r border-[#1E3A8A] shadow-2xl z-10">
            <div className="h-[60px] flex items-center justify-between px-4 border-b border-white/10">
              <button
                type="button"
                onClick={() => handleNavClick('landing')}
                className="flex items-center gap-2.5 font-bold text-sm text-white"
              >
                <span className="w-7 h-7 rounded-[8px] bg-[#2563EB] flex items-center justify-center text-white">
                  <Compass className="w-4 h-4" />
                </span>
                <span>{t(lang, 'brand')}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-2 text-slate-300 hover:text-white rounded-[8px]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList(true)}
            <div className="p-3 border-t border-white/10">{renderSidebarProfile(true)}</div>
          </aside>
        </div>
      )}

      {/* Main Content Area Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Bar */}
        <header className="no-print relative md:sticky md:top-0 z-20 app-topbar">
          {/* Left: Mobile drawer button + Breadcrumbs */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden btn-icon -ml-1 text-[#1E293B]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleNavClick('landing')}
                className="hidden sm:inline text-[#64748B] hover:text-[#172554] whitespace-nowrap"
              >
                {t(lang, 'brand')}
              </button>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
              <span className="hidden lg:inline text-[#64748B] whitespace-nowrap">{roleDisplayName}</span>
              <ChevronRight className="hidden lg:inline w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
              <span className="font-semibold text-[#1E293B] truncate">{activeItemLabel}</span>
            </nav>
          </div>

          {/* Right: Global Search, Language Switcher, Notification Panel, Profile Dropdown */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Desktop Global Search */}
            <div className="relative hidden lg:block w-64 xl:w-72" ref={searchRef}>
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={t(lang, 'globalSearchPlaceholder')}
                className="app-input pl-9 pr-3 py-1.5 text-xs"
                aria-label="Global workspace search"
              />
              {searchOpen && searchQuery.trim().length > 0 && renderSearchDropdown()}
            </div>

            {/* Compact Search Trigger on < lg screens */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              className="lg:hidden btn-icon"
              aria-label={t(lang, 'globalSearchPlaceholder')}
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={onToggleLang}
              className="btn-outline btn-press px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0"
              aria-label="Switch language between English and Telugu"
            >
              <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{t(lang, 'langSwitch')}</span>
            </button>

            {/* Notifications Panel */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative btn-icon"
                aria-label={t(lang, 'notificationsTitle')}
              >
                <Bell className="w-4 h-4" />
                {visibleNotifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-mono-num font-bold flex items-center justify-center">
                    {visibleNotifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="app-popover absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#1E293B]">{t(lang, 'notificationsTitle')}</h3>
                    <div className="flex items-center gap-2.5">
                      {visibleNotifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setDismissedNotifIds(notifications.map((n) => n.id))}
                          className="text-[11px] font-medium text-[#2563EB] hover:underline"
                        >
                          {lang === 'te' ? 'క్లియర్' : 'Clear all'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          handleNavClick('notifications');
                        }}
                        className="text-[11px] font-semibold text-[#172554] hover:underline"
                      >
                        {lang === 'te' ? 'అన్నీ చూడండి' : 'View all'}
                      </button>
                    </div>
                  </div>
                  {visibleNotifications.length === 0 ? (
                    <div className="py-4 text-center space-y-1">
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A] mx-auto" />
                      <p className="text-xs text-[#64748B]">{t(lang, 'noNotifications')}</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {visibleNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            handleNavClick(n.route, n.subTab);
                          }}
                          className="app-subpanel w-full text-left p-2.5 hover:bg-[#EFF6FF] hover:border-[#BFDBFE] transition-colors space-y-0.5"
                        >
                          <p className="text-xs font-semibold text-[#1E293B]">{n.title}</p>
                          <p className="text-[11px] text-[#64748B] leading-snug">{n.detail}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            {isAuthenticated ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F5F7FB] transition-colors"
                  aria-label="Open profile menu"
                >
                  <span className="w-7 h-7 rounded-[6px] bg-[#172554] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {userInitials}
                  </span>
                  <span className="hidden sm:block text-left max-w-[110px]">
                    <span className="block text-xs font-semibold text-[#1E293B] truncate">
                      {userAccount?.displayName || 'User'}
                    </span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                </button>

                {profileOpen && (
                  <div className="app-popover absolute right-0 mt-2 w-60 p-2 z-50 space-y-1">
                    <div className="px-3 py-2 border-b border-[#E2E8F0]">
                      <p className="text-xs font-bold text-[#1E293B] truncate">
                        {userAccount?.displayName || 'Learner'}
                      </p>
                      <p className="text-[11px] text-[#64748B] capitalize">{roleDisplayName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        handleNavClick('onboarding');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#1E293B] hover:bg-[#F5F7FB] rounded-[8px]"
                    >
                      <User className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>{t(lang, 'sideMyProfile')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        handleNavClick('privacy');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#1E293B] hover:bg-[#F5F7FB] rounded-[8px]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>{t(lang, 'privacyTitle')}</span>
                    </button>
                    <div className="pt-1 border-t border-[#E2E8F0]">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onSignOut();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] rounded-[8px]"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{t(lang, 'signOut')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNavClick('auth')}
                className="btn-primary px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0"
              >
                {t(lang, 'signIn')}
              </button>
            )}
          </div>
        </header>

        {/* Expandable Mobile/Tablet Search Strip */}
        {mobileSearchOpen && (
          <div className="no-print lg:hidden bg-white border-b border-[#E2E8F0] px-4 py-2.5 relative">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(lang, 'globalSearchPlaceholder')}
                className="app-input pl-9 pr-8 py-2 text-xs"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(false);
                  setSearchQuery('');
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] p-1"
                aria-label="Close search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {searchQuery.trim().length > 0 && renderSearchDropdown()}
          </div>
        )}

        {/* Main Viewport */}
        <main className="app-main">{children}</main>

        {/* Footer */}
        <footer className="no-print app-footer mb-14 md:mb-0">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
            <p>
              {t(lang, 'brand')} ·{' '}
              {lang === 'te'
                ? '9 & 10వ తరగతి విద్యార్థుల కోసం అన్వేషణాత్మక మార్గదర్శకత్వం మాత్రమే'
                : 'Exploratory career guidance for Classes 9 & 10 · Not a definitive career prediction'}
            </p>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => handleNavClick('streams')} className="hover:text-[#172554]">
                {t(lang, 'sideStreamExplorer')}
              </button>
              <button type="button" onClick={() => handleNavClick('privacy')} className="hover:text-[#172554]">
                {t(lang, 'sideConsentPrivacy')}
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Compact Bottom Navigation Bar */}
      <nav
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white border-t border-[#E2E8F0] grid grid-cols-5 items-center px-1"
        aria-label="Mobile navigation"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(item);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.route, item.subTab)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[10px] font-medium min-w-0 ${
                active ? 'text-[#2563EB] font-semibold' : 'text-[#64748B]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[10px] font-medium text-[#64748B]"
        >
          <ChevronLeft className="w-4 h-4 rotate-90" />
          <span>{lang === 'te' ? 'మెనూ' : 'More'}</span>
        </button>
      </nav>
    </div>
  );
}
