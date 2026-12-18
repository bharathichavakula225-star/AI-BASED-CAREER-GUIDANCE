import React, { useState } from 'react';
import { Download, ShieldCheck, Trash2 } from 'lucide-react';
import type {
  AssessmentResultData,
  Language,
  RoadmapRecord,
  SavedCareerData,
  StudentProfileData,
  UserAccountData,
} from '@/src/types/career';
import { deleteStudentPersonalData } from '@/src/services/dataService';
import { formatUserFacingFirebaseError } from '@/src/lib/firestoreError';
import type { FirebaseHealthReport } from '@/src/lib/firebaseHealth';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { FirebaseStatusCard } from '@/src/components/FirebaseStatusCard';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface PrivacySettingsPageProps {
  lang: Language;
  isAuthenticated: boolean;
  userAccount: UserAccountData | null;
  profile: StudentProfileData | null;
  latestResult: AssessmentResultData | null;
  savedCareers: SavedCareerData[];
  roadmaps: RoadmapRecord[];
  onAfterDelete: () => void;
  firebaseHealth?: FirebaseHealthReport;
  checkingHealth?: boolean;
  onRefreshHealth?: () => void;
}

export function PrivacySettingsPage({
  lang,
  isAuthenticated,
  userAccount,
  profile,
  latestResult,
  savedCareers,
  roadmaps,
  onAfterDelete,
  firebaseHealth,
  checkingHealth = false,
  onRefreshHealth,
}: PrivacySettingsPageProps) {
  const { showToast } = useToast();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleExportJson = () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      notice: 'Personal exploration data export under DPDP data portability principles.',
      userAccount,
      studentProfile: profile,
      latestAssessmentResult: latestResult,
      savedCareers,
      roadmaps,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-career-navigator-export-${profile?.userId || 'user'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      lang === 'te' ? 'మీ డేటా JSON ఫైల్‌గా డౌన్‌లోడ్ చేయబడింది.' : 'Personal exploration data exported as JSON.',
      'success'
    );
  };

  const handleConfirmDelete = async () => {
    if (!userAccount) return;
    setDeleting(true);
    setErrorMsg('');
    try {
      await deleteStudentPersonalData(userAccount.uid);
      setConfirmDeleteOpen(false);
      showToast(
        lang === 'te'
          ? 'మీ వ్యక్తిగత ప్రొఫైల్, సమాధానాలు, నివేదికలు మరియు సేవ్ చేసిన కెరీర్లు తొలగించబడ్డాయి.'
          : 'Your student profile, assessment answers, results, saved careers, and roadmaps have been deleted.',
        'success'
      );
      onAfterDelete();
    } catch (err) {
      const msg = formatUserFacingFirebaseError(err, lang);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const dpdpChecklist = [
    {
      item: 'Verifiable Parental Consent (DPDP Sec. 9)',
      detail: 'Implemented via Guardian Link Code + authenticated Parent/Guardian Google verification with grant/withdraw controls.',
      reviewNote: 'Legal counsel must verify age-gating & KYC strength required by notified DPDP Rules for your school/state.',
    },
    {
      item: 'Data Minimization & Purpose Limitation',
      detail: 'Collects only Class 9/10 educational preferences; avoids caste, religion, income, disability, or biometric tracking.',
      reviewNote: 'Review optional schoolName field policy before school-district rollout.',
    },
    {
      item: 'No Targeted Advertising / Behavioural Profiling / AI Training',
      detail: 'Zero ad SDKs; Gemini Interactions API called with store: false and anonymized non-PII context only when opted in.',
      reviewNote: 'Verify enterprise Google Cloud / Gemini API data processing terms for production deployments.',
    },
    {
      item: 'Access Control, PII Isolation & Erasure Workflow',
      detail: 'Firestore Security Rules isolate /users/{uid}/private/info and block cross-student reads; users can export or erase data.',
      reviewNote: 'Conduct independent security penetration review & retention schedule audit before public launch.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-[#172554] text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>DPDP Act Safeguards & Child Safety</span>
        </div>
        <h1 className="page-title">
          {t(lang, 'privacyTitle')}
        </h1>
        <p className="text-sm text-[#64748B] leading-relaxed">
          {lang === 'te'
            ? 'ఈ వేదిక 9 మరియు 10వ తరగతి మైనర్ విద్యార్థుల కోసం రూపొందించబడింది. గోప్యత, తల్లిదండ్రుల సమ్మతి మరియు డేటా తొలగింపు నియంత్రణలు ఇక్కడ అందుబాటులో ఉన్నాయి.'
            : 'Designed for Indian minors in Classes 9 and 10. Manage transparency notices, personal data exports, and deletion workflows below.'}
        </p>
      </div>

      {errorMsg && (
        <div className="app-alert app-alert-danger text-sm">
          {errorMsg}
        </div>
      )}

      {firebaseHealth && (
        <FirebaseStatusCard
          report={firebaseHealth}
          checking={checkingHealth}
          onRefresh={onRefreshHealth}
        />
      )}

      {/* Transparent Privacy Notice */}
      <div className="saas-card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#1E293B]">
          {lang === 'te' ? 'పారదర్శక గోప్యతా నోటీసు' : 'Transparent Privacy Notice'}
        </h2>
        <ul className="list-disc pl-5 text-sm text-[#64748B] space-y-2 leading-relaxed">
          <li>
            <strong className="text-[#1E293B]">What we collect:</strong> Display name, class (9 or 10), board, state, district, preferred language, interests, favourite subjects, assessment responses, and saved roadmaps.
          </li>
          <li>
            <strong className="text-[#1E293B]">What we never do:</strong> We never run targeted ads, sell student data, use protected attributes (gender, caste, religion, disability, income) in recommendations, or train AI models on student inputs.
          </li>
          <li>
            <strong className="text-[#1E293B]">Access boundaries:</strong> No student can view another student’s profile or results. Parents and counselors only access records explicitly linked to their verified accounts.
          </li>
        </ul>
      </div>

      {/* User Data Controls */}
      {isAuthenticated && userAccount && (
        <div className="saas-card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#1E293B]">
            {lang === 'te' ? 'మీ ఖాతా & డేటా నియంత్రణలు' : 'Your Account & Data Controls'}
          </h2>
          <p className="text-xs text-[#64748B]">
            Signed in as <strong className="text-[#1E293B]">{userAccount.displayName}</strong> · Role:{' '}
            <strong className="capitalize text-[#1E293B]">{userAccount.role}</strong> · Consent Status:{' '}
            <strong className="capitalize text-[#1E293B]">{profile?.consentStatus || 'Not applicable'}</strong>
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleExportJson}
              className="btn-outline px-4 py-2.5"
            >
              <Download className="w-4 h-4 text-[#2563EB]" />
              <span>{lang === 'te' ? 'నా డేటాను డౌన్‌లోడ్ చేయండి (JSON)' : 'Download My Data (JSON)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="btn-press inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#DC2626] bg-red-50 border border-red-200 rounded-[8px] hover:bg-red-100"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t(lang, 'deleteAccountBtn')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Qualified Legal Review Checklist */}
      <div className="saas-card p-6 space-y-4">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[#1E293B]">{t(lang, 'dpdpChecklistTitle')}</h2>
          <p className="app-alert app-alert-warning text-xs">
            Important: Having technical privacy controls does not by itself constitute legal certification. Qualified legal and child-safety officers must review this checklist against current Indian DPDP Act & Rules before institutional deployment.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {dpdpChecklist.map((row) => (
            <div key={row.item} className="py-3.5 space-y-1">
              <p className="text-sm font-semibold text-[#1E293B]">{row.item}</p>
              <p className="text-xs text-[#64748B]">{row.detail}</p>
              <p className="text-xs text-[#64748B]">
                <strong className="text-[#1E293B]">Review Action:</strong> {row.reviewNote}
              </p>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Confirm Permanent Personal Data Deletion"
        description="This will permanently delete your student profile, assessment answers, results, recommendations, saved careers, and roadmaps from Firestore. Anonymized audit logs remain for security integrity."
        confirmLabel="Yes, Delete My Personal Data"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
