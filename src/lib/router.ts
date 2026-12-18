import type { AppRoute } from '@/src/components/Navbar';
import type { UserRole } from '@/src/types/career';

export interface ParsedLocation {
  route: AppRoute;
  subTab: string;
}

const CATALOG_TABS = new Set(['assessments', 'questions', 'careers', 'streams']);

export function routeToPath(route: AppRoute, subTab?: string): string {
  const cleanSub = (subTab || '').trim();
  switch (route) {
    case 'landing':
      return '/';
    case 'auth':
      return '/auth';
    case 'onboarding':
      return '/onboarding';
    case 'dashboard':
      return '/student/overview';
    case 'assessment-intro':
      return cleanSub && cleanSub !== 'overview'
        ? `/student/assessment/${encodeURIComponent(cleanSub)}`
        : '/student/assessment';
    case 'assessment-questions':
      return '/student/assessment/run';
    case 'assessment-results':
      return '/student/results';
    case 'recommendations':
      return cleanSub && cleanSub !== 'overview' && cleanSub !== 'all'
        ? `/student/careers/${encodeURIComponent(cleanSub)}`
        : '/student/careers';
    case 'career-details':
      return '/student/career';
    case 'streams':
      return cleanSub && cleanSub !== 'overview' && cleanSub !== 'all'
        ? `/student/streams/${encodeURIComponent(cleanSub)}`
        : '/student/streams';
    case 'roadmap':
      return '/student/roadmap';
    case 'mentor':
      return '/student/mentor';
    case 'saved-careers':
      return '/student/saved';
    case 'reports':
      return '/student/reports';
    case 'notifications':
      return '/notifications';
    case 'privacy':
      return '/settings';
    case 'parent':
      return cleanSub && cleanSub !== 'overview'
        ? `/parent/${encodeURIComponent(cleanSub)}`
        : '/parent';
    case 'counselor':
      return cleanSub && cleanSub !== 'overview'
        ? `/counselor/${encodeURIComponent(cleanSub)}`
        : '/counselor';
    case 'admin':
      return cleanSub && cleanSub !== 'overview'
        ? `/admin/${encodeURIComponent(cleanSub)}`
        : '/admin';
    case 'catalog-admin':
      return `/admin/catalog/${encodeURIComponent(cleanSub || 'careers')}`;
    case 'not-found':
    default:
      return '/404';
  }
}

export function pathToRoute(pathname: string): ParsedLocation {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { route: 'landing', subTab: 'overview' };
  if (clean === '/auth') return { route: 'auth', subTab: 'overview' };
  if (clean === '/onboarding') return { route: 'onboarding', subTab: 'overview' };
  if (clean === '/notifications') return { route: 'notifications', subTab: 'overview' };
  if (clean === '/settings' || clean === '/privacy') return { route: 'privacy', subTab: 'overview' };

  const parts = clean.split('/').filter(Boolean).map((p) => decodeURIComponent(p));

  if (parts[0] === 'student') {
    const sec = parts[1] || 'overview';
    if (sec === 'overview') return { route: 'dashboard', subTab: 'overview' };
    if (sec === 'assessment') {
      if (parts[2] === 'run') return { route: 'assessment-questions', subTab: 'all' };
      return { route: 'assessment-intro', subTab: parts[2] || 'overview' };
    }
    if (sec === 'results') return { route: 'assessment-results', subTab: 'overview' };
    if (sec === 'careers') return { route: 'recommendations', subTab: parts[2] || 'all' };
    if (sec === 'career') return { route: 'career-details', subTab: 'overview' };
    if (sec === 'streams') return { route: 'streams', subTab: parts[2] || 'all' };
    if (sec === 'roadmap') return { route: 'roadmap', subTab: 'overview' };
    if (sec === 'mentor') return { route: 'mentor', subTab: 'overview' };
    if (sec === 'saved') return { route: 'saved-careers', subTab: 'overview' };
    if (sec === 'reports') return { route: 'reports', subTab: 'overview' };
    return { route: 'not-found', subTab: 'overview' };
  }

  if (parts[0] === 'parent') {
    return { route: 'parent', subTab: parts[1] || 'overview' };
  }
  if (parts[0] === 'counselor') {
    return { route: 'counselor', subTab: parts[1] || 'overview' };
  }
  if (parts[0] === 'admin') {
    if (parts[1] === 'catalog') {
      const catTab = parts[2] && CATALOG_TABS.has(parts[2]) ? parts[2] : 'careers';
      return { route: 'catalog-admin', subTab: catTab };
    }
    return { route: 'admin', subTab: parts[1] || 'overview' };
  }

  return { route: 'not-found', subTab: 'overview' };
}

export function getDefaultRouteForRole(role?: UserRole | null): AppRoute {
  if (role === 'admin') return 'admin';
  if (role === 'counselor') return 'counselor';
  if (role === 'parent') return 'parent';
  return 'dashboard';
}

export function checkRouteAccess(params: {
  route: AppRoute;
  isAuthenticated: boolean;
  userRole?: UserRole | null;
  hasStudentProfile: boolean;
}): { allowed: boolean; redirectRoute?: AppRoute; reason?: string } {
  const { route, isAuthenticated, userRole, hasStudentProfile } = params;

  const authRequiredRoutes = new Set<AppRoute>([
    'onboarding',
    'dashboard',
    'assessment-intro',
    'assessment-questions',
    'assessment-results',
    'saved-careers',
    'reports',
    'roadmap',
    'notifications',
    'catalog-admin',
  ]);

  if (authRequiredRoutes.has(route) && !isAuthenticated) {
    return { allowed: false, redirectRoute: 'auth', reason: 'Please sign in to access this workspace.' };
  }

  if (
    isAuthenticated &&
    userRole === 'student' &&
    !hasStudentProfile &&
    ['dashboard', 'assessment-intro', 'assessment-questions', 'saved-careers', 'reports', 'roadmap'].includes(route)
  ) {
    return { allowed: false, redirectRoute: 'onboarding', reason: 'Complete your student profile first.' };
  }

  if (isAuthenticated && (route === 'admin' || route === 'catalog-admin') && userRole !== 'admin') {
    return {
      allowed: false,
      redirectRoute: getDefaultRouteForRole(userRole),
      reason: 'Administrator access is required for that section.',
    };
  }

  if (
    isAuthenticated &&
    route === 'counselor' &&
    userRole !== 'counselor' &&
    userRole !== 'admin'
  ) {
    return {
      allowed: false,
      redirectRoute: getDefaultRouteForRole(userRole),
      reason: 'Counselor privileges are required for that section.',
    };
  }

  return { allowed: true };
}
