import React from 'react';
import {
  AlertCircle,
  BookOpen,
  Compass,
  HelpCircle,
  Lightbulb,
  Route,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { UnifiedAIResponse } from '@/src/lib/aiSafety';
import type { Language } from '@/src/types/career';

interface UnifiedAIResponseCardProps {
  lang: Language;
  response: UnifiedAIResponse;
  title?: string;
  compact?: boolean;
  onSelectSuggestion?: (text: string) => void;
}

export function UnifiedAIResponseCard({
  lang,
  response,
  title,
  compact = false,
  onSelectSuggestion,
}: UnifiedAIResponseCardProps) {
  return (
    <div className={`saas-card ${compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'}`}>
      {title && (
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#172554]">
            <Sparkles className="w-4 h-4 text-[#2563EB]" />
            <span>{title}</span>
          </div>
          {response.cached && (
            <span className="text-[11px] font-medium text-[#64748B] bg-[#F5F7FB] px-2 py-0.5 rounded-[6px] border border-[#E2E8F0]">
              {lang === 'te' ? 'క్యాష్డ్' : 'Cached'}
            </span>
          )}
        </div>
      )}

      {/* Summary */}
      <p className="text-sm text-[#1E293B] leading-relaxed">{response.summary}</p>

      {/* Structured Sections Grid */}
      <div className={`grid grid-cols-1 ${compact ? 'gap-3' : 'md:grid-cols-2 gap-4'}`}>
        {response.career_options.length > 0 && (
          <div className="app-subpanel p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-[#172554] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#2563EB]" />
              {lang === 'te' ? 'అన్వేషించదగిన కెరీర్ రంగాలు' : 'Career Options to Explore'}
            </p>
            <ul className="list-disc pl-4 text-xs text-[#1E293B] space-y-1">
              {response.career_options.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {response.matching_reasons.length > 0 && (
          <div className="app-subpanel p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-[#172554] flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-[#2563EB]" />
              {lang === 'te' ? 'ఎందుకు సరిపోతుంది' : 'Matching & Relevance Reasons'}
            </p>
            <ul className="list-disc pl-4 text-xs text-[#1E293B] space-y-1">
              {response.matching_reasons.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {response.strengths.length > 0 && (
          <div className="app-subpanel p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-[#16A34A] flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              {lang === 'te' ? 'గుర్తించిన బలాలు' : 'Relevant Strengths'}
            </p>
            <ul className="list-disc pl-4 text-xs text-[#1E293B] space-y-1">
              {response.strengths.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {response.skills_to_develop.length > 0 && (
          <div className="app-subpanel p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-[#172554] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
              {lang === 'te' ? 'అభివృద్ధి చేయాల్సిన నైపుణ్యాలు' : 'Skills to Develop'}
            </p>
            <ul className="list-disc pl-4 text-xs text-[#1E293B] space-y-1">
              {response.skills_to_develop.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {response.education_pathways.length > 0 && (
          <div className="app-subpanel p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-[#172554] flex items-center gap-1.5">
              <Route className="w-3.5 h-3.5 text-[#2563EB]" />
              {lang === 'te' ? 'విద్యా మార్గాలు' : 'Education Pathways'}
            </p>
            <ul className="list-disc pl-4 text-xs text-[#1E293B] space-y-1">
              {response.education_pathways.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {response.alternative_options.length > 0 && (
          <div className="app-subpanel p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-[#172554] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#64748B]" />
              {lang === 'te' ? 'ప్రత్యామ్నాయ & ఒకేషనల్ ఎంపికలు' : 'Alternative & Skill Options'}
            </p>
            <ul className="list-disc pl-4 text-xs text-[#1E293B] space-y-1">
              {response.alternative_options.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Next Steps */}
      {response.next_steps.length > 0 && (
        <div className="app-alert app-alert-info flex-col gap-1.5">
          <p className="text-xs font-semibold text-[#172554]">
            {lang === 'te' ? 'తదుపరి ఆచరణాత్మక అడుగులు' : 'Suggested Next Steps'}
          </p>
          <ul className="list-disc pl-4 text-xs text-[#1E293B] space-y-1">
            {response.next_steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Clarifying Question */}
      {response.clarifying_question && response.clarifying_question.trim().length > 0 && (
        <div className="app-subpanel p-3 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2 text-xs text-[#1E293B]">
            <HelpCircle className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <span>{response.clarifying_question}</span>
          </div>
          {onSelectSuggestion && (
            <button
              type="button"
              onClick={() => onSelectSuggestion(response.clarifying_question || '')}
              className="text-[11px] font-semibold text-[#2563EB] hover:underline shrink-0"
            >
              {lang === 'te' ? 'సమాధానం ఇవ్వండి' : 'Reply'}
            </button>
          )}
        </div>
      )}

      {/* Limitations & Uncertainty Disclaimer */}
      <div className="app-alert app-alert-warning text-xs">
        <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        <p className="leading-relaxed">{response.limitations}</p>
      </div>
    </div>
  );
}
