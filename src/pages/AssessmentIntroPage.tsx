import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Clock,
  Compass,
  FileSpreadsheet,
  History,
  Info,
  Sparkles,
} from 'lucide-react';
import type {
  AssessmentMeta,
  AssessmentResultData,
  ClassLevel,
  Language,
  StudentAnswerAttempt,
} from '@/src/types/career';
import { ASSESSMENT_METAS, type AssessmentFocusCategory } from '@/src/data/assessmentsData';
import { SCORING_FORMULA_DOCS } from '@/src/lib/scoringEngine';
import { getStudentAssessmentHistory } from '@/src/services/dataService';
import { t } from '@/src/i18n/translations';

interface AssessmentIntroPageProps {
  lang: Language;
  studentUid?: string;
  classLevel: ClassLevel;
  totalQuestions: number;
  attempt: StudentAnswerAttempt | null;
  activeSubTab?: string;
  onSelectSubTab?: (tab: string) => void;
  onStartOrResume: (focus?: AssessmentFocusCategory) => void;
  onViewResults?: () => void;
  onBack: () => void;
}

const SUB_TABS = [
  { id: 'overview', en: 'Overview', te: 'సారాంశం', icon: ClipboardCheck },
  { id: 'interest', en: 'Interest Assessment', te: 'ఆసక్తి అన్వేషణ', icon: Compass },
  { id: 'aptitude', en: 'Aptitude Exploration', te: 'ఆప్టిట్యూడ్', icon: Sparkles },
  { id: 'subjects', en: 'Subject Preferences', te: 'విషయ ప్రాధాన్యతలు', icon: BookOpen },
  { id: 'history', en: 'Assessment History', te: 'గత చరిత్ర', icon: History },
];

