import React, { useState } from 'react';
import { AlertCircle, Compass, Lock, ShieldCheck } from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/src/firebase';
import type { Language } from '@/src/types/career';
import { t } from '@/src/i18n/translations';

interface AuthPageProps {
  lang: Language;
  onSuccessRedirect: () => void;
}

export function AuthPage({ lang, onSuccessRedirect }: AuthPageProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onSuccessRedirect();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg(
          lang === 'te'
            ? 'సైన్ ఇన్ విండో మూసివేయబడింది. దయచేసి మళ్లీ ప్రయత్నించండి.'
            : 'Sign-in window was closed before completing. Please try again.'
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-14">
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
          <div className="app-alert app-alert-danger text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="btn-primary w-full py-3.5 gap-3"
        >
          <Lock className="w-4 h-4" />
          {loading ? t(lang, 'loading') : t(lang, 'loginGoogleBtn')}
        </button>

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
    </div>
  );
}
