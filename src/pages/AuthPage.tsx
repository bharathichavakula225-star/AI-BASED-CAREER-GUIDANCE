import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  ExternalLink,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, ensureAuthPersistence, getAuthProjectDiagnostics, googleProvider } from '@/src/firebase';
import {
  clearGoogleRedirectPending,
  getCurrentHostname,
  getFullBrowserAuthUrl,
  hasGoogleRedirectPending,
  isEmbeddedPreview,
  markGoogleRedirectPending,
} from '@/src/lib/authHelpers';
import { extractFirebaseErrorCode, formatUserFacingFirebaseError } from '@/src/lib/firestoreError';
import type { FirebaseHealthReport } from '@/src/lib/firebaseHealth';
import { FirebaseStatusCard } from '@/src/components/FirebaseStatusCard';
import type { Language } from '@/src/types/career';
import { t } from '@/src/i18n/translations';

interface AuthPageProps {
  lang: Language;
  onSuccessRedirect: () => void;
  firebaseHealth?: FirebaseHealthReport;
  checkingHealth?: boolean;
  onRefreshHealth?: () => void;
  initialError?: string;
  initialErrorCode?: string;
  onClearInitialError?: () => void;
}

type EmailMode = 'signin' | 'register' | 'reset';

export function AuthPage({
  lang,
  onSuccessRedirect,
  firebaseHealth,
  checkingHealth = false,
  onRefreshHealth,
  initialError = '',
  initialErrorCode = '',
  onClearInitialError,
}: AuthPageProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError);
  const [errorCode, setErrorCode] = useState(initialErrorCode);
  const [infoMsg, setInfoMsg] = useState('');
  const [redirectBlockedInFrame, setRedirectBlockedInFrame] = useState(false);

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailMode, setEmailMode] = useState<EmailMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const inEmbeddedPreview = useMemo(() => isEmbeddedPreview(), []);
  const fullBrowserAuthUrl = useMemo(() => getFullBrowserAuthUrl(), []);
  const currentHostname = useMemo(() => getCurrentHostname(), []);
  const projectDiag = useMemo(() => getAuthProjectDiagnostics(), []);

  useEffect(() => {
    if (initialError) {
      setErrorMsg(initialError);
      setErrorCode(initialErrorCode);
    }
  }, [initialError, initialErrorCode]);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        clearGoogleRedirectPending();
        setLoading(false);
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setErrorCode('');
    setInfoMsg('');
    onClearInitialError?.();

    if (!auth) {
      setErrorMsg(
        lang === 'te'
          ? 'Firebase Authentication ఇంకా కాన్ఫిగర్ చేయబడలేదు.'
          : 'Firebase Authentication is not initialized. Verify Firebase configuration.'
      );
      return;
    }

    if (!projectDiag.consistent) {
      setErrorMsg(
        lang === 'te'
          ? `Firebase ప్రాజెక్ట్ ID సరిపోలడం లేదు (${projectDiag.projectId} vs ${projectDiag.appProjectId || 'unset'}).`
          : `Firebase project configuration mismatch (${projectDiag.projectId} vs ${projectDiag.appProjectId || 'unset'}). Verify firebase-applet-config.json.`
      );
      return;
    }

    if (inEmbeddedPreview) {
      setLoading(true);
      try {
        // Call signInWithPopup directly in the click turn so browser popup blockers keep user-gesture activation
        const cred = await signInWithPopup(auth, googleProvider);
        await ensureAuthPersistence();
        if (!cred.user.emailVerified) {
          await signOut(auth).catch(() => {});
          setErrorCode('email-not-verified');
          setErrorMsg(formatUserFacingFirebaseError(new Error('email-not-verified'), lang));
          return;
        }
        onSuccessRedirect();
      } catch (err) {
        const code = extractFirebaseErrorCode(err);
        if (code === 'auth/popup-blocked') {
          setRedirectBlockedInFrame(true);
        }
        setErrorCode(code);
        setErrorMsg(
          formatUserFacingFirebaseError(err, lang, {
            provider: 'google',
            projectId: projectDiag.projectId,
            hostname: currentHostname,
          })
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    if (hasGoogleRedirectPending()) {
      setInfoMsg(
        lang === 'te'
          ? 'Google సైన్-ఇన్ రీడైరెక్ట్ ఇప్పటికే ప్రారంభించబడింది. దయచేసి వేచి ఉండండి.'
          : 'Google sign-in redirect is already in progress. Please wait...'
      );
      return;
    }

    setLoading(true);
    try {
      markGoogleRedirectPending();
      await ensureAuthPersistence();
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      clearGoogleRedirectPending();
      setErrorCode(extractFirebaseErrorCode(err));
      setErrorMsg(
        formatUserFacingFirebaseError(err, lang, {
          provider: 'google',
          projectId: projectDiag.projectId,
          hostname: currentHostname,
        })
      );
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setErrorCode('');
    setInfoMsg('');
    onClearInitialError?.();

    if (!auth) {
      setErrorMsg(
        lang === 'te'
          ? 'Firebase Authentication ఇంకా కాన్ఫిగర్ చేయబడలేదు.'
          : 'Firebase Authentication is not initialized. Verify Firebase configuration.'
      );
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg(lang === 'te' ? 'దయచేసి ఇమెయిల్ నమోదు చేయండి.' : 'Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      await ensureAuthPersistence();
      if (emailMode === 'reset') {
        await sendPasswordResetEmail(auth, cleanEmail);
        setInfoMsg(
          lang === 'te'
            ? `${cleanEmail} కు పాస్‌వర్డ్ రీసెట్ లింక్ పంపబడింది. మీ ఇన్‌బాక్స్ చూడండి.`
            : `Password reset email sent to ${cleanEmail}. Check your inbox and spam folder.`
        );
        return;
      }

      if (password.length < 6) {
        setErrorMsg(
          lang === 'te'
            ? 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి.'
            : 'Password must be at least 6 characters long.'
        );
        return;
      }

      if (emailMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim().slice(0, 100) }).catch(() => {});
        }
        await sendEmailVerification(cred.user).catch(() => {});
        await signOut(auth).catch(() => {});
        setEmailMode('signin');
        setPassword('');
        setInfoMsg(
          lang === 'te'
            ? `ఖాతా సృష్టించబడింది! ${cleanEmail} కు పంపిన ధృవీకరణ లింక్‌పై క్లిక్ చేసిన తర్వాత సైన్ ఇన్ చేయండి.`
            : `Account created! A verification link was sent to ${cleanEmail}. Verify your email before signing in.`
        );
        return;
      }

      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      if (!cred.user.emailVerified) {
        await sendEmailVerification(cred.user).catch(() => {});
        await signOut(auth).catch(() => {});
        setErrorMsg(formatUserFacingFirebaseError(new Error('email-not-verified'), lang));
        return;
      }
      onSuccessRedirect();
    } catch (err) {
      setErrorCode(extractFirebaseErrorCode(err));
      setErrorMsg(
        formatUserFacingFirebaseError(err, lang, {
          provider: 'email',
          projectId: projectDiag.projectId,
          hostname: currentHostname,
        })
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 space-y-6">
      <div className="saas-card p-8 space-y-6">
        <div className="space-y-3">
          <div className="w-11 h-11 rounded-[10px] bg-[#172554] flex items-center justify-center text-white shadow-sm">
            <Compass className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-[#172554]">
            {lang === 'te' ? 'సురక్షిత ఖాతా యాక్సెస్' : 'Secure Account Access'}
          </p>
          <h1 className="page-title">{t(lang, 'loginTitle')}</h1>
          <p className="text-sm text-[#64748B] leading-relaxed">{t(lang, 'loginSubtitle')}</p>
        </div>

        {errorMsg && (
          <div className="app-alert app-alert-danger text-sm space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
            {(errorCode === 'auth/operation-not-allowed' || errorCode === 'auth/unauthorized-domain') && (
              <div className="pl-6 pt-1 text-xs space-y-1 text-[#7F1D1D]">
                <p className="font-semibold">
                  {lang === 'te' ? 'Firebase Console సెట్టింగ్స్:' : 'Required Firebase Console Check:'}
                </p>
                <p className="font-mono-num">
                  Project: {projectDiag.projectId || 'unset'} · Auth Domain: {projectDiag.authDomain || 'unset'}
                </p>
                {currentHostname && (
                  <p className="font-mono-num break-all">
                    Hostname: {currentHostname}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {infoMsg && (
          <div className="app-alert app-alert-success text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => void handleGoogleSignIn()}
          disabled={loading}
          className="btn-primary w-full py-3.5 gap-3 disabled:opacity-60"
        >
          <Lock className="w-4 h-4" />
          {loading ? t(lang, 'loading') : t(lang, 'loginGoogleBtn')}
        </button>

        {inEmbeddedPreview && (
          <div
            className={`app-subpanel p-3.5 space-y-2.5 border ${
              redirectBlockedInFrame ? 'border-amber-200 bg-amber-50/70' : 'border-[#E2E8F0] bg-[#F8FAFC]'
            }`}
          >
            <p className="text-xs text-[#475569] leading-relaxed">
              {redirectBlockedInFrame
                ? lang === 'te'
                  ? 'ఈ బ్రౌజర్ పాప్-అప్‌ను నిరోధించింది. పాప్-అప్‌లను అనుమతించండి లేదా పూర్తి బ్రౌజర్ ట్యాబ్‌లో Google తో సైన్ ఇన్ చేయండి:'
                  : 'Your browser blocked the sign-in pop-up in this preview frame. Allow pop-ups for this site or open in a full browser tab to sign in with Google:'
                : lang === 'te'
                  ? 'పాప్-అప్ నిరోధించబడితే, పూర్తి బ్రౌజర్ ట్యాబ్‌లో Google సైన్-ఇన్ తెరవండి:'
                  : 'Running inside an embedded preview frame. If your browser blocks pop-ups, open in a full browser tab:'}
            </p>
            <a
              href={fullBrowserAuthUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline w-full py-2 text-xs font-semibold bg-white inline-flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>
                {lang === 'te' ? 'పూర్తి బ్రౌజర్ ట్యాబ్‌లో తెరవండి' : 'Open in Full Browser Tab'}
              </span>
            </a>
          </div>
        )}

        <div className="relative flex items-center justify-center">
          <span className="border-t border-[#E2E8F0] w-full" />
          <button
            type="button"
            onClick={() => {
              setShowEmailForm((v) => !v);
              setErrorMsg('');
              setInfoMsg('');
            }}
            className="bg-white px-3 text-xs font-medium text-[#64748B] hover:text-[#172554] whitespace-nowrap shrink-0"
          >
            {showEmailForm
              ? lang === 'te'
                ? 'ఇమెయిల్ ఫారమ్ దాచండి'
                : 'Hide Email & Password Sign-In'
              : lang === 'te'
                ? 'లేదా ఇమెయిల్ & పాస్‌వర్డ్ ఉపయోగించండి'
                : 'Or use Email & Password (if enabled)'}
          </button>
          <span className="border-t border-[#E2E8F0] w-full" />
        </div>

        {showEmailForm && (
          <form onSubmit={(e) => void handleEmailSubmit(e)} className="app-subpanel p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'signin', label: lang === 'te' ? 'సైన్ ఇన్' : 'Sign In' },
                  { id: 'register', label: lang === 'te' ? 'కొత్త ఖాతా' : 'Register' },
                  { id: 'reset', label: lang === 'te' ? 'పాస్‌వర్డ్ రీసెట్' : 'Reset Password' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setEmailMode(tab.id);
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold border transition-colors ${
                    emailMode === tab.id
                      ? 'bg-[#172554] text-white border-[#172554]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#1E293B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {emailMode === 'register' && (
              <div className="space-y-1">
                <label htmlFor="auth-name" className="block text-xs font-medium text-[#64748B]">
                  {lang === 'te' ? 'పూర్తి పేరు' : 'Full Name'}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={100}
                  placeholder={lang === 'te' ? 'ఉదా. అనన్య రావు' : 'e.g. Ananya Rao'}
                  className="app-input text-sm"
                />
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#64748B]">
                {lang === 'te' ? 'ఇమెయిల్ చిరునామా' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="student@example.com"
                  className="app-input pl-9 text-sm"
                />
              </div>
            </div>

            {emailMode !== 'reset' && (
              <div className="space-y-1">
                <label htmlFor="auth-password" className="block text-xs font-medium text-[#64748B]">
                  {lang === 'te' ? 'పాస్‌వర్డ్' : 'Password'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    className="app-input pl-9 text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-outline w-full py-2.5 text-sm font-semibold bg-white"
            >
              {loading
                ? t(lang, 'loading')
                : emailMode === 'register'
                  ? lang === 'te'
                    ? 'ఇమెయిల్‌తో నమోదు చేయండి'
                    : 'Create Account & Send Verification Email'
                  : emailMode === 'reset'
                    ? lang === 'te'
                      ? 'రీసెట్ లింక్ పంపండి'
                      : 'Send Password Reset Email'
                    : lang === 'te'
                      ? 'ఇమెయిల్‌తో సైన్ ఇన్ చేయండి'
                      : 'Sign In with Email'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#E2E8F0] space-y-3 text-xs text-[#64748B] leading-relaxed">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <p>{t(lang, 'loginRoleNote')}</p>
          </div>
          <p>
            {lang === 'te'
              ? 'విద్యార్థుల గోప్యత: మేము ప్రకటనల కోసం డేటాను ఉపయోగించము మరియు AI నమూనాలకు వ్యక్తిగత వివరాలను అందించము.'
              : 'Child-First Privacy: We collect only minimal educational fields, run zero targeted advertising, and never train AI models on student data.'}
          </p>
        </div>
      </div>

      {firebaseHealth && (
        <FirebaseStatusCard
          compact
          report={firebaseHealth}
          checking={checkingHealth}
          onRefresh={onRefreshHealth}
        />
      )}
    </div>
  );
}