export function AssessmentIntroPage({
  lang,
  studentUid,
  classLevel,
  totalQuestions,
  attempt,
  activeSubTab = 'overview',
  onSelectSubTab,
  onStartOrResume,
  onViewResults,
  onBack,
}: AssessmentIntroPageProps) {
  const meta: AssessmentMeta = ASSESSMENT_METAS[classLevel];
  const answeredCount = attempt ? Object.keys(attempt.answers || {}).length : 0;
  const [showFormula, setShowFormula] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyItems, setHistoryItems] = useState<AssessmentResultData[]>([]);

  useEffect(() => {
    if (activeSubTab !== 'history' || !studentUid) return;
    let active = true;
    setHistoryLoading(true);
    setHistoryError(null);
    getStudentAssessmentHistory(studentUid)
      .then((rows) => {
        if (active) setHistoryItems(rows);
      })
      .catch((err) => {
        if (active) {
          setHistoryError(
            err instanceof Error
              ? err.message
              : lang === 'te'
                ? 'గత అసెస్‌మెంట్ చరిత్రను లోడ్ చేయలేకపోయాము.'
                : 'Unable to load assessment history.'
          );
        }
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeSubTab, studentUid, lang]);

  const currentFocus: AssessmentFocusCategory =
    activeSubTab === 'interest' || activeSubTab === 'aptitude' || activeSubTab === 'subjects'
      ? activeSubTab
      : 'all';

  const focusMeta: Record<
    AssessmentFocusCategory,
    { titleEn: string; titleTe: string; descEn: string; descTe: string }
  > = {
    all: {
      titleEn: meta.titleEn,
      titleTe: meta.titleTe,
      descEn: meta.descriptionEn,
      descTe: meta.descriptionTe,
    },
    interest: {
      titleEn: `Class ${classLevel} — Interest & Work Style Discovery`,
      titleTe: `తరగతి ${classLevel} — ఆసక్తి & పని విధానం అన్వేషణ`,
      descEn:
        'Focuses on curiosity themes, creativity, work style, and learning preferences to map broad career domains.',
      descTe:
        'మీ సహజ ఆసక్తులు, సృజనాత్మకత, పని శైలి మరియు అభ్యాస ప్రాధాన్యతలపై దృష్టి పెడుతుంది.',
    },
    aptitude: {
      titleEn: `Class ${classLevel} — Aptitude & Reasoning Exploration`,
      titleTe: `తరగతి ${classLevel} — ఆప్టిట్యూడ్ & తార్కిక అన్వేషణ`,
      descEn:
        'Low-pressure scenarios exploring logical reasoning, numerical thinking, verbal communication, and problem solving.',
      descTe:
        'తార్కిక ఆలోచన, సంఖ్యాత్మక నైపుణ్యం, భాషా స్పష్టత మరియు సమస్య పరిష్కార శైలిని ఒత్తిడి లేకుండా అన్వేషిస్తుంది.',
    },
    subjects: {
      titleEn: `Class ${classLevel} — Subject & Stream Preferences`,
      titleTe: `తరగతి ${classLevel} — విషయ & స్ట్రీమ్ ప్రాధాన్యతలు`,
      descEn:
        'Explores how you feel about Mathematics, Science, Commerce, Humanities, and hands-on lab/vocational work before Class 11.',
      descTe:
        '11వ తరగతికి ముందు గణితం, సైన్స్, కామర్స్, హ్యుమానిటీస్ మరియు ప్రాక్టికల్ నైపుణ్యాలపై మీ ఆసక్తిని అన్వేషిస్తుంది.',
    },
  };

  const formulaDoc = SCORING_FORMULA_DOCS[lang];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Sub-navigation Tabs */}
      {onSelectSubTab && (
        <div className="app-tabs">
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id || (!activeSubTab && tab.id === 'overview');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSubTab(tab.id)}
                className={`app-tab ${active ? 'app-tab-active' : ''}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{lang === 'te' ? tab.te : tab.en}</span>
              </button>
            );
          })}
        </div>
      )}

      {activeSubTab === 'history' ? (
        <div className="saas-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="page-title">
                {lang === 'te' ? 'నా అసెస్‌మెంట్ చరిత్ర' : 'Assessment History'}
              </h1>
              <p className="text-xs text-[#64748B] mt-1">
                {lang === 'te'
                  ? 'మీరు పూర్తి చేసిన మునుపటి అన్వేషణ స్నాప్‌షాట్‌లు.'
                  : 'Snapshots of your completed exploratory assessments over time.'}
              </p>
            </div>
            {onViewResults && historyItems.length > 0 && (
              <button
                type="button"
                onClick={onViewResults}
                className="btn-primary text-xs px-4 py-2"
              >
                {lang === 'te' ? 'తాజా నివేదిక చూడండి' : 'View Latest Report'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {historyLoading ? (
            <p className="text-sm text-[#64748B] py-6">{t(lang, 'loading')}</p>
          ) : historyError ? (
            <div className="app-alert app-alert-danger text-xs">
              {historyError}
            </div>
          ) : historyItems.length === 0 ? (
            <div className="app-subpanel p-8 text-center space-y-3">
              <FileSpreadsheet className="w-8 h-8 text-[#64748B] mx-auto" />
              <p className="text-sm font-semibold text-[#1E293B]">
                {lang === 'te' ? 'ఇంకా పూర్తి చేసిన అసెస్‌మెంట్‌లు లేవు' : 'No completed assessments yet'}
              </p>
              <button
                type="button"
                onClick={() => onStartOrResume('all')}
                className="btn-primary text-xs px-4 py-2"
              >
                {t(lang, 'beginQuestions')}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {historyItems.map((item) => {
                const updatedSec = (item.updatedAt as { seconds?: number } | undefined)?.seconds;
                const dateLabel = updatedSec
                  ? new Date(updatedSec * 1000).toLocaleDateString()
                  : lang === 'te'
                    ? 'ఇటీవల'
                    : 'Recent';
                return (
                  <div
                    key={item.id || item.assessmentId}
                    className="app-subpanel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#1E293B]">
                        {lang === 'te' ? `తరగతి ${item.classLevel} అన్వేషణ` : `Class ${item.classLevel} Exploratory Assessment`}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {dateLabel} · {lang === 'te' ? 'కవరేజ్' : 'Coverage'}:{' '}
                        <span className="font-mono-num font-semibold text-[#1E293B]">{item.overallCoverage}%</span> ·{' '}
                        <span className="capitalize">{item.confidenceLevel}</span>
                      </p>
                    </div>
                    {onViewResults && (
                      <button
                        type="button"
                        onClick={onViewResults}
                        className="btn-outline text-xs px-3.5 py-2"
                      >
                        {lang === 'te' ? 'ఫలితాలు చూడండి' : 'Open Results'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="saas-card p-6 sm:p-8 space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#172554]">
              <span className="inline-flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-[#2563EB]" />
                {lang === 'te' ? `తరగతి ${classLevel} అన్వేషణ` : `Class ${classLevel} Discovery`}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-mono-num">
                {totalQuestions} {lang === 'te' ? 'ప్రశ్నలు' : 'Questions'}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1 text-[#64748B]">
                <Clock className="w-3.5 h-3.5" />
                {lang === 'te' ? 'సుమారు 10–12 నిమిషాలు' : '~10–12 mins (No timer)'}
              </span>
            </div>

            <h1 className="page-title">
              {lang === 'te' ? focusMeta[currentFocus].titleTe : focusMeta[currentFocus].titleEn}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              {lang === 'te' ? focusMeta[currentFocus].descTe : focusMeta[currentFocus].descEn}
            </p>
          </div>

          {/* Mandatory Sample Question & Non-Predictive Disclaimer */}
          <div className="app-alert app-alert-warning">
            <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold">
                {lang === 'te' ? 'నిపుణుల సమీక్షకు సూచించిన నమూనా ప్రశ్నలు' : 'Sample Assessment — Marked for Expert Review'}
              </p>
              <p className="leading-relaxed text-xs sm:text-sm">{t(lang, 'assessmentSampleNotice')}</p>
            </div>
          </div>

          {/* 9 Dimensions Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#1E293B]">
                {lang === 'te' ? 'కొలవబడే 9 అంశాలు' : '9 Exploration Dimensions Covered'}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormula((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                <Calculator className="w-3.5 h-3.5" />
                {showFormula
                  ? lang === 'te'
                    ? 'సూత్రాన్ని దాచండి'
                    : 'Hide Scoring Formula'
                  : lang === 'te'
                    ? 'స్కోరింగ్ ఎలా పనిచేస్తుంది?'
                    : 'How Scoring Works'}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-[#1E293B]">
              {[
                { en: 'Interest Discovery', te: 'ఆసక్తి అన్వేషణ' },
                { en: 'Subject Preferences', te: 'విషయ ప్రాధాన్యతలు' },
                { en: 'Logical Reasoning', te: 'తార్కిక ఆలోచన' },
                { en: 'Numerical Reasoning', te: 'సంఖ్యాత్మక ఆలోచన' },
                { en: 'Verbal Communication', te: 'భాషా నైపుణ్యం' },
                { en: 'Creativity & Design', te: 'సృజనాత్మకత' },
                { en: 'Problem Solving', te: 'సమస్య పరిష్కారం' },
                { en: 'Work Style', te: 'పని విధానం' },
                { en: 'Learning Preferences', te: 'అభ్యాస ప్రాధాన్యతలు' },
              ].map((d) => (
                <div key={d.en} className="app-subpanel p-3 font-medium">
                  {lang === 'te' ? d.te : d.en}
                </div>
              ))}
            </div>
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

          <div className="app-alert app-alert-info text-xs">
            <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {lang === 'te'
                ? 'మీరు ఎప్పుడైనా "సేవ్ చేసి తర్వాత కొనసాగించండి" నొక్కి ఆపవచ్చు. మీ పురోగతి ఆటోసేవ్ అవుతుంది.'
                : 'Every step autosaves to your account. You can pause and resume anytime from your Student Dashboard with zero time pressure.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="btn-outline"
            >
              {t(lang, 'back')}
            </button>
            <button
              type="button"
              onClick={() => onStartOrResume(currentFocus)}
              className="btn-primary px-6 py-3"
            >
              {answeredCount > 0 && attempt?.status !== 'completed'
                ? t(lang, 'resumeAssessment')
                : currentFocus === 'all'
                  ? t(lang, 'beginQuestions')
                  : lang === 'te'
                    ? 'ఈ విభాగాన్ని ప్రారంభించండి'
                    : 'Start Focused Questions'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
