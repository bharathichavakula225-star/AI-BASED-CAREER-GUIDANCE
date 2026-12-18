import React, { useEffect, useState } from 'react';
import { BookOpen, Check, ExternalLink, Info, Loader2, Send, Sparkles } from 'lucide-react';
import type {
  AssessmentResultData,
  EducationPathRecord,
  Language,
  RecommendationItem,
  StudentProfileData,
} from '@/src/types/career';
import type { UnifiedAIResponse } from '@/src/lib/aiSafety';
import { askEducationGuidance, buildSafeStudentContext } from '@/src/services/aiService';
import { UnifiedAIResponseCard } from '@/src/components/UnifiedAIResponseCard';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface StreamComparisonPageProps {
  lang: Language;
  paths: EducationPathRecord[];
  initialStreamCode?: string;
  profile?: StudentProfileData | null;
  latestResult?: AssessmentResultData | null;
  recommendations?: RecommendationItem[];
  isAuthenticated?: boolean;
  onSelectStreamCode?: (code: string) => void;
  onAskMentor: (prompt: string) => void;
}

export function StreamComparisonPage({
  lang,
  paths,
  initialStreamCode,
  profile = null,
  latestResult = null,
  recommendations = [],
  isAuthenticated = false,
  onSelectStreamCode,
  onAskMentor,
}: StreamComparisonPageProps) {
  const { showToast } = useToast();
  const [selectedCodes, setSelectedCodes] = useState<string[]>(['MPC', 'BiPC', 'Polytechnic']);
  const [focusedStreamCode, setFocusedStreamCode] = useState<string>('MPC');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState<UnifiedAIResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialStreamCode || initialStreamCode === 'all' || initialStreamCode === 'overview') return;
    const matched = paths.find(
      (p) =>
        p.code.toLowerCase() === initialStreamCode.toLowerCase() ||
        p.code.toLowerCase().includes(initialStreamCode.toLowerCase())
    );
    if (matched) {
      setFocusedStreamCode(matched.code);
      setSelectedCodes((prev) =>
        prev.includes(matched.code) ? prev : [...prev.slice(0, 2), matched.code]
      );
    }
  }, [initialStreamCode, paths]);

  useEffect(() => {
    setAiResponse(null);
    setAiError(null);
  }, [focusedStreamCode]);

  const toggleSelect = (code: string) => {
    setFocusedStreamCode(code);
    onSelectStreamCode?.(code);
    setSelectedCodes((prev) => {
      if (prev.includes(code)) {
        return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), code];
      }
      return [...prev, code];
    });
  };

  const handleAskStreamGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    const qText =
      aiQuestion.trim() ||
      (lang === 'te'
        ? `${focusedStreamCode} స్ట్రీమ్‌లో ఉండే విషయాలు, ప్రయోజనాలు మరియు ప్రత్యామ్నాయ మార్గాలను వివరించండి.`
        : `Explain subjects, further degrees, and flexible alternatives for ${focusedStreamCode} after Class 10.`);

    if (!isAuthenticated) {
      showToast(
        lang === 'te' ? 'AI స్ట్రీమ్ గైడ్ కోసం సైన్ ఇన్ చేయండి.' : 'Please sign in to ask AI Stream Guidance.',
        'info'
      );
      return;
    }

    setAiLoading(true);
    setAiError(null);
    try {
      const safeCtx = buildSafeStudentContext({ profile, latestResult, recommendations });
      const res = await askEducationGuidance({
        streamCode: focusedStreamCode,
        question: qText,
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

  const compared = paths.filter((p) => selectedCodes.includes(p.code));
  const focusedPath = paths.find((p) => p.code === focusedStreamCode) || paths[0];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#172554] flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>{lang === 'te' ? '10వ తరగతి తర్వాత విద్యా మార్గాలు' : 'Indian Education Stream Explorer'}</span>
        </p>
        <h1 className="page-title">
          {t(lang, 'streamsTitle')}
        </h1>
        <p className="text-sm sm:text-base text-[#64748B] max-w-3xl leading-relaxed">
          {t(lang, 'streamsSubtitle')}
        </p>
        <div className="app-alert app-alert-info text-sm">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'te'
              ? 'ప్రతి మార్గానికి దాని స్వంత బలాలు మరియు పరిమితులు ఉంటాయి. మీ రాష్ట్ర బోర్డు (CBSE / ICSE / TSBIE / BIEAP / SBTET) మరియు పాఠశాల లభ్యతను బట్టి ప్రవేశ నియమాలు మారుతాయి.'
              : 'No single stream is universally superior. Availability, subject combinations, and eligibility differ by state, board (CBSE, ICSE, State Intermediate Boards, SBTET), and institution.'}
          </p>
        </div>
      </div>

      {/* Selector Strip */}
      <div className="saas-card p-5 space-y-3">
        <p className="text-sm font-semibold text-[#1E293B]">{t(lang, 'compareSelectPrompt')}</p>
        <div className="flex flex-wrap gap-2">
          {paths.map((p) => {
            const active = selectedCodes.includes(p.code);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleSelect(p.code)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-[8px] border transition-colors ${
                  active
                    ? 'bg-[#172554] text-white border-[#172554]'
                    : 'bg-[#F5F7FB] text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB]/50 hover:text-[#1E293B]'
                }`}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                {p.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Focused Stream Breakdown Cards */}
      {focusedPath && (
        <div className="saas-card p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <span className="text-xs font-mono-num font-bold text-[#2563EB]">
                {focusedPath.code} · {lang === 'te' ? 'ప్రస్తుతం చూస్తున్న స్ట్రీమ్' : 'Focused Pathway Breakdown'}
              </span>
              <h2 className="text-xl font-bold text-[#1E293B] mt-0.5">
                {lang === 'te' ? focusedPath.nameTe : focusedPath.nameEn}
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                {lang === 'te' ? focusedPath.subtitleTe : focusedPath.subtitleEn}
              </p>
            </div>
            <a
              href={focusedPath.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              {lang === 'te' ? 'అధికారిక మూలం' : 'Official Portal'}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="app-subpanel p-4 space-y-1.5">
              <p className="font-semibold text-[#172554]">
                {lang === 'te' ? 'విషయాలు & ముందస్తు అవసరాలు' : 'Subjects & Prerequisites'}
              </p>
              <p className="text-[#64748B] leading-relaxed">
                {lang === 'te' ? focusedPath.prerequisitesTe : focusedPath.prerequisitesEn}
              </p>
            </div>
            <div className="app-subpanel p-4 space-y-1.5">
              <p className="font-semibold text-[#172554]">
                {lang === 'te' ? 'తదుపరి విద్య & కెరీర్లు' : 'Further Education & Career Areas'}
              </p>
              <p className="text-[#64748B] leading-relaxed">
                {lang === 'te' ? focusedPath.leadsToTe : focusedPath.leadsToEn}
              </p>
            </div>
            <div className="app-subpanel p-4 space-y-1.5">
              <p className="font-semibold text-[#172554]">
                {lang === 'te' ? 'ప్రత్యామ్నాయాలు & పరిమితులు' : 'Alternatives & Considerations'}
              </p>
              <p className="text-[#64748B] leading-relaxed">
                {lang === 'te' ? focusedPath.alternativesTe : focusedPath.alternativesEn}
              </p>
              <p className="text-[11px] text-[#D97706] pt-1">
                {lang === 'te' ? focusedPath.limitationsTe : focusedPath.limitationsEn}
              </p>
            </div>
          </div>

          {/* Inline AI Stream Guidance */}
          <form onSubmit={handleAskStreamGuide} className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder={
                lang === 'te'
                  ? `${focusedPath.code} గురించి AI గైడ్‌ను అడగండి (ఉదా. ఇతర బోర్డుల్లో ఎంపికలు?)`
                  : `Ask AI Stream Guide about ${focusedPath.code} (e.g., how does it compare in State vs CBSE?)`
              }
              className="app-input flex-1 text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="btn-press inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] rounded-[8px] hover:bg-[#172554] disabled:opacity-60 shrink-0"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{lang === 'te' ? 'AI స్ట్రీమ్ గైడ్' : 'Ask AI Stream Guide'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {aiError && (
            <div className="app-alert app-alert-danger text-xs">
              {aiError}
            </div>
          )}

          {aiResponse && (
            <UnifiedAIResponseCard
              lang={lang}
              response={aiResponse}
              title={lang === 'te' ? `${focusedPath.code} — AI స్ట్రీమ్ మార్గదర్శనం` : `${focusedPath.code} — AI Stream Guidance`}
            />
          )}
        </div>
      )}

      {/* Side-by-Side Comparison Table */}
      <div className="saas-card p-5 sm:p-6 overflow-x-auto">
        <h2 className="text-base font-semibold text-[#1E293B] mb-4">
          {lang === 'te' ? 'పక్కపక్కనే స్ట్రీమ్ పోలిక' : 'Side-by-Side Pathway Comparison'}
        </h2>
        <table className="w-full text-left text-sm border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E2E8F0]">
              <th className="py-3 pr-4 font-semibold text-[#64748B] w-44 text-xs">
                {lang === 'te' ? 'పోలిక అంశం' : 'Comparison Factor'}
              </th>
              {compared.map((p) => (
                <th key={p.id} className="py-3 px-4 font-bold text-[#1E293B]">
                  <span className="text-[#2563EB] text-xs font-mono-num block">{p.code}</span>
                  <span>{lang === 'te' ? p.nameTe : p.nameEn}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 align-top">
            <tr>
              <td className="py-4 pr-4 font-semibold text-[#64748B] text-xs">
                {lang === 'te' ? 'ఎక్కడికి దారితీస్తుంది' : 'What It Can Lead To'}
              </td>
              {compared.map((p) => (
                <td key={p.id} className="py-4 px-4 text-[#1E293B] leading-relaxed text-xs sm:text-sm">
                  {lang === 'te' ? p.leadsToTe : p.leadsToEn}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 pr-4 font-semibold text-[#64748B] text-xs">
                {lang === 'te' ? 'ముందస్తు అవసరాలు' : 'Prerequisites'}
              </td>
              {compared.map((p) => (
                <td key={p.id} className="py-4 px-4 text-[#64748B] leading-relaxed text-xs sm:text-sm">
                  {lang === 'te' ? p.prerequisitesTe : p.prerequisitesEn}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 pr-4 font-semibold text-[#64748B] text-xs">
                {lang === 'te' ? 'ప్రత్యామ్నాయ మార్గాలు' : 'Alternatives'}
              </td>
              {compared.map((p) => (
                <td key={p.id} className="py-4 px-4 text-[#64748B] leading-relaxed text-xs sm:text-sm">
                  {lang === 'te' ? p.alternativesTe : p.alternativesEn}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 pr-4 font-semibold text-[#64748B] text-xs">
                {lang === 'te' ? 'పరిమితులు' : 'Limitations'}
              </td>
              {compared.map((p) => (
                <td key={p.id} className="py-4 px-4 text-[#64748B] leading-relaxed text-xs sm:text-sm">
                  {lang === 'te' ? p.limitationsTe : p.limitationsEn}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 pr-4 font-semibold text-[#64748B] text-xs">
                {lang === 'te' ? 'రాష్ట్ర & బోర్డు గమనిక' : 'State & Board Variance'}
              </td>
              {compared.map((p) => (
                <td key={p.id} className="py-4 px-4 text-[#64748B] text-xs leading-relaxed">
                  {lang === 'te' ? p.stateBoardNoteTe : p.stateBoardNoteEn}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Individual Pathway Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {paths.map((p) => (
          <div key={p.id} className="saas-card saas-card-interactive p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono-num font-bold text-[#2563EB]">{p.code}</p>
                  <h3 className="text-lg font-bold text-[#1E293B]">
                    {lang === 'te' ? p.nameTe : p.nameEn}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {lang === 'te' ? p.subtitleTe : p.subtitleEn}
                  </p>
                </div>
                <a
                  href={p.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#2563EB] hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  {lang === 'te' ? 'మూలం' : 'Source'}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {lang === 'te' ? p.leadsToTe : p.leadsToEn}
              </p>
              {p.sampleCareers.length > 0 && (
                <p className="text-xs text-[#1E293B]">
                  <span className="text-[#64748B] font-medium">
                    {lang === 'te' ? 'ఉదాహరణ కెరీర్లు: ' : 'Related fields: '}
                  </span>
                  {p.sampleCareers.join(' · ')}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#64748B] font-mono-num">
                {lang === 'te' ? 'తనిఖీ తేదీ' : 'Verified'}: {p.lastVerifiedDate}
              </span>
              <button
                type="button"
                onClick={() =>
                  onAskMentor(
                    lang === 'te'
                      ? `10వ తరగతి తర్వాత ${p.nameTe} మార్గం యొక్క ప్రయోజనాలు మరియు పరిమితులు ఏమిటి?`
                      : `Explain the opportunities, alternatives, and limitations of choosing ${p.code} after Class 10.`
                  )
                }
                className="inline-flex items-center gap-1 font-semibold text-[#172554] hover:underline"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>{t(lang, 'askMentorAbout')}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
