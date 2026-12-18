import { describe, expect, it } from 'vitest';
import {
  buildHealthReportFromSignals,
  classifyFirebaseError,
} from './firebaseHealth';
import { formatUserFacingFirebaseError } from './firestoreError';

describe('Firebase Health Diagnostics & Error Classification', () => {
  const baseParams = {
    configLoaded: true,
    missingKeys: [],
    projectId: 'gen-lang-client-0799591647',
    databaseId: 'ai-studio-f2b8019b-df47-4667-ac5e-69376d0925c6',
    authDomain: 'gen-lang-client-0799591647.firebaseapp.com',
    authInitialized: true,
    firestoreReachable: true,
    userAuthenticated: true,
    userEmailVerified: true,
    userAccountActive: true,
    workspaceError: null,
  };

  it('reports all 7 connection states accurately from real runtime signals', () => {
    const init = buildHealthReportFromSignals({ ...baseParams, initializing: true });
    expect(init.state).toBe('initializing');
    expect(init.label).toBe('Initializing');

    const missing = buildHealthReportFromSignals({
      ...baseParams,
      configLoaded: false,
      missingKeys: ['projectId (VITE_FIREBASE_PROJECT_ID)'],
    });
    expect(missing.state).toBe('config_missing');
    expect(missing.checks.configLoaded).toBe(false);

    const authDown = buildHealthReportFromSignals({
      ...baseParams,
      authInitialized: false,
      authInitError: 'Auth SDK failed',
    });
    expect(authDown.state).toBe('auth_unavailable');
    expect(authDown.checks.authInitialized).toBe(false);

    const permDenied = buildHealthReportFromSignals({
      ...baseParams,
      firestoreReachable: false,
      firestoreProbeError: { code: 'permission-denied', message: 'Missing or insufficient permissions.' },
    });
    expect(permDenied.state).toBe('permission_denied');
    expect(permDenied.checks.firestoreReachable).toBe(false);

    const offline = buildHealthReportFromSignals({
      ...baseParams,
      firestoreReachable: false,
      firestoreProbeError: new Error('Failed to get document because the client is offline.'),
    });
    expect(offline.state).toBe('network_unavailable');

    const fsDown = buildHealthReportFromSignals({
      ...baseParams,
      firestoreReachable: false,
      firestoreProbeError: new Error('DATABASE_NOT_FOUND'),
    });
    expect(fsDown.state).toBe('firestore_unavailable');

    const ok = buildHealthReportFromSignals(baseParams);
    expect(ok.state).toBe('connected');
    expect(ok.checks).toEqual({
      configLoaded: true,
      authInitialized: true,
      firestoreReachable: true,
      userAuthenticated: true,
      userAuthorized: true,
    });
  });

  it('marks userAuthorized false when signed in but unverified or inactive', () => {
    const unverified = buildHealthReportFromSignals({
      ...baseParams,
      userEmailVerified: false,
    });
    expect(unverified.checks.userAuthenticated).toBe(true);
    expect(unverified.checks.userAuthorized).toBe(false);

    const inactive = buildHealthReportFromSignals({
      ...baseParams,
      userAccountActive: false,
    });
    expect(inactive.checks.userAuthorized).toBe(false);
  });

  it('classifies permission, network, auth, and generic Firestore errors', () => {
    expect(classifyFirebaseError({ code: 'permission-denied' }).category).toBe('permission_denied');
    expect(classifyFirebaseError(new Error('auth/network-request-failed')).category).toBe('network_unavailable');
    expect(classifyFirebaseError(new Error('auth/unauthorized-domain')).category).toBe('auth_unavailable');
    expect(classifyFirebaseError(new Error('internal error')).category).toBe('firestore_unavailable');
  });

  it('formats Auth, Firestore, and JSON-wrapped errors cleanly without leaking raw JSON', () => {
    const wrappedJsonError = new Error(
      JSON.stringify({
        error: '7 PERMISSION_DENIED: Missing or insufficient permissions.',
        operationType: 'get',
        path: 'assessment_results/u1_latest',
      })
    );
    const formatted = formatUserFacingFirebaseError(wrappedJsonError, 'en');
    expect(formatted).toContain('Database permission denied (assessment_results/u1_latest)');
    expect(formatted).not.toContain('"operationType"');

    expect(formatUserFacingFirebaseError({ code: 'auth/invalid-credential' }, 'en')).toContain(
      'Incorrect email or password'
    );
    expect(formatUserFacingFirebaseError({ code: 'auth/unauthorized-domain' }, 'en')).toContain(
      'Authorized domains'
    );
    expect(formatUserFacingFirebaseError(new Error('email-not-verified'), 'te')).toContain(
      'ఇమెయిల్'
    );
    expect(formatUserFacingFirebaseError(new Error('Quota exceeded'), 'en')).toContain(
      'Daily database quota exceeded'
    );
  });
});
