import type { User } from 'firebase/auth';
import {
  auth,
  db,
  getFirebaseConfigValidation,
  getFirebaseInitErrors,
  probeFirestoreConnection,
} from '@/src/firebase';

export type FirebaseConnectionState =
  | 'initializing'
  | 'connected'
  | 'auth_unavailable'
  | 'firestore_unavailable'
  | 'config_missing'
  | 'permission_denied'
  | 'network_unavailable';

export interface FirebaseHealthChecks {
  configLoaded: boolean;
  authInitialized: boolean;
  firestoreReachable: boolean;
  userAuthenticated: boolean;
  userAuthorized: boolean;
}

export interface FirebaseHealthReport {
  state: FirebaseConnectionState;
  label: string;
  detail: string;
  checks: FirebaseHealthChecks;
  projectId: string;
  databaseId: string;
  authDomain: string;
  missingKeys: string[];
  checkedAt: string;
}

export function classifyFirebaseError(err: unknown): {
  category: FirebaseConnectionState;
  code: string;
  message: string;
} {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const message = err instanceof Error ? err.message : String(err || '');
  const lower = `${code} ${message}`.toLowerCase();

  if (
    lower.includes('permission-denied') ||
    lower.includes('missing or insufficient permissions')
  ) {
    return { category: 'permission_denied', code: code || 'permission-denied', message };
  }
  if (
    lower.includes('network-request-failed') ||
    lower.includes('client is offline') ||
    lower.includes('failed to fetch')
  ) {
    return { category: 'network_unavailable', code: code || 'network-unavailable', message };
  }
  if (lower.includes('auth/')) {
    return { category: 'auth_unavailable', code: code || 'auth-error', message };
  }
  return { category: 'firestore_unavailable', code: code || 'unavailable', message };
}

export function buildHealthReportFromSignals(params: {
  initializing?: boolean;
  configLoaded: boolean;
  missingKeys: string[];
  projectId: string;
  databaseId: string;
  authDomain: string;
  authInitialized: boolean;
  authInitError?: string | null;
  firestoreReachable: boolean;
  firestoreProbeError?: unknown;
  userAuthenticated: boolean;
  userEmailVerified?: boolean;
  userAccountActive?: boolean;
  workspaceError?: string | null;
}): FirebaseHealthReport {
  const checkedAt = new Date().toISOString();
  const userAuthorized = Boolean(
    params.userAuthenticated &&
      params.userEmailVerified &&
      params.userAccountActive &&
      !params.workspaceError
  );

  const checks: FirebaseHealthChecks = {
    configLoaded: params.configLoaded,
    authInitialized: params.authInitialized,
    firestoreReachable: params.firestoreReachable,
    userAuthenticated: params.userAuthenticated,
    userAuthorized,
  };

  if (params.initializing) {
    return {
      state: 'initializing',
      label: 'Initializing',
      detail: 'Checking Firebase configuration, authentication session, and Firestore connectivity...',
      checks,
      projectId: params.projectId,
      databaseId: params.databaseId,
      authDomain: params.authDomain,
      missingKeys: params.missingKeys,
      checkedAt,
    };
  }

  if (!params.configLoaded) {
    return {
      state: 'config_missing',
      label: 'Configuration missing',
      detail: `Missing required Firebase configuration fields: ${params.missingKeys.join(', ')}. Configure firebase-applet-config.json or VITE_FIREBASE_* environment variables.`,
      checks,
      projectId: params.projectId,
      databaseId: params.databaseId,
      authDomain: params.authDomain,
      missingKeys: params.missingKeys,
      checkedAt,
    };
  }

  if (!params.authInitialized) {
    return {
      state: 'auth_unavailable',
      label: 'Authentication unavailable',
      detail: params.authInitError || 'Firebase Authentication failed to initialize.',
      checks,
      projectId: params.projectId,
      databaseId: params.databaseId,
      authDomain: params.authDomain,
      missingKeys: params.missingKeys,
      checkedAt,
    };
  }

  if (!params.firestoreReachable) {
    if (params.firestoreProbeError) {
      const classified = classifyFirebaseError(params.firestoreProbeError);
      if (classified.category === 'permission_denied') {
        return {
          state: 'permission_denied',
          label: 'Permission denied',
          detail:
            'Firestore security rules denied the health-check read (test/connection). Deploy the updated firestore.rules to your Firebase project.',
          checks,
          projectId: params.projectId,
          databaseId: params.databaseId,
          authDomain: params.authDomain,
          missingKeys: params.missingKeys,
          checkedAt,
        };
      }
      if (classified.category === 'network_unavailable') {
        return {
          state: 'network_unavailable',
          label: 'Network unavailable',
          detail:
            'Cannot reach Firestore over the network (client appears offline). Check internet connectivity or firewall settings.',
          checks,
          projectId: params.projectId,
          databaseId: params.databaseId,
          authDomain: params.authDomain,
          missingKeys: params.missingKeys,
          checkedAt,
        };
      }
    }
    return {
      state: 'firestore_unavailable',
      label: 'Firestore unavailable',
      detail:
        'Firestore service could not be reached for the configured database ID. Verify the database exists and is provisioned.',
      checks,
      projectId: params.projectId,
      databaseId: params.databaseId,
      authDomain: params.authDomain,
      missingKeys: params.missingKeys,
      checkedAt,
    };
  }

  if (params.workspaceError) {
    const classified = classifyFirebaseError(new Error(params.workspaceError));
    if (classified.category === 'permission_denied') {
      return {
        state: 'permission_denied',
        label: 'Permission denied',
        detail: params.workspaceError,
        checks,
        projectId: params.projectId,
        databaseId: params.databaseId,
        authDomain: params.authDomain,
        missingKeys: params.missingKeys,
        checkedAt,
      };
    }
    if (classified.category === 'network_unavailable') {
      return {
        state: 'network_unavailable',
        label: 'Network unavailable',
        detail: params.workspaceError,
        checks,
        projectId: params.projectId,
        databaseId: params.databaseId,
        authDomain: params.authDomain,
        missingKeys: params.missingKeys,
        checkedAt,
      };
    }
  }

  return {
    state: 'connected',
    label: 'Connected',
    detail: params.userAuthenticated
      ? userAuthorized
        ? 'Firebase configuration, Authentication, Firestore database, and user authorization are all active.'
        : 'Firestore is reachable and user is signed in; complete profile onboarding or verify account permissions.'
      : 'Firebase Authentication and Firestore database are reachable. Sign in to access personal records.',
    checks,
    projectId: params.projectId,
    databaseId: params.databaseId,
    authDomain: params.authDomain,
    missingKeys: params.missingKeys,
    checkedAt,
  };
}

