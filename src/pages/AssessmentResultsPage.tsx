import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calculator,
  Compass,
  Download,
  Printer,
  Route,
  Sparkles,
} from 'lucide-react';
import type {
  AssessmentResultData,
  CounselorFeedbackData,
  Language,
  RecommendationItem,
  SavedCareerData,
  StudentProfileData,
} from '@/src/types/career';
import type { AppRoute } from '@/src/components/Navbar';
import { DimensionCharts } from '@/src/components/DimensionCharts';
import { UnifiedAIResponseCard } from '@/src/components/UnifiedAIResponseCard';
import { SCORING_FORMULA_DOCS } from '@/src/lib/scoringEngine';
import type { UnifiedAIResponse } from '@/src/lib/aiSafety';
import { buildSafeStudentContext, generateAIReportSummary } from '@/src/services/aiService';
import { t } from '@/src/i18n/translations';

interface AssessmentResultsPageProps {
  lang: Language;
  profile: StudentProfileData | null;
  result: AssessmentResultData | null;
  recommendations: RecommendationItem[];
  savedCareers?: SavedCareerData[];
  counselorFeedback: CounselorFeedbackData[];
  onNavigate: (route: AppRoute) => void;
  onSelectCareer: (careerId: string) => void;
  onToggleSave?: (careerId: string) => void;
  onOpenRoadmap?: (careerId: string) => void;
}

