import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Circle, Plus, Route, Save, Trash2 } from 'lucide-react';
import type {
  CareerRecord,
  ClassLevel,
  Language,
  RoadmapRecord,
  RoadmapStage,
  StudentProfileData,
} from '@/src/types/career';
import { buildDefaultRoadmapStages } from '@/src/lib/scoringEngine';
import { formatUserFacingFirebaseError } from '@/src/lib/firestoreError';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface CareerRoadmapPageProps {
  lang: Language;
  studentUid: string;
  profile: StudentProfileData | null;
  career: CareerRecord;
  existingRoadmap: RoadmapRecord | null;
  onSaveRoadmap: (roadmap: RoadmapRecord) => Promise<void>;
  onBack: () => void;
}

export function CareerRoadmapPage({
  lang,
  studentUid,
  profile,
  career,
  existingRoadmap,
  onSaveRoadmap,
  onBack,
}: CareerRoadmapPageProps) {
  const { showToast } = useToast();
  const classLevel: ClassLevel = profile?.classLevel || '10';
  const [title, setTitle] = useState(
    existingRoadmap?.title ||
      (lang === 'te' ? `${career.titleTe} — అన్వేషణ రోడ్‌మ్యాప్` : `${career.titleEn} — Exploration Roadmap`)
  );
  const [stages, setStages] = useState<RoadmapStage[]>(
    existingRoadmap?.stages && existingRoadmap.stages.length > 0
      ? existingRoadmap.stages
      : buildDefaultRoadmapStages(career, classLevel, lang)
  );
  const [alternateRoutes, setAlternateRoutes] = useState<string[]>(
    existingRoadmap?.alternateRoutes && existingRoadmap.alternateRoutes.length > 0
      ? existingRoadmap.alternateRoutes
      : lang === 'te'
        ? career.vocationalAlternativesTe
        : career.vocationalAlternativesEn
  );
  const [newActionByStage, setNewActionByStage] = useState<Record<string, string>>({});
  const [newAltRoute, setNewAltRoute] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(
      existingRoadmap?.title ||
        (lang === 'te' ? `${career.titleTe} — అన్వేషణ రోడ్‌మ్యాప్` : `${career.titleEn} — Exploration Roadmap`)
    );
    setStages(
      existingRoadmap?.stages && existingRoadmap.stages.length > 0
        ? existingRoadmap.stages
        : buildDefaultRoadmapStages(career, classLevel, lang)
    );
    setAlternateRoutes(
      existingRoadmap?.alternateRoutes && existingRoadmap.alternateRoutes.length > 0
        ? existingRoadmap.alternateRoutes
        : lang === 'te'
          ? career.vocationalAlternativesTe
          : career.vocationalAlternativesEn
    );
    setNewActionByStage({});
    setNewAltRoute('');
  }, [career.id, existingRoadmap?.id, classLevel, lang]);

  const completedStages = stages.filter((s) => s.completed).length;

  const toggleStageCompleted = (stageId: string) => {
    setStages((prev) =>
      prev.map((st) => (st.id === stageId ? { ...st, completed: !st.completed } : st))
    );
  };

  const addActionToStage = (stageId: string) => {
    const val = (newActionByStage[stageId] || '').trim();
    if (!val) return;
    setStages((prev) =>
      prev.map((st) =>
        st.id === stageId ? { ...st, actions: [...st.actions, val] } : st
      )
    );
    setNewActionByStage((prev) => ({ ...prev, [stageId]: '' }));
    showToast(lang === 'te' ? 'అడుగు జోడించబడింది.' : 'Action milestone added.', 'info');
  };

  const removeAction = (stageId: string, actionIdx: number) => {
    setStages((prev) =>
      prev.map((st) =>
        st.id === stageId
          ? { ...st, actions: st.actions.filter((_, i) => i !== actionIdx) }
          : st
      )
    );
  };

  const addAlternateRoute = () => {
    const val = newAltRoute.trim();
    if (!val || alternateRoutes.length >= 5) return;
    setAlternateRoutes((prev) => [...prev, val]);
    setNewAltRoute('');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveRoadmap({
        id: existingRoadmap?.id || `${studentUid}_${career.id}`,
        studentUid,
        careerId: career.id,
        title,
        stages,
        alternateRoutes,
      });
      showToast(
        lang === 'te' ? 'రోడ్‌మ్యాప్ సేవ్ చేయబడింది!' : 'Roadmap saved to your profile.',
        'success'
      );
    } catch (err) {
      showToast(formatUserFacingFirebaseError(err, lang), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#1E293B]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(lang, 'back')}</span>
          </button>
          <div className="flex items-center gap-2">
            <Route className="w-5 h-5 text-[#2563EB]" />
            <h1 className="page-title">
              {t(lang, 'roadmapTitle')}
            </h1>
          </div>
          <p className="text-xs text-[#64748B]">
            {lang === 'te'
              ? 'ఇది మార్చుకోగలిగే ప్రణాళిక మాత్రమే — మీరు కొత్త దశలు మరియు ప్రత్యామ్నాయ మార్గాలను జోడించవచ్చు.'
              : 'Flexible exploration guide — edit actions, check off milestones, and keep alternate pathways open.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono-num text-[#64748B]">
            {completedStages}/{stages.length} {lang === 'te' ? 'దశలు' : 'stages completed'}
          </span>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-primary px-5 py-2.5"
          >
            <Save className="w-4 h-4" />
            {saving ? t(lang, 'loading') : t(lang, 'saveRoadmap')}
          </button>
        </div>
      </div>

      {/* Editable Title */}
      <div className="saas-card p-5 space-y-2">
        <label htmlFor="roadmapTitleInput" className="block text-xs font-semibold text-[#64748B]">
          {lang === 'te' ? 'రోడ్‌మ్యాప్ శీర్షిక' : 'Roadmap Title'}
        </label>
        <input
          id="roadmapTitleInput"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
          className="app-input font-semibold"
        />
      </div>

      {/* Stages Timeline */}
      <div className="space-y-4">
        {stages.map((stage, idx) => (
          <div key={stage.id} className="saas-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleStageCompleted(stage.id)}
                  className="mt-0.5 text-[#172554] hover:text-[#2563EB]"
                  aria-label="Toggle stage completion"
                >
                  {stage.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400" />
                  )}
                </button>
                <div>
                  <p className="text-xs font-mono-num font-semibold text-[#2563EB]">
                    STAGE 0{idx + 1}
                  </p>
                  <h2 className="text-base font-bold text-[#1E293B]">
                    {lang === 'te' ? stage.titleTe || stage.titleEn : stage.titleEn}
                  </h2>
                </div>
              </div>
              <span
                className={`text-xs font-semibold ${
                  stage.completed ? 'text-[#16A34A]' : 'text-[#64748B]'
                }`}
              >
                {stage.completed
                  ? lang === 'te'
                    ? 'పూర్తయింది'
                    : 'Completed'
                  : lang === 'te'
                    ? 'ప్రగతిలో ఉంది'
                    : 'Planned'}
              </span>
            </div>

            <div className="space-y-2.5 pl-8">
              <p className="text-xs font-semibold text-[#64748B]">
                {lang === 'te' ? 'ఆచరణాత్మక అడుగులు' : 'Practical Actions'}
              </p>
              <ul className="space-y-1.5">
                {stage.actions.map((act, aIdx) => (
                  <li key={aIdx} className="flex items-start justify-between gap-2 text-sm text-[#1E293B]">
                    <span>· {act}</span>
                    <button
                      type="button"
                      onClick={() => removeAction(stage.id, aIdx)}
                      className="text-slate-400 hover:text-[#DC2626] p-1"
                      aria-label="Remove action"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newActionByStage[stage.id] || ''}
                  onChange={(e) =>
                    setNewActionByStage((prev) => ({ ...prev, [stage.id]: e.target.value }))
                  }
                  placeholder={lang === 'te' ? 'కొత్త అడుగు జోడించండి...' : 'Add a personal action or milestone...'}
                  className="app-input flex-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => addActionToStage(stage.id)}
                  className="btn-secondary text-xs px-3.5 py-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {lang === 'te' ? 'జోడించు' : 'Add'}
                </button>
              </div>

              {stage.resources.length > 0 && (
                <p className="text-xs text-[#64748B] pt-1">
                  {lang === 'te' ? 'వనరులు' : 'Resources'}: {stage.resources.join(' · ')}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Alternate Routes */}
      <div className="saas-card p-6 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">
          {lang === 'te' ? 'ప్రత్యామ్నాయ మార్గాలు (ఒకే మార్గం కాదు)' : 'Alternate Routes (Keeping Options Open)'}
        </h2>
        <ul className="list-disc pl-5 text-sm text-[#64748B] space-y-1.5">
          {alternateRoutes.map((route, i) => (
            <li key={i}>{route}</li>
          ))}
        </ul>
        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={newAltRoute}
            onChange={(e) => setNewAltRoute(e.target.value)}
            placeholder={lang === 'te' ? 'మరొక ప్రత్యామ్నాయ మార్గం...' : 'Add another backup or lateral route...'}
            className="app-input flex-1 text-xs"
          />
          <button
            type="button"
            onClick={addAlternateRoute}
            className="btn-secondary text-xs px-4 py-2"
          >
            {lang === 'te' ? 'జోడించు' : 'Add Route'}
          </button>
        </div>
      </div>
    </div>
  );
}
