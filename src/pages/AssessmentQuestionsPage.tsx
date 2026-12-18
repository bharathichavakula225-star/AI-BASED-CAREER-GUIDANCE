import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CloudCheck,
  Save,
  Sparkles,
} from 'lucide-react';
import type {
  AssessmentQuestion,
  ClassLevel,
  Language,
  StudentAnswerAttempt,
} from '@/src/types/career';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { useToast } from '@/src/components/ToastContext';
import { formatUserFacingFirebaseError } from '@/src/lib/firestoreError';
import { t } from '@/src/i18n/translations';

interface AssessmentQuestionsPageProps {
  lang: Language;
  classLevel: ClassLevel;
  questions: AssessmentQuestion[];
  initialAttempt: StudentAnswerAttempt | null;
  onSaveProgress: (index: number, answers: Record<string, string>, status: 'in_progress' | 'completed') => Promise<void>;
  onSubmitComplete: (answers: Record<string, string>) => Promise<void>;
  onExitToDashboard: () => void;
}

const DIMENSION_TITLES: Record<string, { en: string; te: string }> = {
  interest: { en: 'Interest Discovery', te: 'ఆసక్తి అన్వేషణ' },
  subject_preference: { en: 'Subject Preferences', te: 'విషయ ప్రాధాన్యతలు' },
  logical: { en: 'Logical Reasoning', te: 'తార్కిక ఆలోచన' },
  numerical: { en: 'Numerical Reasoning', te: 'సంఖ్యాత్మక ఆలోచన' },
  verbal: { en: 'Verbal Communication', te: 'భాషా నైపుణ్యం' },
  creativity: { en: 'Creativity & Design', te: 'సృజనాత్మకత' },
  problem_solving: { en: 'Problem Solving', te: 'సమస్య పరిష్కారం' },
  work_style: { en: 'Work Style Preferences', te: 'పని విధానం' },
  learning_preferences: { en: 'Learning Preferences', te: 'అభ్యాస ప్రాధాన్యతలు' },
};

