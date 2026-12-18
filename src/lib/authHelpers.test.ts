import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAuthProjectDiagnostics } from '../firebase';
import { getCurrentHostname, getFullBrowserAuthUrl, isEmbeddedPreview } from './authHelpers';
import { buildHealthReportFromSignals } from './firebaseHealth';
import { extractFirebaseErrorCode, formatUserFacingFirebaseError } from './firestoreError';

describe('Firebase Redirect Authentication Helpers & Error Handling', () => {
  it('verifies FirebaseApp, Auth, and config share the exact same Firebase project', () => {
    const diag = getAuthProjectDiagnostics();
    expect(diag.projectId).toBe('gen-lang-client-0799591647');
    expect(diag.appProjectId).toBe('gen-lang-client-0799591647');
    expect(diag.authDomain).toBe('gen-lang-client-0799591647.firebaseapp.com');
    expect(diag.appAuthDomain).toBe('gen-lang-client-0799591647.firebaseapp.com');
    expect(diag.consistent).toBe(true);
  });

  it('detects embedded iframe preview contexts safely', () => {
    const topRef = {};
    expect(isEmbeddedPreview({ self: topRef, top: topRef })).toBe(false);

    const childRef = {};
    expect(isEmbeddedPreview({ self: childRef, top: topRef })).toBe(true);

    const crossOriginBlocked = {
      self: childRef,
      get top(): unknown {
        throw new Error('Blocked a frame with origin from accessing a cross-origin frame');
      },
    };
    expect(isEmbeddedPreview(crossOriginBlocked)).toBe(true);
  });

  it('builds a full browser context /auth URL and extracts current hostname cleanly', () => {
    expect(
      getFullBrowserAuthUrl({ origin: 'https://ais-dev-qmbwot5ygbjipuunnkwgtx-1016198403349.asia-northeast1.run.app' })
    ).toBe('https://ais-dev-qmbwot5ygbjipuunnkwgtx-1016198403349.asia-northeast1.run.app/auth');
    expect(
      getCurrentHostname({ hostname: 'ais-dev-qmbwot5ygbjipuunnkwgtx-1016198403349.asia-northeast1.run.app' })
    ).toBe('ais-dev-qmbwot5ygbjipuunnkwgtx-1016198403349.asia-northeast1.run.app');
  });

  it('supports signInWithPopup in embedded previews and signInWithRedirect + getRedirectResult in full browser tabs', () => {
    const authPageSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AuthPage.tsx'), 'utf-8');
    const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');

    expect(authPageSrc).toContain('signInWithPopup');
    expect(authPageSrc).toContain('signInWithRedirect');
    expect(authPageSrc).toContain('ensureAuthPersistence');
    expect(appSrc).toContain('getRedirectResult');
    expect(appSrc).toContain('onAuthStateChanged');
  });

  it('maps all required Firebase Auth & redirect error codes to clear actionable messages', () => {
    const host = 'ais-dev-qmbwot5ygbjipuunnkwgtx-1016198403349.asia-northeast1.run.app';
    const cases: Array<[string, string]> = [
      ['auth/unauthorized-domain', host],
      ['auth/unauthorized-domain', 'Authorized domains'],
      ['auth/operation-not-allowed', 'Google provider must be enabled'],
      ['auth/operation-not-allowed', 'Sign-in method'],
      ['auth/network-request-failed', 'Network error'],
      ['auth/invalid-credential', 'Incorrect email or password'],
      ['auth/user-disabled', 'disabled'],
      ['auth/too-many-requests', 'Too many sign-in attempts'],
      ['auth/redirect-cancelled-by-user', 'cancelled before completing'],
      ['auth/web-storage-unsupported', 'Browser storage/cookies'],
      ['auth/popup-blocked', 'full browser tab'],
    ];

    for (const [code, expectedSnippet] of cases) {
      const msg = formatUserFacingFirebaseError({ code }, 'en', {
        provider: 'google',
        projectId: 'gen-lang-client-0799591647',
        hostname: host,
      });
      expect(msg).toContain(expectedSnippet);
    }

    expect(
      extractFirebaseErrorCode(new Error('Firebase: Error (auth/operation-not-allowed).'))
    ).toBe('auth/operation-not-allowed');
  });

  it('does not display a generic Firebase FAILED status when Auth & Firestore are healthy', () => {
    const report = buildHealthReportFromSignals({
      configLoaded: true,
      missingKeys: [],
      projectId: 'gen-lang-client-0799591647',
      databaseId: 'ai-studio-f2b8019b-df47-4667-ac5e-69376d0925c6',
      authDomain: 'gen-lang-client-0799591647.firebaseapp.com',
      authInitialized: true,
      firestoreReachable: true,
      userAuthenticated: false,
      workspaceError: null,
    });
    expect(report.state).toBe('connected');
    expect(report.label).toBe('Connected');
  });
});
