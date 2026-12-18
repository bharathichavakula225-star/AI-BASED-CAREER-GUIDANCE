import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Columns,
  Compass,
  Filter,
  Loader2,
  RotateCcw,
  Route,
  Search,
  Sparkles,
} from 'lucide-react';
import type {
  AssessmentResultData,
  CareerRecord,
  Language,
  RecommendationItem,
  SavedCareerData,
  StudentProfileData,
} from '@/src/types/career';
import type { UnifiedAIResponse } from '@/src/lib/aiSafety';
import { buildSafeStudentContext, explainCareerWithAI } from '@/src/services/aiService';
import { UnifiedAIResponseCard } from '@/src/components/UnifiedAIResponseCard';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface CareerRecommendationsPageProps {
  lang: Language;
  careers: CareerRecord[];
  recommendations: RecommendationItem[];
  savedCareers: SavedCareerData[];
  profile?: StudentProfileData | null;
  latestResult?: AssessmentResultData | null;
  isAuthenticated?: boolean;
  initialCategory?: string;
  initialViewMode?: 'all' | 'recommended' | 'saved';
  onToggleSave: (careerId: string) => void;
  onSelectCareer: (careerId: string) => void;
  onOpenRoadmap: (careerId: string) => void;
  onAskMentor: (prompt: string) => void;
}

const SIDEBAR_CATEGORY_MATCHERS: Record<string, (c: CareerRecord) => boolean> = {
  Science: (c) =>
    c.category === 'Science' ||
    c.helpfulSubjects.includes('Biology') ||
    c.helpfulSubjects.includes('Chemistry') ||
    c.helpfulSubjects.includes('Physics'),
  Engineering: (c) =>
    c.category === 'Engineering' ||
    c.afterClass10Paths.includes('Polytechnic') ||
    c.titleEn.toLowerCase().includes('engineer'),
  Medical: (c) => c.category === 'Medicine & Health',
  Technology: (c) =>
    c.category === 'Technology' ||
    c.category === 'Emerging Careers' ||
    c.interestTags.includes('technology') ||
    c.interestTags.includes('coding'),
  Commerce: (c) => c.category === 'Commerce & Finance' || c.category === 'Entrepreneurship',
  'Arts & Design': (c) =>
    c.category === 'Arts & Design' || c.interestTags.includes('design'),
  Humanities: (c) =>
    c.category === 'Humanities' || c.category === 'Education' || c.category === 'Law',
  'Government & Defence': (c) => c.category === 'Defence' || c.category === 'Law',
  'Vocational Careers': (c) =>
    c.category === 'Skilled Trades' ||
    c.category === 'Agriculture' ||
    c.afterClass10Paths.some((p) => p.includes('ITI') || p.includes('NSQF') || p.includes('Polytechnic')),
};