export async function runFirebaseHealthCheck(options?: {
  user?: User | null;
  userAccountActive?: boolean;
  workspaceError?: string | null;
  forceRefresh?: boolean;
}): Promise<FirebaseHealthReport> {
  const validation = getFirebaseConfigValidation();
  const { authInitError, firestoreInitError } = getFirebaseInitErrors();
  const activeUser = options?.user !== undefined ? options.user : auth?.currentUser ?? null;

  if (!validation.valid) {
    return buildHealthReportFromSignals({
      configLoaded: false,
      missingKeys: validation.missingKeys,
      projectId: validation.projectId,
      databaseId: validation.firestoreDatabaseId,
      authDomain: validation.authDomain,
      authInitialized: false,
      firestoreReachable: false,
      userAuthenticated: Boolean(activeUser),
    });
  }

  const authInitialized = Boolean(auth) && !authInitError;
  if (authInitialized && typeof auth.authStateReady === 'function') {
    await auth.authStateReady().catch(() => {});
  }

  let firestoreReachable = false;
  let firestoreProbeError: unknown = firestoreInitError ? new Error(firestoreInitError) : null;

  if (db && !firestoreInitError) {
    const probe = await probeFirestoreConnection(Boolean(options?.forceRefresh));
    firestoreReachable = probe.ok;
    firestoreProbeError = probe.error;
  }

  return buildHealthReportFromSignals({
    configLoaded: true,
    missingKeys: [],
    projectId: validation.projectId,
    databaseId: validation.firestoreDatabaseId,
    authDomain: validation.authDomain,
    authInitialized,
    authInitError,
    firestoreReachable,
    firestoreProbeError,
    userAuthenticated: Boolean(activeUser),
    userEmailVerified: Boolean(activeUser?.emailVerified),
    userAccountActive: Boolean(options?.userAccountActive),
    workspaceError: options?.workspaceError,
  });
}
