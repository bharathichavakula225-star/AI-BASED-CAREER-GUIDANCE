import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  type Auth,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import rawAppletConfig from '@/firebase-applet-config.json';

export interface FirebaseResolvedConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  firestoreDatabaseId: string;
  measurementId?: string;
}

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string | undefined>);

export const firebaseConfig: FirebaseResolvedConfig = {
  apiKey: (env.VITE_FIREBASE_API_KEY || rawAppletConfig.apiKey || '').trim(),
  authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN || rawAppletConfig.authDomain || '').trim(),
  projectId: (env.VITE_FIREBASE_PROJECT_ID || rawAppletConfig.projectId || '').trim(),
  storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET || rawAppletConfig.storageBucket || '').trim(),
  messagingSenderId: (env.VITE_FIREBASE_MESSAGING_SENDER_ID || rawAppletConfig.messagingSenderId || '').trim(),
  appId: (env.VITE_FIREBASE_APP_ID || rawAppletConfig.appId || '').trim(),
  firestoreDatabaseId: (env.VITE_FIREBASE_DATABASE_ID || rawAppletConfig.firestoreDatabaseId || '').trim(),
  measurementId: (rawAppletConfig.measurementId || '').trim() || undefined,
};

export interface FirebaseConfigValidation {
  valid: boolean;
  missingKeys: string[];
  projectId: string;
  authDomain: string;
  firestoreDatabaseId: string;
}

export function getFirebaseConfigValidation(): FirebaseConfigValidation {
  const missingKeys: string[] = [];
  if (!firebaseConfig.apiKey) missingKeys.push('apiKey (VITE_FIREBASE_API_KEY)');
  if (!firebaseConfig.authDomain) missingKeys.push('authDomain (VITE_FIREBASE_AUTH_DOMAIN)');
  if (!firebaseConfig.projectId || firebaseConfig.projectId === 'remixed-project-id') {
    missingKeys.push('projectId (VITE_FIREBASE_PROJECT_ID)');
  }
  if (!firebaseConfig.appId) missingKeys.push('appId (VITE_FIREBASE_APP_ID)');
  if (!firebaseConfig.firestoreDatabaseId) missingKeys.push('firestoreDatabaseId (VITE_FIREBASE_DATABASE_ID)');

  return {
    valid: missingKeys.length === 0,
    missingKeys,
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
  };
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let authInitError: string | null = null;
let firestoreInitError: string | null = null;

const configValidation = getFirebaseConfigValidation();

if (configValidation.valid) {
  try {
    appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    authInitError = msg;
    firestoreInitError = msg;
  }
}

let persistencePromise: Promise<void> = Promise.resolve();

if (appInstance) {
  try {
    authInstance = getAuth(appInstance);
    persistencePromise = setPersistence(authInstance, browserLocalPersistence).catch(() => {
      // Browser privacy mode may fall back to default session persistence
    });
  } catch (err) {
    authInitError = err instanceof Error ? err.message : String(err);
  }

  try {
    if (typeof window !== 'undefined') {
      try {
        dbInstance = initializeFirestore(
          appInstance,
          {
            experimentalForceLongPolling: true,
            experimentalLongPollingOptions: { timeoutSeconds: 10 },
            ignoreUndefinedProperties: true,
          },
          firebaseConfig.firestoreDatabaseId
        );
      } catch {
        dbInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
      }
    } else {
      dbInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
    }
  } catch (err) {
    firestoreInitError = err instanceof Error ? err.message : String(err);
  }
}

export const app = appInstance as FirebaseApp;
export const auth = authInstance as Auth;
export const db = dbInstance as Firestore;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function ensureAuthPersistence(): Promise<void> {
  await persistencePromise;
  if (authInstance) {
    await setPersistence(authInstance, browserLocalPersistence).catch(() => {});
  }
}

export function getFirebaseInitErrors(): { authInitError: string | null; firestoreInitError: string | null } {
  return { authInitError, firestoreInitError };
}

export interface AuthProjectDiagnostics {
  projectId: string;
  authDomain: string;
  appProjectId: string | null;
  appAuthDomain: string | null;
  oAuthClientIdConfigured: boolean;
  consistent: boolean;
}

export function getAuthProjectDiagnostics(): AuthProjectDiagnostics {
  const appProjectId = authInstance?.app?.options?.projectId ?? appInstance?.options?.projectId ?? null;
  const appAuthDomain = authInstance?.app?.options?.authDomain ?? appInstance?.options?.authDomain ?? null;
  const oAuthClientId = typeof rawAppletConfig.oAuthClientId === 'string' ? rawAppletConfig.oAuthClientId.trim() : '';

  const consistent = Boolean(
    firebaseConfig.projectId &&
      firebaseConfig.authDomain &&
      appProjectId === firebaseConfig.projectId &&
      appAuthDomain === firebaseConfig.authDomain
  );

  return {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    appProjectId,
    appAuthDomain,
    oAuthClientIdConfigured: Boolean(oAuthClientId),
    consistent,
  };
}

let lastConnectionError: string | null = null;
let inFlightProbe: Promise<{ ok: boolean; error: unknown }> | null = null;

export function getLastConnectionError(): string | null {
  return lastConnectionError;
}

export async function probeFirestoreConnection(
  forceFresh = false
): Promise<{ ok: boolean; error: unknown }> {
  if (!dbInstance) {
    const err = new Error(
      firestoreInitError || 'Firestore not initialized due to missing configuration.'
    );
    lastConnectionError = err.message;
    return { ok: false, error: err };
  }

  if (inFlightProbe && !forceFresh) {
    return inFlightProbe;
  }

  const runProbe = (async (): Promise<{ ok: boolean; error: unknown }> => {
    try {
      await getDocFromServer(doc(dbInstance!, 'test', 'connection'));
      lastConnectionError = null;
      return { ok: true, error: null };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      lastConnectionError = msg;
      if (msg.includes('the client is offline')) {
        console.warn('Firestore server check returned offline state:', msg);
      }
      return { ok: false, error };
    }
  })();

  inFlightProbe = runProbe;
  try {
    return await runProbe;
  } finally {
    if (inFlightProbe === runProbe) {
      inFlightProbe = null;
    }
  }
}

export async function testConnection(): Promise<boolean> {
  const res = await probeFirestoreConnection(false);
  return res.ok;
}

if (typeof window !== 'undefined') {
  void testConnection();
}