export function AssessmentQuestionsPage({
  lang,
  classLevel,
  questions,
  initialAttempt,
  onSaveProgress,
  onSubmitComplete,
  onExitToDashboard,
}: AssessmentQuestionsPageProps) {
  const { showToast } = useToast();
  const activeQuestions = questions.filter((q) => q.isActive);
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const idx = initialAttempt?.currentQuestionIndex ?? 0;
    return Math.min(Math.max(0, idx), Math.max(0, activeQuestions.length - 1));
  });
  const [answers, setAnswers] = useState<Record<string, string>>(
    initialAttempt?.answers || {}
  );
  const [saving, setSaving] = useState(false);
  const [autosaveState, setAutosaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [completedTransition, setCompletedTransition] = useState(false);

  if (activeQuestions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-4">
        <p className="text-[#64748B]">No active questions found for Class {classLevel}.</p>
        <button
          type="button"
          onClick={onExitToDashboard}
          className="btn-primary"
        >
          {t(lang, 'back')}
        </button>
      </div>
    );
  }

  if (completedTransition) {
    return (
      <div className="max-w-xl mx-auto py-16">
        <div className="saas-card p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-[10px] bg-emerald-50 border border-emerald-200 text-[#16A34A] flex items-center justify-center mx-auto">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-[#1E293B]">
            {lang === 'te' ? 'మీ అన్వేషణ నివేదిక సిద్ధమవుతోంది!' : 'Generating Your Exploratory Report...'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {lang === 'te'
              ? 'మీ 9-అంశాల స్కోర్లు మరియు వివరణాత్మక కెరీర్ సూచనలు లెక్కించబడుతున్నాయి.'
              : 'Computing normalized 0–100 scores across 9 dimensions and transparent career matches.'}
          </p>
        </div>
      </div>
    );
  }

  const currentQ = activeQuestions[currentIndex];
  const answeredCount = activeQuestions.filter((q) => Boolean(answers[q.id])).length;
  const progressPct = Math.round((answeredCount / activeQuestions.length) * 100);
  const dimLabel = DIMENSION_TITLES[currentQ.dimension]?.[lang] || currentQ.dimension;

  const triggerAutosave = async (targetIndex: number, nextAnswers: Record<string, string>) => {
    setAutosaveState('saving');
    try {
      await onSaveProgress(targetIndex, nextAnswers, 'in_progress');
      setAutosaveState('saved');
    } catch {
      setAutosaveState('idle');
    }
  };

  const selectOption = (optionId: string) => {
    setErrorMsg('');
    const nextAnswers = { ...answers, [currentQ.id]: optionId };
    setAnswers(nextAnswers);
    void triggerAutosave(currentIndex, nextAnswers);
  };

  const handleNext = () => {
    if (!answers[currentQ.id]) {
      setErrorMsg(
        lang === 'te'
          ? 'తదుపరి ప్రశ్నకు వెళ్లే ముందు దయచేసి ఒక ఎంపికను ఎంచుకోండి.'
          : 'Please choose an option before moving to the next question.'
      );
      return;
    }
    const nextIdx = Math.min(activeQuestions.length - 1, currentIndex + 1);
    setCurrentIndex(nextIdx);
    void triggerAutosave(nextIdx, answers);
  };

  const handlePrevious = () => {
    setErrorMsg('');
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleSaveAndExit = async () => {
    setSaving(true);
    setErrorMsg('');
    try {
      await onSaveProgress(currentIndex, answers, 'in_progress');
      showToast(lang === 'te' ? 'పురోగతి సేవ్ చేయబడింది.' : 'Progress saved. Resume anytime.', 'success');
      onExitToDashboard();
    } catch (err) {
      setErrorMsg(formatUserFacingFirebaseError(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const handleRequestSubmit = () => {
    if (!answers[currentQ.id]) {
      setErrorMsg(
        lang === 'te'
          ? 'సమర్పించే ముందు దయచేసి ప్రస్తుత ప్రశ్నకు సమాధానం ఇవ్వండి.'
          : 'Please answer the current question before submitting.'
      );
      return;
    }
    if (answeredCount < Math.ceil(activeQuestions.length * 0.5)) {
      setErrorMsg(
        lang === 'te'
          ? 'అర్థవంతమైన నివేదిక కోసం కనీసం సగం ప్రశ్నలకు సమాధానం ఇవ్వండి.'
          : 'Please answer at least 50% of questions so we can compute a meaningful exploratory profile.'
      );
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    setSaving(true);
    setErrorMsg('');
    try {
      setConfirmOpen(false);
      setCompletedTransition(true);
      await onSubmitComplete(answers);
      showToast(lang === 'te' ? 'అన్వేషణ నివేదిక సిద్ధమైంది!' : 'Exploration report generated!', 'success');
    } catch (err) {
      setCompletedTransition(false);
      setErrorMsg(formatUserFacingFirebaseError(err, lang));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Distraction-Free Progress Header */}
      <div className="saas-card p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>
            {lang === 'te' ? `తరగతి ${classLevel} అసెస్‌మెంట్` : `Class ${classLevel} Assessment`} ·{' '}
            <span className="font-semibold text-[#172554]">{dimLabel}</span> ·{' '}
            {lang === 'te' ? 'నమూనా అంశం (నిపుణుల సమీక్షకు)' : 'Sample Item'}
          </span>

          <div className="flex items-center gap-3">
            {autosaveState === 'saving' && (
              <span className="text-[11px] text-[#64748B]">
                {lang === 'te' ? 'సేవ్ అవుతోంది...' : 'Autosaving...'}
              </span>
            )}
            {autosaveState === 'saved' && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#16A34A] font-medium">
                <CloudCheck className="w-3.5 h-3.5" />
                {lang === 'te' ? 'సేవ్ చేయబడింది' : 'Saved'}
              </span>
            )}
            <span className="font-mono-num font-bold text-[#172554]">
              {currentIndex + 1} / {activeQuestions.length} ({progressPct}%)
            </span>
          </div>
        </div>

        <div className="app-progress-track">
          <div
            className="app-progress-fill"
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>

        {/* Question Jump Strip */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {activeQuestions.map((q, idx) => {
            const isAnswered = Boolean(answers[q.id]);
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setCurrentIndex(idx);
                }}
                className={`w-7 h-7 rounded-[8px] font-mono-num text-xs font-semibold transition-colors ${
                  isCurrent
                    ? 'bg-[#172554] text-white shadow-xs'
                    : isAnswered
                      ? 'bg-blue-50 text-[#172554] border border-blue-200'
                      : 'bg-[#F5F7FB] text-[#64748B] border border-[#E2E8F0] hover:border-slate-300'
                }`}
                aria-label={`Question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Single-Question Card */}
      <div className="saas-card p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#2563EB]">
            {lang === 'te' ? `ప్రశ్న ${currentIndex + 1}` : `Question ${currentIndex + 1}`} · {dimLabel} ·{' '}
            {currentQ.questionType === 'scenario'
              ? lang === 'te' ? 'సన్నివేశం' : 'Scenario'
              : currentQ.questionType === 'rating'
                ? lang === 'te' ? 'రేటింగ్ స్కేల్' : 'Rating Scale'
                : 'MCQ'}
          </p>
          <h1 className="text-lg sm:text-xl font-bold text-[#1E293B] leading-snug">
            {lang === 'te' ? currentQ.promptTe : currentQ.promptEn}
          </h1>
        </div>

        {errorMsg && (
          <div className="app-alert app-alert-danger text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="space-y-3" role="radiogroup" aria-label="Answer options">
          {currentQ.options.map((opt) => {
            const selected = answers[currentQ.id] === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => selectOption(opt.id)}
                className={`btn-press w-full text-left p-4 rounded-[10px] border transition-all flex items-start gap-3.5 ${
                  selected
                    ? 'border-[#2563EB] bg-blue-50/70 text-[#1E293B] shadow-xs'
                    : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:border-[#2563EB] hover:bg-[#F5F7FB]'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    selected ? 'border-[#2563EB] bg-[#2563EB]' : 'border-slate-400'
                  }`}
                >
                  {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </span>
                <span className="text-sm leading-relaxed font-medium">
                  {lang === 'te' ? opt.labelTe : opt.labelEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Navigation Controls */}
        <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentIndex === 0 || saving}
              className="btn-outline"
            >
              <ArrowLeft className="w-4 h-4" />
              {t(lang, 'previous')}
            </button>
            <button
              type="button"
              onClick={handleSaveAndExit}
              disabled={saving}
              className="btn-secondary"
            >
              <Save className="w-4 h-4" />
              {t(lang, 'saveAndExit')}
            </button>
          </div>

          {currentIndex < activeQuestions.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={saving}
              className="btn-primary px-5 py-2.5"
            >
              {t(lang, 'next')}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRequestSubmit}
              disabled={saving}
              className="btn-press inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#16A34A] rounded-[8px] hover:bg-[#15803D] disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              {saving ? t(lang, 'loading') : t(lang, 'submitAssessment')}
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={lang === 'te' ? 'అసెస్‌మెంట్ సమర్పించాలా?' : 'Generate Exploratory Report?'}
        description={
          lang === 'te'
            ? `మీరు ${answeredCount}/${activeQuestions.length} ప్రశ్నలకు సమాధానం ఇచ్చారు. సమర్పించిన తర్వాత మీ 9-అంశాల అన్వేషణ నివేదిక తయారవుతుంది.`
            : `You have answered ${answeredCount} of ${activeQuestions.length} questions. Confirm to generate your exploratory report (you can still retake or adjust anytime).`
        }
        confirmLabel={t(lang, 'submitAssessment')}
        cancelLabel={t(lang, 'back')}
        loading={saving}
        onConfirm={() => void handleConfirmSubmit()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
