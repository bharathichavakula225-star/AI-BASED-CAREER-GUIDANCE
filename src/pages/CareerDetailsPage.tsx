import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Loader2,
  Route,
  Sparkles,
} from 'lucide-react';
import type {
  AssessmentResultData,
  CareerRecord,
  Language,
  RecommendationItem,
  StudentProfileData,
} from '@/src/types/career';
import type { UnifiedAIResponse } from '@/src/lib/aiSafety';
import { buildSafeStudentContext, explainCareerWithAI } from '@/src/services/aiService';
import { UnifiedAIResponseCard } from '@/src/components/UnifiedAIResponseCard';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface CareerDetailsPageProps {
  lang: Language;
  career: CareerRecord | null;
  profile?: StudentProfileData | null;
  latestResult?: AssessmentResultData | null;
  recommendations?: RecommendationItem[];
  isAuthenticated?: boolean;
  isSaved: boolean;
  onToggleSave: (careerId: string) => void;
  onOpenRoadmap: (careerId: string) => void;
  onAskMentor: (prompt: string) => void;
  onBack: () => void;
}

export function CareerDetailsPage({
  lang,
  career,
  profile = null,
  latestResult = null,
  recommendations = [],
  isAuthenticated = false,
  isSaved,
  onToggleSave,
  onOpenRoadmap,
  onAskMentor,
  onBack,
}: CareerDetailsPageProps) {
  const { showToast } = useToast();
  const [aiResponse, setAiResponse] = useState<UnifiedAIResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setAiResponse(null);
    setAiError(null);
  }, [career?.id]);

  if (!career) {
    return (
      <div className="max-w-3xl mx-auto py-12">
        <div className="saas-card p-8 text-center space-y-4">
          <p className="text-[#64748B]">
            {lang === 'te' ? 'కెరీర్ వివరాలు కనుగొనబడలేదు.' : 'Career record not found.'}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="btn-primary"
          >
            {t(lang, 'back')}
          </button>
        </div>
      </div>
    );
  }

  const handleBookmark = () => {
    onToggleSave(career.id);
    showToast(
      isSaved
        ? lang === 'te'
          ? 'సేవ్ చేసిన జాబితా నుండి తీసివేయబడింది.'
          : 'Removed from saved careers.'
        : lang === 'te'
          ? 'కెరీర్ సేవ్ చేయబడింది!'
          : 'Career saved to your profile.',
      'success'
    );
  };

  const handleGenerateExplanation = async () => {
    if (!isAuthenticated) {
      showToast(
        lang === 'te' ? 'AI వివరణ కోసం సైన్ ఇన్ చేయండి.' : 'Please sign in to generate an AI career explanation.',
        'info'
      );
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const safeCtx = buildSafeStudentContext({ profile, latestResult, recommendations });
      const res = await explainCareerWithAI({
        careerId: career.id,
        careerTitle: career.titleEn,
        language: lang,
        useStudentContext: Boolean(safeCtx),
        studentContext: safeCtx,
      });
      setAiResponse(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : t(lang, 'errorGeneric'));
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#1E293B]"
      >
        <ArrowLeft className="w-4 h-4" />
        {t(lang, 'back')}
      </button>

      {/* Main Header Card */}
      <div className="saas-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#64748B]">
              {lang === 'te' ? career.categoryTe : career.category} ·{' '}
              {career.verificationStatus === 'requires_institution_verification'
                ? lang === 'te'
                  ? 'సంస్థాగత ధృవీకరణ అవసరం'
                  : 'Requires institutional verification'
                : lang === 'te'
                  ? 'సాధారణ మార్గదర్శక సమాచారం'
                  : 'Verified general guidance'}{' '}
              · {lang === 'te' ? 'చివరిగా తనిఖీ చేసిన తేదీ' : 'Last verified'}:{' '}
              <span className="font-mono-num">{career.lastVerifiedDate}</span>
            </p>
            <h1 className="page-title mt-1">
              {lang === 'te' ? career.titleTe : career.titleEn}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed max-w-3xl">
              {lang === 'te' ? career.summaryTe : career.summaryEn}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={handleBookmark}
              className={`btn-press inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-[8px] border transition-colors ${
                isSaved
                  ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]'
                  : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:bg-[#F5F7FB]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {isSaved ? t(lang, 'saved') : t(lang, 'saveCareer')}
            </button>
            <button
              type="button"
              onClick={() => onOpenRoadmap(career.id)}
              className="btn-primary text-xs px-4 py-2.5"
            >
              <Route className="w-4 h-4" />
              {t(lang, 'buildRoadmap')}
            </button>
            <button
              type="button"
              onClick={() => void handleGenerateExplanation()}
              disabled={aiLoading}
              className="btn-secondary text-xs px-4 py-2.5 text-[#2563EB] border border-blue-200"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {lang === 'te' ? 'AI లోతైన వివరణ' : 'AI Career Explanation'}
            </button>
            <button
              type="button"
              onClick={() =>
                onAskMentor(
                  lang === 'te'
                    ? `${career.titleTe} కోసం 9వ/10వ తరగతిలో నేను ఏ నైపుణ్యాలు నేర్చుకోవచ్చు?`
                    : `What practical skills and Class 10 options should I explore for ${career.titleEn}?`
                )
              }
              className="btn-outline text-xs px-4 py-2.5 bg-[#F5F7FB]"
            >
              {t(lang, 'askMentorAbout')}
            </button>
          </div>
        </div>
      </div>

      {aiError && (
        <div className="app-alert app-alert-danger flex items-center justify-between gap-3 text-xs">
          <span>{aiError}</span>
          <button
            type="button"
            onClick={() => void handleGenerateExplanation()}
            className="font-semibold underline shrink-0"
          >
            {lang === 'te' ? 'మళ్ళీ ప్రయత్నించండి' : 'Retry'}
          </button>
        </div>
      )}

      {aiResponse && (
        <UnifiedAIResponseCard
          lang={lang}
          response={aiResponse}
          title={
            lang === 'te'
              ? `${career.titleTe} — AI అన్వేషణ వివరణ`
              : `${career.titleEn} — AI Exploration Breakdown`
          }
        />
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="saas-card p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1E293B]">
            {lang === 'te' ? 'రోజువారీ బాధ్యతలు' : 'Day-to-Day Responsibilities'}
          </h2>
          <ul className="list-disc pl-5 text-sm text-[#64748B] space-y-2">
            {(lang === 'te' ? career.responsibilitiesTe : career.responsibilitiesEn).map((r, idx) => (
              <li key={idx}>{r}</li>
            ))}
          </ul>
        </div>

        <div className="saas-card p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1E293B]">
            {lang === 'te' ? 'అవసరమైన నైపుణ్యాలు' : 'Required & Emerging Skills'}
          </h2>
          <div className="divide-y divide-slate-100">
            {career.skills.map((sk, idx) => (
              <div key={sk.id || idx} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <span className="text-[#1E293B] font-medium">
                  {lang === 'te' ? sk.skillNameTe : sk.skillNameEn}
                </span>
                <span className="text-xs text-[#64748B] capitalize">{sk.skillType}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="saas-card p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1E293B]">
            {lang === 'te'
              ? 'సహాయపడే పాఠశాల విషయాలు & 10వ తరగతి తర్వాత మార్గాలు'
              : 'Helpful Subjects & Post-Class 10 Pathways'}
          </h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-[#64748B] font-medium">
                {lang === 'te' ? 'సహాయపడే విషయాలు' : 'School Subjects That May Help'}
              </p>
              <p className="text-[#1E293B] mt-1 font-medium">{career.helpfulSubjects.join(' · ')}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] font-medium">
                {lang === 'te' ? '10వ తరగతి తర్వాత స్ట్రీమ్స్' : 'Pathways After Class 10'}
              </p>
              <p className="text-[#1E293B] mt-1 font-medium">{career.afterClass10Paths.join(' · ')}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] font-medium">
                {lang === 'te' ? 'సుమారు విద్య కాలవ్యవధి' : 'Approximate Education Duration (General)'}
              </p>
              <p className="text-[#1E293B] mt-1">
                {lang === 'te' ? career.approxDurationTe : career.approxDurationEn}
              </p>
            </div>
          </div>
        </div>

        <div className="saas-card p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1E293B]">
            {lang === 'te'
              ? 'సంబంధిత కోర్సులు & ఒకేషనల్ ప్రత్యామ్నాయాలు'
              : 'Relevant Courses & Vocational Alternatives'}
          </h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-[#64748B] font-medium">
                {lang === 'te' ? 'డిగ్రీ / డిప్లొమా కోర్సులు' : 'Relevant Courses'}
              </p>
              <ul className="list-disc pl-5 text-[#64748B] mt-1 space-y-1">
                {(lang === 'te' ? career.relevantCoursesTe : career.relevantCoursesEn).map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs text-[#64748B] font-medium">
                {lang === 'te' ? 'ఒకేషనల్ / ప్రత్యామ్నాయ మార్గాలు' : 'Vocational & Skill Alternatives'}
              </p>
              <ul className="list-disc pl-5 text-[#64748B] mt-1 space-y-1">
                {(lang === 'te' ? career.vocationalAlternativesTe : career.vocationalAlternativesEn).map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Eligibility & Verification Notice */}
      <div className="saas-card p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <h2 className="font-semibold text-[#1E293B]">
              {lang === 'te' ? 'అర్హత నియమాలు & ధృవీకరణ గమనిక' : 'Eligibility Notes & Verification Notice'}
            </h2>
            <p className="text-[#64748B] leading-relaxed">
              {lang === 'te' ? career.eligibilityNotesTe : career.eligibilityNotesEn}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0]">
          <p className="text-xs font-semibold text-[#1E293B] mb-2">
            {lang === 'te' ? 'అధికారిక అభ్యాస వనరులు' : 'Further Official Learning Resources'}
          </p>
          <div className="flex flex-wrap gap-4">
            {career.resources.map((res, idx) => (
              <a
                key={idx}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"
              >
                {res.label}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