export function CareerRecommendationsPage({
  lang,
  careers,
  recommendations,
  savedCareers,
  profile = null,
  latestResult = null,
  isAuthenticated = false,
  initialCategory = 'all',
  initialViewMode,
  onToggleSave,
  onSelectCareer,
  onOpenRoadmap,
  onAskMentor,
}: CareerRecommendationsPageProps) {
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [selectedPathway, setSelectedPathway] = useState<string>('all');
  const [selectedInterest, setSelectedInterest] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'all' | 'recommended' | 'saved'>(
    initialViewMode || (recommendations.length > 0 ? 'recommended' : 'all')
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [aiExplanations, setAiExplanations] = useState<Record<string, UnifiedAIResponse>>({});
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);
  const [aiErrorById, setAiErrorById] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialCategory && initialCategory !== 'overview') {
      setSelectedCategory(initialCategory);
    } else {
      setSelectedCategory('all');
    }
  }, [initialCategory]);

  useEffect(() => {
    if (initialViewMode) {
      if (initialViewMode === 'recommended' && recommendations.length === 0) {
        setViewMode('all');
      } else {
        setViewMode(initialViewMode);
      }
    }
  }, [initialViewMode, recommendations.length]);

  const activeCareers = useMemo(() => careers.filter((c) => c.isActive), [careers]);

  const categories = useMemo(() => {
    const set = new Set<string>(Object.keys(SIDEBAR_CATEGORY_MATCHERS));
    activeCareers.forEach((c) => set.add(c.category));
    return ['all', ...Array.from(set)];
  }, [activeCareers]);

  const pathways = useMemo(() => {
    const set = new Set<string>();
    activeCareers.forEach((c) => c.afterClass10Paths.forEach((p) => set.add(p)));
    return ['all', ...Array.from(set).sort()];
  }, [activeCareers]);

  const interestTags = useMemo(() => {
    const set = new Set<string>();
    activeCareers.forEach((c) => c.interestTags.forEach((tag) => set.add(tag)));
    return ['all', ...Array.from(set).sort()];
  }, [activeCareers]);

  const recMap = useMemo(() => {
    const m = new Map<string, RecommendationItem>();
    for (const r of recommendations) m.set(r.careerId, r);
    return m;
  }, [recommendations]);

  const savedSet = useMemo(() => new Set(savedCareers.map((s) => s.careerId)), [savedCareers]);

  const filteredList = useMemo(() => {
    let base: CareerRecord[];
    if (viewMode === 'saved') {
      base = activeCareers.filter((c) => savedSet.has(c.id));
    } else if (viewMode === 'recommended' && recommendations.length > 0) {
      base = recommendations
        .map((r) => r.career)
        .filter((c): c is CareerRecord => Boolean(c && c.isActive));
    } else {
      base = activeCareers;
    }

    return base.filter((c) => {
      if (selectedCategory !== 'all' && selectedCategory !== 'overview') {
        const matcher = SIDEBAR_CATEGORY_MATCHERS[selectedCategory];
        if (matcher) {
          if (!matcher(c)) return false;
        } else if (c.category !== selectedCategory) {
          return false;
        }
      }
      if (selectedPathway !== 'all' && !c.afterClass10Paths.includes(selectedPathway)) return false;
      if (selectedInterest !== 'all' && !c.interestTags.includes(selectedInterest)) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        c.titleEn.toLowerCase().includes(q) ||
        c.titleTe.toLowerCase().includes(q) ||
        c.summaryEn.toLowerCase().includes(q) ||
        c.summaryTe.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.afterClass10Paths.some((p) => p.toLowerCase().includes(q)) ||
        c.helpfulSubjects.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [
    activeCareers,
    recommendations,
    savedSet,
    viewMode,
    selectedCategory,
    selectedPathway,
    selectedInterest,
    searchTerm,
  ]);

  const hasActiveFilters =
    searchTerm.trim().length > 0 ||
    (selectedCategory !== 'all' && selectedCategory !== 'overview') ||
    selectedPathway !== 'all' ||
    selectedInterest !== 'all';

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedPathway('all');
    setSelectedInterest('all');
  };

  const toggleCompare = (career: CareerRecord) => {
    setCompareIds((prev) => {
      if (prev.includes(career.id)) {
        return prev.filter((id) => id !== career.id);
      }
      if (prev.length >= 3) {
        showToast(
          lang === 'te' ? 'గరిష్టంగా 3 కెరీర్లను పోల్చవచ్చు — పాతది భర్తీ చేయబడింది.' : 'Replaced oldest selection (max 3 careers compared).',
          'info'
        );
        return [...prev.slice(1), career.id];
      }
      return [...prev, career.id];
    });
  };

  const handleBookmarkClick = (career: CareerRecord, isSaved: boolean) => {
    onToggleSave(career.id);
    showToast(
      isSaved
        ? lang === 'te'
          ? 'సేవ్ చేసిన జాబితా నుండి తీసివేయబడింది.'
          : `Removed "${career.titleEn}" from saved careers.`
        : lang === 'te'
          ? 'కెరీర్ సేవ్ చేయబడింది!'
          : `Saved "${career.titleEn}" to your profile.`,
      'success'
    );
  };

  const handleInlineExplain = async (career: CareerRecord) => {
    if (aiExplanations[career.id]) {
      setAiExplanations((prev) => {
        const next = { ...prev };
        delete next[career.id];
        return next;
      });
      return;
    }
    if (!isAuthenticated) {
      showToast(
        lang === 'te' ? 'AI వివరణ కోసం సైన్ ఇన్ చేయండి.' : 'Please sign in to view inline AI explanations.',
        'info'
      );
      return;
    }
    setAiLoadingId(career.id);
    setAiErrorById((prev) => ({ ...prev, [career.id]: '' }));
    try {
      const safeCtx = buildSafeStudentContext({ profile, latestResult, recommendations });
      const res = await explainCareerWithAI({
        careerId: career.id,
        careerTitle: career.titleEn,
        language: lang,
        useStudentContext: Boolean(safeCtx),
        studentContext: safeCtx,
      });
      setAiExplanations((prev) => ({ ...prev, [career.id]: res }));
    } catch (err) {
      setAiErrorById((prev) => ({
        ...prev,
        [career.id]: err instanceof Error ? err.message : t(lang, 'errorGeneric'),
      }));
    } finally {
      setAiLoadingId(null);
    }
  };

  const comparedCareers = compareIds
    .map((id) => careers.find((c) => c.id === id))
    .filter((c): c is CareerRecord => Boolean(c));

  const pageHeading =
    viewMode === 'saved'
      ? lang === 'te'
        ? 'సేవ్ చేసిన కెరీర్లు'
        : 'Saved Careers'
      : selectedCategory !== 'all' && selectedCategory !== 'overview'
        ? `${selectedCategory}`
        : recommendations.length > 0
          ? t(lang, 'recommendationsTitle')
          : t(lang, 'ctaExploreCareers');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#172554] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>{lang === 'te' ? 'కెరీర్ అన్వేషణ లైబ్రరీ' : 'Career Exploration Library'}</span>
          </p>
          <h1 className="page-title">{pageHeading}</h1>
          <p className="text-sm text-[#64748B] max-w-3xl">
            {lang === 'te'
              ? 'మ్యాచ్ స్కోర్‌లు మీ ఆసక్తులు మరియు సమాధానాలపై ఆధారపడి ఉంటాయి — కానీ మీరు ఏ కెరీర్‌నైనా స్వేచ్ఛగా అన్వేషించవచ్చు మరియు 3 ఎంపికల వరకు పక్కపక్కనే పోల్చవచ్చు.'
              : 'Match scores reflect your current exploration inputs, never a fixed destiny. Freely filter by stream or interest, inspect AI explanations, and compare up to 3 careers side by side.'}
          </p>
        </div>
        <div className="text-xs font-mono-num text-[#64748B] shrink-0">
          {filteredList.length} / {activeCareers.length} {lang === 'te' ? 'కెరీర్లు' : 'careers shown'}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="saas-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="app-tabs self-start">
            {recommendations.length > 0 && (
              <button
                type="button"
                onClick={() => setViewMode('recommended')}
                className={`app-tab ${viewMode === 'recommended' ? 'app-tab-active' : ''}`}
              >
                {lang === 'te' ? 'సూచించినవి' : 'Matched For You'} ({recommendations.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`app-tab ${viewMode === 'all' ? 'app-tab-active' : ''}`}
            >
              {lang === 'te' ? 'అన్ని కెరీర్లు' : 'All Career Fields'} ({activeCareers.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('saved')}
              className={`app-tab ${viewMode === 'saved' ? 'app-tab-active' : ''}`}
            >
              {lang === 'te' ? 'సేవ్ చేసినవి' : 'Saved'} ({savedCareers.length})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-2xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  lang === 'te'
                    ? 'కెరీర్, విషయం లేదా MPC/BiPC/ITI ద్వారా వెతకండి...'
                    : 'Search career, subject, or stream...'
                }
                className="app-input pl-9 text-xs sm:text-sm"
              />
            </div>

            <select
              aria-label="Filter by post-Class 10 pathway"
              value={selectedPathway}
              onChange={(e) => setSelectedPathway(e.target.value)}
              className="app-select w-auto text-xs font-medium"
            >
              <option value="all">
                {lang === 'te' ? 'అన్ని 10వ తరగతి మార్గాలు' : 'All Class 10 Pathways'}
              </option>
              {pathways
                .filter((p) => p !== 'all')
                .map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
            </select>

            <select
              aria-label="Filter by interest theme"
              value={selectedInterest}
              onChange={(e) => setSelectedInterest(e.target.value)}
              className="app-select w-auto text-xs font-medium capitalize"
            >
              <option value="all">
                {lang === 'te' ? 'అన్ని ఆసక్తులు' : 'All Interests'}
              </option>
              {interestTags
                .filter((tag) => tag !== 'all')
                .map((tag) => (
                  <option key={tag} value={tag} className="capitalize">
                    {tag}
                  </option>
                ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-outline text-xs px-3 py-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'te' ? 'రీసెట్' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[8px] border transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#172554] text-white border-[#172554]'
                    : 'bg-[#F5F7FB] text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB]/50 hover:text-[#1E293B]'
                }`}
              >
                {cat === 'all' ? (lang === 'te' ? 'అన్ని విభాగాలు' : 'All Categories') : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      {comparedCareers.length > 0 && (
        <div className="saas-card border-[#2563EB]/30 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Columns className="w-4 h-4 text-[#172554]" />
              <h2 className="text-base font-semibold text-[#1E293B]">
                {lang === 'te' ? 'కెరీర్ పోలిక' : 'Side-by-Side Career Comparison'} (
                <span className="font-mono-num">{comparedCareers.length}/3</span>)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs font-medium text-[#64748B] hover:text-[#1E293B]"
            >
              {lang === 'te' ? 'క్లియర్ చేయండి' : 'Clear Selection'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-[#E2E8F0]">
                  <th className="py-2.5 pr-4 font-semibold text-[#64748B] w-40">
                    {lang === 'te' ? 'అంశం' : 'Attribute'}
                  </th>
                  {comparedCareers.map((c) => (
                    <th key={c.id} className="py-2.5 px-3 font-semibold text-[#1E293B]">
                      {lang === 'te' ? c.titleTe : c.titleEn}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#64748B]">
                    {lang === 'te' ? '10వ తరగతి తర్వాత' : 'After Class 10'}
                  </td>
                  {comparedCareers.map((c) => (
                    <td key={c.id} className="py-3 px-3 text-[#1E293B]">
                      {c.afterClass10Paths.join(', ')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#64748B]">
                    {lang === 'te' ? 'సహాయపడే విషయాలు' : 'Helpful Subjects'}
                  </td>
                  {comparedCareers.map((c) => (
                    <td key={c.id} className="py-3 px-3 text-[#1E293B]">
                      {c.helpfulSubjects.join(', ')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#64748B]">
                    {lang === 'te' ? 'సుమారు కాలవ్యవధి' : 'Approx Duration'}
                  </td>
                  {comparedCareers.map((c) => (
                    <td key={c.id} className="py-3 px-3 text-[#1E293B]">
                      {lang === 'te' ? c.approxDurationTe : c.approxDurationEn}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#64748B]">
                    {lang === 'te' ? 'ఒకేషనల్ ఎంపిక' : 'Vocational Option'}
                  </td>
                  {comparedCareers.map((c) => (
                    <td key={c.id} className="py-3 px-3 text-[#64748B]">
                      {(lang === 'te' ? c.vocationalAlternativesTe : c.vocationalAlternativesEn)[0] || '—'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Career Cards Grid */}
      {filteredList.length === 0 ? (
        <div className="saas-card p-10 text-center space-y-3">
          <Bookmark className="w-8 h-8 text-[#64748B] mx-auto opacity-60" />
          <p className="text-base font-semibold text-[#1E293B]">
            {viewMode === 'saved' && savedCareers.length === 0
              ? lang === 'te'
                ? 'మీరు ఇంకా ఏ కెరీర్‌ను సేవ్ చేయలేదు'
                : 'No saved careers yet'
              : lang === 'te'
                ? 'ఫలితాలు కనుగొనబడలేదు'
                : 'No matching careers found'}
          </p>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            {viewMode === 'saved' && savedCareers.length === 0
              ? lang === 'te'
                ? 'కెరీర్ లైబ్రరీ నుండి మీకు ఆసక్తి ఉన్న కెరీర్లను బుక్‌మార్క్ చేయండి.'
                : 'Bookmark careers from the library to build your exploration shortlist and compare paths.'
              : lang === 'te'
                ? 'వేరే కీవర్డ్ లేదా విభాగాన్ని ప్రయత్నించండి లేదా ఫిల్టర్లను రీసెట్ చేయండి.'
                : 'Try adjusting your search query, pathway, or category filter.'}
          </p>
          <div className="pt-2">
            {viewMode === 'saved' && savedCareers.length === 0 ? (
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className="btn-primary text-xs px-4 py-2"
              >
                {lang === 'te' ? 'కెరీర్ లైబ్రరీ చూడండి' : 'Browse Career Library'}
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-secondary text-xs px-4 py-2"
              >
                {lang === 'te' ? 'ఫిల్టర్లను రీసెట్ చేయండి' : 'Reset Filters'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredList.map((career) => {
            const rec = recMap.get(career.id);
            const isSaved = savedSet.has(career.id);
            const isCompared = compareIds.includes(career.id);
            const aiExp = aiExplanations[career.id];
            const aiErr = aiErrorById[career.id];
            const isExplaining = aiLoadingId === career.id;

            return (
              <div
                key={career.id}
                className="saas-card saas-card-interactive p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-medium text-[#64748B]">
                        {lang === 'te' ? career.categoryTe : career.category} ·{' '}
                        {career.afterClass10Paths.slice(0, 2).join(', ')}
                      </p>
                      <h2 className="text-lg font-bold text-[#1E293B]">
                        <button
                          type="button"
                          onClick={() => onSelectCareer(career.id)}
                          className="text-left hover:text-[#2563EB] transition-colors"
                        >
                          {lang === 'te' ? career.titleTe : career.titleEn}
                        </button>
                      </h2>
                    </div>
                    {rec && (
                      <div className="text-right shrink-0">
                        <p className="font-mono-num text-lg font-bold text-[#172554]">
                          {rec.matchScore}%
                        </p>
                        <p className="text-[11px] text-[#64748B] capitalize">
                          {rec.confidence} conf.
                        </p>
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-[#64748B] leading-relaxed">
                    {lang === 'te' ? career.summaryTe : career.summaryEn}
                  </p>

                  {rec && (
                    <div className="app-subpanel p-3.5 space-y-2 text-xs">
                      <p className="font-semibold text-[#1E293B]">{t(lang, 'whyMatched')}:</p>
                      <ul className="list-disc pl-4 text-[#64748B] space-y-1">
                        {rec.contributingFactors.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                      <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[#E2E8F0] font-mono-num text-[11px] text-[#64748B]">
                        <span>Int: {rec.factorBreakdown.interestContribution}</span>
                        <span>Apt: {rec.factorBreakdown.aptitudeContribution}</span>
                        <span>Subj: {rec.factorBreakdown.subjectContribution}</span>
                        <span>Style: {rec.factorBreakdown.skillsStyleContribution}</span>
                      </div>
                      <p className="text-[11px] text-[#64748B] pt-1">{rec.limitations}</p>
                    </div>
                  )}

                  {aiErr && (
                    <div className="app-alert app-alert-danger text-xs">
                      {aiErr}
                    </div>
                  )}

                  {aiExp && (
                    <UnifiedAIResponseCard
                      lang={lang}
                      response={aiExp}
                      compact
                      title={lang === 'te' ? 'AI కెరీర్ వివరణ' : 'AI Career Explanation'}
                    />
                  )}
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectCareer(career.id)}
                      className="btn-primary text-xs px-3.5 py-1.5"
                    >
                      {lang === 'te' ? 'వివరాలు' : 'Details'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenRoadmap(career.id)}
                      className="btn-outline text-xs px-3 py-1.5"
                    >
                      <Route className="w-3.5 h-3.5 text-[#2563EB]" />
                      {lang === 'te' ? 'రోడ్‌మ్యాప్' : 'Roadmap'}
                    </button>
                    <button
                      type="button"
                      disabled={isExplaining}
                      onClick={() => void handleInlineExplain(career)}
                      className="btn-secondary text-xs px-2.5 py-1.5 text-[#2563EB]"
                    >
                      {isExplaining ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      {aiExp
                        ? lang === 'te'
                          ? 'వివరణ దాచు'
                          : 'Hide AI'
                        : lang === 'te'
                          ? 'AI వివరణ'
                          : 'AI Explain Why'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskMentor(
                          lang === 'te'
                            ? `${career.titleTe} గురించి మరియు 10వ తరగతి తర్వాత మార్గాల గురించి వివరించండి.`
                            : `Tell me more about exploring ${career.titleEn} after Class 10.`
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#172554] hover:bg-[#F5F7FB] rounded-[8px]"
                    >
                      {lang === 'te' ? 'మెంటార్' : 'Mentor'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(career)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-[8px] border transition-colors ${
                        isCompared
                          ? 'bg-blue-50 border-[#2563EB] text-[#172554]'
                          : 'bg-white border-[#E2E8F0] text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#1E293B]'
                      }`}
                    >
                      {isCompared
                        ? lang === 'te'
                          ? 'పోలికలో ఉంది'
                          : 'Comparing'
                        : lang === 'te'
                          ? 'పోల్చండి'
                          : 'Compare'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookmarkClick(career, isSaved)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-[8px] border transition-colors ${
                        isSaved
                          ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]'
                          : 'bg-white border-[#E2E8F0] text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#1E293B]'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      {isSaved ? t(lang, 'saved') : t(lang, 'saveCareer')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