export function AssessmentResultsPage({
  lang,
  profile,
  result,
  recommendations,
  savedCareers = [],
  counselorFeedback,
  onNavigate,
  onSelectCareer,
  onToggleSave,
  onOpenRoadmap,
}: AssessmentResultsPageProps) {
  const [aiReport, setAiReport] = useState<UnifiedAIResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showFormula, setShowFormula] = useState(false);

  useEffect(() => {
    setAiReport(null);
    setAiError(null);
  }, [result?.id, result?.overallCoverage]);

  if (!result) {
    return (
      <div className="max-w-3xl mx-auto py-12">
        <div className="saas-card p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#1E293B]">
            {lang === 'te' ? 'ఇంకా అసెస్‌మెంట్ నివేదిక లేదు' : 'No Assessment Report Yet'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {lang === 'te'
              ? 'మీ 9-అంశాల అన్వేషణ ప్రొఫైల్ మరియు కెరీర్ సూచనలను చూడటానికి అసెస్‌మెంట్ పూర్తి చేయండి.'
              : 'Complete the Class 9 or 10 exploratory assessment to view your 9-dimension profile and explainable career matches.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('assessment-intro')}
            className="btn-primary px-5 py-2.5"
          >
            {t(lang, 'startAssessment')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const topThree = recommendations.slice(0, 3);
  const alternativeMatches = recommendations.slice(3, 6);
  const savedIds = new Set(savedCareers.map((s) => s.careerId));
  const formulaDoc = SCORING_FORMULA_DOCS[lang];

  const handleGenerateAISummary = async () => {
    const safeCtx = buildSafeStudentContext({ profile, latestResult: result, recommendations });
    if (!safeCtx) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await generateAIReportSummary({
        language: lang,
        overallCoverage: result.overallCoverage,
        confidenceLevel: result.confidenceLevel,
        studentContext: safeCtx,
      });
      setAiReport(res);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : lang === 'te'
            ? 'AI నివేదిక సారాంశాన్ని రూపొందించలేకపోయాము.'
            : 'Unable to generate AI exploration summary right now.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleExportReport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      disclaimer:
        'Exploratory career report only. Match alignment indicates preference & dimension overlap, never a probability of success.',
      studentClass: result.classLevel,
      board: profile?.board,
      state: profile?.state,
      overallCoverage: result.overallCoverage,
      confidenceLevel: result.confidenceLevel,
      dimensionScores: result.dimensionScores,
      topExploratoryMatches: topThree.map((r) => ({
        title: r.career?.titleEn || r.careerId,
        matchAlignmentScore: r.matchScore,
        factors: r.contributingFactors,
        limitations: r.limitations,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `career-exploration-report-class-${result.classLevel}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Print / Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#64748B]">
            {profile?.displayName} · {lang === 'te' ? `తరగతి ${result.classLevel}` : `Class ${result.classLevel}`} · {profile?.board || 'India'}
          </p>
          <h1 className="page-title mt-1">
            {t(lang, 'resultsTitle')}
          </h1>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleGenerateAISummary()}
            disabled={aiLoading}
            className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-[8px] hover:bg-[#172554] disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {aiLoading
              ? lang === 'te'
                ? 'రూపొందిస్తోంది...'
                : 'Generating...'
              : lang === 'te'
                ? 'AI నివేదిక సారాంశం'
                : 'Generate AI Summary'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-outline text-xs px-3.5 py-2"
          >
            <Printer className="w-4 h-4" />
            {t(lang, 'printReport')}
          </button>
          <button
            type="button"
            onClick={handleExportReport}
            className="btn-outline text-xs px-3.5 py-2"
          >
            <Download className="w-4 h-4" />
            {lang === 'te' ? 'ఎగుమతి (JSON)' : 'Export JSON'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('recommendations')}
            className="btn-primary text-xs px-4 py-2"
          >
            <Compass className="w-4 h-4" />
            {lang === 'te' ? 'కెరీర్లను పోల్చండి' : 'Compare Careers'}
          </button>
        </div>
      </div>

      {/* Exploratory Disclaimer Banner */}
      <div className="app-alert app-alert-warning">
        <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-sm space-y-1">
          <p className="font-semibold">{t(lang, 'exploratoryReportBanner')}</p>
          <p className="text-xs leading-relaxed">
            {result.limitationsNote}{' '}
            {lang === 'te'
              ? 'మ్యాచ్ స్కోరు మీ ప్రస్తుత ఆసక్తుల సరిపోలిక మాత్రమే — భవిష్యత్తు విజయ సంభావ్యత కాదు.'
              : 'Important: A match score reflects alignment with your current inputs, NOT a probability of success.'}
          </p>
        </div>
      </div>

      {/* AI Report Summary Panel */}
      {aiError && (
        <div className="app-alert app-alert-danger flex items-center justify-between gap-3 text-xs">
          <span>{aiError}</span>
          <button
            type="button"
            onClick={() => void handleGenerateAISummary()}
            className="font-semibold underline shrink-0"
          >
            {lang === 'te' ? 'మళ్ళీ ప్రయత్నించండి' : 'Retry'}
          </button>
        </div>
      )}

      {aiReport && (
        <UnifiedAIResponseCard
          lang={lang}
          response={aiReport}
          title={lang === 'te' ? 'AI అన్వేషణ నివేదిక సారాంశం' : 'AI Exploration Report Summary'}
        />
      )}

      {/* Coverage & Confidence Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="saas-card p-5">
          <p className="text-xs text-[#64748B]">{t(lang, 'coverageLabel')}</p>
          <p className="font-mono-num text-2xl font-bold text-[#1E293B] mt-1">{result.overallCoverage}%</p>
        </div>
        <div className="saas-card p-5">
          <p className="text-xs text-[#64748B]">{t(lang, 'confidenceLabel')}</p>
          <p className="text-2xl font-bold text-[#172554] capitalize mt-1">{result.confidenceLevel}</p>
        </div>
        <div className="saas-card p-5">
          <p className="text-xs text-[#64748B]">
            {lang === 'te' ? 'విద్యా నేపథ్యం' : 'Academic Context'}
          </p>
          <p className="text-base font-semibold text-[#1E293B] mt-1">
            {profile?.board || 'CBSE'} · {profile?.state || 'India'}
          </p>
        </div>
      </div>

      {/* 9-Dimension Chart + Transparent Formula */}
      <div className="saas-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="section-title">{t(lang, 'dimensionProfileTitle')}</h2>
            <p className="text-xs text-[#64748B]">
              {lang === 'te'
                ? 'మీ ఆసక్తులు, విషయ ప్రాధాన్యతలు, అభ్యాస శైలి మరియు తార్కిక అంశాల 9-కొలతల దృశ్యమాన సారాంశం.'
                : 'Visual breakdown of your self-reported interests, school subject preferences, reasoning styles, and learning preferences across 9 dimensions.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFormula((v) => !v)}
            className="no-print btn-outline text-xs px-3 py-1.5"
          >
            <Calculator className="w-3.5 h-3.5" />
            {showFormula
              ? lang === 'te'
                ? 'స్కోరింగ్ సూత్రాన్ని దాచండి'
                : 'Hide Formula'
              : lang === 'te'
                ? 'పారదర్శక స్కోరింగ్ సూత్రం'
                : 'Scoring Formula'}
          </button>
        </div>

        {showFormula && (
          <div className="app-subpanel p-4 space-y-2">
            <p className="text-xs font-bold text-[#172554]">{formulaDoc.title}</p>
            <ul className="list-disc pl-5 text-xs text-[#64748B] space-y-1">
              {formulaDoc.steps.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        <DimensionCharts scores={result.dimensionScores} lang={lang} />
      </div>

      {/* Top Exploratory Career Matches */}
      <div className="saas-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#1E293B]">
            {lang === 'te' ? 'ప్రముఖ అన్వేషణాత్మక కెరీర్ రంగాలు' : 'Top Career Exploration Matches'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('recommendations')}
            className="no-print text-xs font-semibold text-[#2563EB] hover:underline"
          >
            {t(lang, 'exploreOtherCareers')}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {topThree.map((rec) => {
            const c = rec.career;
            const isSaved = savedIds.has(rec.careerId);
            return (
              <div
                key={rec.careerId}
                className="app-subpanel p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-[#64748B]">
                      {lang === 'te' ? c?.categoryTe : c?.category}
                    </span>
                    <div className="text-right">
                      <span className="font-mono-num text-base font-bold text-[#172554] block">
                        {rec.matchScore}%
                      </span>
                      <span className="text-[10px] text-[#64748B]">
                        {lang === 'te' ? 'అంశాల సరిపోలిక' : 'Alignment (not odds)'}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#1E293B]">
                    {lang === 'te' ? c?.titleTe : c?.titleEn}
                  </h3>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#1E293B]">{t(lang, 'whyMatched')}:</p>
                    <ul className="text-xs text-[#64748B] space-y-1 list-disc pl-4">
                      {rec.contributingFactors.slice(0, 3).map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>

                  {c && (
                    <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5 text-xs">
                      <p className="text-[#1E293B]">
                        <strong>{lang === 'te' ? 'నైపుణ్యాలు' : 'Skills'}:</strong>{' '}
                        <span className="text-[#64748B]">
                          {c.skills.slice(0, 2).map((s) => (lang === 'te' ? s.skillNameTe : s.skillNameEn)).join(', ')}
                        </span>
                      </p>
                      <p className="text-[#1E293B]">
                        <strong>{lang === 'te' ? '10వ తరగతి తర్వాత' : 'Pathways'}:</strong>{' '}
                        <span className="text-[#64748B]">{c.afterClass10Paths.join(', ')}</span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="no-print pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCareer(rec.careerId)}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    {lang === 'te' ? 'పూర్తి వివరాలు →' : 'Explore Details →'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    {onOpenRoadmap && (
                      <button
                        type="button"
                        onClick={() => onOpenRoadmap(rec.careerId)}
                        className="btn-icon w-8 h-8"
                        title={t(lang, 'buildRoadmap')}
                        aria-label="Open roadmap"
                      >
                        <Route className="w-4 h-4" />
                      </button>
                    )}
                    {onToggleSave && (
                      <button
                        type="button"
                        onClick={() => onToggleSave(rec.careerId)}
                        className={`p-1.5 rounded-[8px] border text-xs ${
                          isSaved
                            ? 'bg-emerald-50 border-emerald-300 text-[#16A34A]'
                            : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#1E293B]'
                        }`}
                        title={isSaved ? t(lang, 'saved') : t(lang, 'saveCareer')}
                        aria-label="Save career"
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Alternative Career Suggestions */}
        {alternativeMatches.length > 0 && (
          <div className="pt-5 border-t border-[#E2E8F0] space-y-3">
            <h3 className="text-sm font-bold text-[#1E293B]">
              {lang === 'te' ? 'అన్వేషించడానికి ప్రత్యామ్నాయ కెరీర్ రంగాలు' : 'Alternative Career Suggestions to Broaden View'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {alternativeMatches.map((alt) => (
                <button
                  key={alt.careerId}
                  type="button"
                  onClick={() => onSelectCareer(alt.careerId)}
                  className="p-3.5 rounded-[10px] border border-[#E2E8F0] bg-white hover:border-[#2563EB] text-left space-y-1 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>{lang === 'te' ? alt.career?.categoryTe : alt.career?.category}</span>
                    <span className="font-mono-num font-semibold text-[#2563EB]">{alt.matchScore}%</span>
                  </div>
                  <p className="text-sm font-semibold text-[#1E293B]">
                    {lang === 'te' ? alt.career?.titleTe : alt.career?.titleEn}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Next Steps & Counselor Review */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="saas-card p-6 space-y-3">
          <h2 className="text-base font-bold text-[#1E293B]">
            {lang === 'te' ? 'తదుపరి ఆచరణాత్మక అడుగులు' : 'Suggested Next Steps'}
          </h2>
          <ul className="list-disc pl-5 text-sm text-[#64748B] space-y-2">
            <li>
              {lang === 'te'
                ? '10వ తరగతి స్ట్రీమ్ పోలికలో MPC, BiPC, MEC, CEC, పాలిటెక్నిక్, ITI మధ్య తేడాలను చూడండి.'
                : 'Compare MPC, BiPC, MEC, CEC, Polytechnic, and ITI side by side in the Class 10 Stream Explorer.'}
            </li>
            <li>
              {lang === 'te'
                ? 'మీ టాప్ మ్యాచ్‌ల బయట కనీసం 2 కొత్త కెరీర్లను కూడా పరిశీలించండి.'
                : 'Explore at least 2 careers outside your highest match scores to broaden perspective.'}
            </li>
            <li>
              {lang === 'te'
                ? 'ఈ నివేదికను తల్లిదండ్రులు, ఉపాధ్యాయులు మరియు పాఠశాల కౌన్సిలర్‌తో చర్చించండి.'
                : 'Discuss this exploratory report openly with your parents, subject teachers, and school counselor.'}
            </li>
          </ul>
          <div className="no-print pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('streams')}
              className="btn-secondary text-xs px-3.5 py-2"
            >
              {t(lang, 'ctaExploreStreams')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="btn-primary text-xs px-3.5 py-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t(lang, 'askMentorAbout')}
            </button>
          </div>
        </div>

        <div className="saas-card p-6 space-y-3">
          <h2 className="text-base font-bold text-[#1E293B]">
            {lang === 'te' ? 'కౌన్సిలర్ సమీక్ష' : 'Counselor Review Notes'}
          </h2>
          {counselorFeedback.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              {lang === 'te'
                ? 'అనుమతి ఉన్న కౌన్సిలర్లు సమీక్షించిన తర్వాత వారి సూచనలు ఇక్కడ కనిపిస్తాయి.'
                : 'When an authorized school counselor reviews your report, their feedback will appear here.'}
            </p>
          ) : (
            <div className="space-y-3">
              {counselorFeedback.map((fb) => (
                <div key={fb.id} className="app-subpanel p-3.5 text-sm text-[#1E293B] space-y-1">
                  <p className="text-xs font-semibold text-[#172554]">{fb.counselorName}</p>
                  <p>{fb.feedbackText}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
