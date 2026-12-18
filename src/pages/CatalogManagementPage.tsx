import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ClipboardCheck,
  Lock,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  AssessmentQuestion,
  CareerRecord,
  ClassLevel,
  DimensionKey,
  EducationPathRecord,
  Language,
  UserAccountData,
} from '@/src/types/career';
import {
  deleteCareerOverride,
  upsertCareerRecord,
  upsertEducationPath,
  upsertQuestionRecord,
} from '@/src/services/dataService';
import { ASSESSMENT_METAS } from '@/src/data/assessmentsData';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface CatalogManagementPageProps {
  lang: Language;
  userAccount: UserAccountData | null;
  careers: CareerRecord[];
  questionsClass9: AssessmentQuestion[];
  questionsClass10: AssessmentQuestion[];
  educationPaths: EducationPathRecord[];
  activeSubTab?: string;
  onSelectSubTab?: (tab: string) => void;
  onRefreshCatalog: () => Promise<void>;
  onBack: () => void;
}

type CatalogSection = 'assessments' | 'careers' | 'questions' | 'streams';

export function CatalogManagementPage({
  lang,
  userAccount,
  careers,
  questionsClass9,
  questionsClass10,
  educationPaths,
  activeSubTab = 'careers',
  onSelectSubTab,
  onRefreshCatalog,
  onBack,
}: CatalogManagementPageProps) {
  const { showToast } = useToast();
  const [section, setSection] = useState<CatalogSection>(
    (['assessments', 'careers', 'questions', 'streams'].includes(activeSubTab)
      ? activeSubTab
      : 'careers') as CatalogSection
  );
  const [search, setSearch] = useState('');
  const [questionClassFilter, setQuestionClassFilter] = useState<ClassLevel>('10');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Add/Edit Career Form
  const [careerFormOpen, setCareerFormOpen] = useState(false);
  const [newCareerTitleEn, setNewCareerTitleEn] = useState('');
  const [newCareerTitleTe, setNewCareerTitleTe] = useState('');
  const [newCareerCategory, setNewCareerCategory] = useState('Technology');
  const [newCareerSummaryEn, setNewCareerSummaryEn] = useState('');
  const [newCareerPaths, setNewCareerPaths] = useState('MPC, Polytechnic');
  const [newCareerSourceUrl, setNewCareerSourceUrl] = useState('https://www.ncs.gov.in/');

  // Add Question Form
  const [questionFormOpen, setQuestionFormOpen] = useState(false);
  const [newQPromptEn, setNewQPromptEn] = useState('');
  const [newQPromptTe, setNewQPromptTe] = useState('');
  const [newQDim, setNewQDim] = useState<DimensionKey>('interest');
  const [newQType, setNewQType] = useState<'mcq' | 'scenario' | 'rating'>('scenario');

  useEffect(() => {
    if (['assessments', 'careers', 'questions', 'streams'].includes(activeSubTab)) {
      setSection(activeSubTab as CatalogSection);
      setPage(1);
    }
  }, [activeSubTab]);

  const changeSection = (next: CatalogSection) => {
    setSection(next);
    setPage(1);
    onSelectSubTab?.(next);
  };

  const isAdmin = userAccount?.role === 'admin';

  const filteredCareers = useMemo(() => {
    const q = search.toLowerCase();
    return careers.filter(
      (c) =>
        !q ||
        c.titleEn.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [careers, search]);

  const activeQuestions = questionClassFilter === '9' ? questionsClass9 : questionsClass10;
  const filteredQuestions = useMemo(() => {
    const q = search.toLowerCase();
    return activeQuestions.filter(
      (item) =>
        !q ||
        item.promptEn.toLowerCase().includes(q) ||
        item.dimension.toLowerCase().includes(q)
    );
  }, [activeQuestions, search]);

  const pagedCareers = filteredCareers.slice((page - 1) * pageSize, page * pageSize);
  const pagedQuestions = filteredQuestions.slice((page - 1) * pageSize, page * pageSize);

  const handleAddCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAccount || !newCareerTitleEn.trim() || !newCareerSummaryEn.trim()) {
      setErrorMsg('Please enter English title and summary.');
      return;
    }
    setErrorMsg('');
    try {
      const id = newCareerTitleEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 50);

      await upsertCareerRecord(
        {
          id: id || `career-${Date.now()}`,
          titleEn: newCareerTitleEn.trim(),
          titleTe: newCareerTitleTe.trim() || newCareerTitleEn.trim(),
          category: newCareerCategory,
          categoryTe: newCareerCategory,
          summaryEn: newCareerSummaryEn.trim(),
          summaryTe: newCareerSummaryEn.trim(),
          responsibilitiesEn: ['Research, learn core tools, and collaborate with mentors'],
          responsibilitiesTe: ['మెంటార్లతో కలిసి ప్రాథమిక నైపుణ్యాలు నేర్చుకోవడం'],
          skills: [
            {
              id: `${id}_s1`,
              careerId: id,
              skillNameEn: 'Foundational Literacy',
              skillNameTe: 'ప్రాథమిక అవగాహన',
              skillType: 'core',
            },
          ],
          helpfulSubjects: ['Mathematics', 'Science', 'English'],
          afterClass10Paths: newCareerPaths.split(',').map((s) => s.trim()).filter(Boolean),
          vocationalAlternativesEn: ['Check NSQF / Skill India alternatives'],
          vocationalAlternativesTe: ['NSQF / స్కిల్ ఇండియా ప్రత్యామ్నాయాలు'],
          relevantCoursesEn: ['Verify accredited degree/diploma programs'],
          relevantCoursesTe: ['గుర్తింపు పొందిన డిగ్రీ/డిప్లొమా కోర్సులు'],
          eligibilityNotesEn: 'Institutional eligibility varies by state and university; verify official notifications.',
          eligibilityNotesTe: 'సంస్థ నియమాలను అధికారిక పోర్టల్‌లో తనిఖీ చేయండి.',
          approxDurationEn: 'Varies by pathway (verify locally)',
          approxDurationTe: 'మార్గాన్ని బట్టి మారుతుంది',
          resources: [{ label: 'National Career Service', url: newCareerSourceUrl }],
          verificationStatus: 'requires_institution_verification',
          sourceUrl: newCareerSourceUrl,
          lastVerifiedDate: new Date().toISOString().slice(0, 10),
          isActive: true,
          dimensionProfile: {
            interest: 80,
            subject_preference: 78,
            logical: 78,
            numerical: 75,
            verbal: 76,
            creativity: 76,
            problem_solving: 82,
            work_style: 80,
            learning_preferences: 78,
          },
          interestTags: [newCareerCategory.toLowerCase()],
          workStyleTags: ['teamwork', 'problem_solving'],
        },
        userAccount.uid
      );
      setCareerFormOpen(false);
      setNewCareerTitleEn('');
      setNewCareerTitleTe('');
      setNewCareerSummaryEn('');
      showToast('Career record saved to Firestore.', 'success');
      await onRefreshCatalog();
    } catch (err) {
      const msg = err instanceof Error ? err.message : t(lang, 'errorGeneric');
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAccount || !newQPromptEn.trim()) {
      setErrorMsg('Please enter the question prompt.');
      return;
    }
    setErrorMsg('');
    try {
      const qId = `c${questionClassFilter}_custom_${Date.now()}`;
      await upsertQuestionRecord(
        {
          id: qId,
          assessmentId: questionClassFilter === '9' ? 'class9_exploratory_v1' : 'class10_exploratory_v1',
          classLevel: questionClassFilter,
          dimension: newQDim,
          questionType: newQType,
          promptEn: newQPromptEn.trim(),
          promptTe: newQPromptTe.trim() || newQPromptEn.trim(),
          expertReviewStatus: 'sample_pending_review',
          orderIndex: activeQuestions.length + 1,
          isActive: true,
          options: [
            { id: `${qId}_1`, labelEn: 'Strongly agree / Interested', labelTe: 'చాలా ఆసక్తి', scoreValue: 95, dimensionTag: newQDim, orderIndex: 1 },
            { id: `${qId}_2`, labelEn: 'Moderately interested', labelTe: 'మధ్యస్థ ఆసక్తి', scoreValue: 65, dimensionTag: newQDim, orderIndex: 2 },
            { id: `${qId}_3`, labelEn: 'Slightly interested', labelTe: 'కొద్దిగా ఆసక్తి', scoreValue: 35, dimensionTag: newQDim, orderIndex: 3 },
          ],
        },
        userAccount.uid
      );
      setQuestionFormOpen(false);
      setNewQPromptEn('');
      setNewQPromptTe('');
      showToast('Question saved to Firestore question bank.', 'success');
      await onRefreshCatalog();
    } catch (err) {
      const msg = err instanceof Error ? err.message : t(lang, 'errorGeneric');
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  const handleConfirmDeleteCareer = async () => {
    if (!userAccount || !confirmDeleteId) return;
    setDeleting(true);
    try {
      await deleteCareerOverride(confirmDeleteId, userAccount.uid);
      setConfirmDeleteId(null);
      showToast('Firestore career override deleted.', 'success');
      await onRefreshCatalog();
    } catch (err) {
      const msg = err instanceof Error ? err.message : t(lang, 'errorGeneric');
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleVerifyPathDate = async (p: EducationPathRecord) => {
    if (!userAccount) return;
    try {
      await upsertEducationPath(
        {
          ...p,
          lastVerifiedDate: new Date().toISOString().slice(0, 10),
        },
        userAccount.uid
      );
      showToast(`Updated verification timestamp for ${p.code}.`, 'success');
      await onRefreshCatalog();
    } catch (err) {
      const msg = err instanceof Error ? err.message : t(lang, 'errorGeneric');
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="saas-card p-8 text-center space-y-3">
          <Lock className="w-8 h-8 text-[#D97706] mx-auto" />
          <h1 className="text-xl font-bold text-[#1E293B]">Catalog Management</h1>
          <p className="text-sm text-[#64748B]">
            Only administrators can manage careers, question banks, and pathways.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#1E293B]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin Overview</span>
          </button>
          <h1 className="page-title">
            Assessment, Career & Pathway Catalog
          </h1>
        </div>
      </div>

      {errorMsg && (
        <div className="app-alert app-alert-danger text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="app-tabs">
          {(
            [
              { id: 'assessments', label: 'Assessments (2)' },
              { id: 'questions', label: 'Question Bank' },
              { id: 'careers', label: `Careers (${careers.length})` },
              { id: 'streams', label: `Education Paths (${educationPaths.length})` },
            ] as const
          ).map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => changeSection(tItem.id)}
              className={`app-tab ${section === tItem.id ? 'app-tab-active' : ''}`}
            >
              {tItem.label}
            </button>
          ))}
        </div>

        {(section === 'careers' || section === 'questions') && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Filter records..."
              className="app-input pl-9 text-xs bg-white"
            />
          </div>
        )}
      </div>

      {/* Assessment Metadata Management */}
      {section === 'assessments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(['9', '10'] as const).map((cls) => {
            const meta = ASSESSMENT_METAS[cls];
            const qCount = cls === '9' ? questionsClass9.length : questionsClass10.length;
            return (
              <div key={meta.id} className="saas-card p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-[8px] bg-blue-50 text-[#2563EB] flex items-center justify-center">
                      <ClipboardCheck className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-xs font-mono-num text-[#2563EB] font-semibold">
                        CLASS {meta.classLevel} · {meta.id}
                      </p>
                      <h2 className="text-base font-bold text-[#1E293B]">{meta.titleEn}</h2>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#16A34A]">
                    {meta.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed">{meta.descriptionEn}</p>
                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <span className="font-mono-num text-[#1E293B] font-medium">
                    {qCount} questions loaded
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuestionClassFilter(cls);
                      changeSection('questions');
                    }}
                    className="font-semibold text-[#2563EB] hover:underline"
                  >
                    Manage Question Bank →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Careers Management */}
      {section === 'careers' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setCareerFormOpen((v) => !v)}
            className="btn-primary text-xs px-4 py-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Career Record</span>
          </button>

          {careerFormOpen && (
            <form onSubmit={handleAddCareer} className="saas-card p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Title (English) *"
                  value={newCareerTitleEn}
                  onChange={(e) => setNewCareerTitleEn(e.target.value)}
                  className="app-input"
                  required
                />
                <input
                  type="text"
                  placeholder="Title (Telugu)"
                  value={newCareerTitleTe}
                  onChange={(e) => setNewCareerTitleTe(e.target.value)}
                  className="app-input"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newCareerCategory}
                  onChange={(e) => setNewCareerCategory(e.target.value)}
                  className="app-input"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Verified summary *"
                value={newCareerSummaryEn}
                onChange={(e) => setNewCareerSummaryEn(e.target.value)}
                className="app-textarea"
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="After Class 10 paths (comma separated)"
                  value={newCareerPaths}
                  onChange={(e) => setNewCareerPaths(e.target.value)}
                  className="app-input"
                />
                <input
                  type="url"
                  placeholder="Verification Source URL"
                  value={newCareerSourceUrl}
                  onChange={(e) => setNewCareerSourceUrl(e.target.value)}
                  className="app-input"
                />
              </div>
              <button
                type="submit"
                className="btn-press px-4 py-2 text-xs font-semibold text-white bg-[#16A34A] rounded-[8px] hover:bg-[#15803D]"
              >
                Save Career Record
              </button>
            </form>
          )}

          <div className="saas-card p-6 space-y-4">
            <div className="app-table-wrap">
              <table className="app-table">
                <thead>
                  <tr>
                    <th>Career Title</th>
                    <th>Category</th>
                    <th>Verification Status</th>
                    <th>Last Verified</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedCareers.map((c) => (
                    <tr key={c.id}>
                      <td className="font-medium text-[#1E293B]">{c.titleEn}</td>
                      <td className="text-[#64748B]">{c.category}</td>
                      <td className="text-[#64748B]">{c.verificationStatus}</td>
                      <td className="font-mono-num">{c.lastVerifiedDate}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(c.id)}
                          className="inline-flex items-center gap-1 text-[#DC2626] hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Override</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between items-center text-xs text-[#64748B]">
              <span className="font-mono-num">
                Page {page} of {Math.max(1, Math.ceil(filteredCareers.length / pageSize))}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn-outline text-xs px-3 py-1"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page * pageSize >= filteredCareers.length}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-outline text-xs px-3 py-1"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Questions Management */}
      {section === 'questions' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {(['9', '10'] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => {
                    setQuestionClassFilter(cls);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-[8px] border transition-colors ${
                    questionClassFilter === cls
                      ? 'bg-[#172554] text-white border-[#172554]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#1E293B]'
                  }`}
                >
                  Class {cls} Bank
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setQuestionFormOpen((v) => !v)}
              className="btn-primary text-xs px-4 py-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Question</span>
            </button>
          </div>

          {questionFormOpen && (
            <form onSubmit={handleAddQuestion} className="saas-card p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <select
                  value={newQDim}
                  onChange={(e) => setNewQDim(e.target.value as DimensionKey)}
                  className="app-select"
                >
                  <option value="interest">Interest</option>
                  <option value="subject_preference">Subject Preference</option>
                  <option value="logical">Logical Reasoning</option>
                  <option value="numerical">Numerical Reasoning</option>
                  <option value="verbal">Verbal Reasoning</option>
                  <option value="creativity">Creativity</option>
                  <option value="problem_solving">Problem Solving</option>
                  <option value="work_style">Work Style</option>
                  <option value="learning_preferences">Learning Preferences</option>
                </select>
                <select
                  value={newQType}
                  onChange={(e) => setNewQType(e.target.value as 'mcq' | 'scenario' | 'rating')}
                  className="app-select"
                >
                  <option value="scenario">Scenario-based</option>
                  <option value="mcq">Multiple Choice</option>
                  <option value="rating">Rating Scale</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Question prompt (English) *"
                value={newQPromptEn}
                onChange={(e) => setNewQPromptEn(e.target.value)}
                className="app-input"
                required
              />
              <input
                type="text"
                placeholder="Question prompt (Telugu)"
                value={newQPromptTe}
                onChange={(e) => setNewQPromptTe(e.target.value)}
                className="app-input"
              />
              <button
                type="submit"
                className="btn-press px-4 py-2 text-xs font-semibold text-white bg-[#16A34A] rounded-[8px] hover:bg-[#15803D]"
              >
                Save Question
              </button>
            </form>
          )}

          <div className="saas-card p-6 space-y-3">
            {pagedQuestions.map((q) => (
              <div key={q.id} className="app-subpanel p-4 space-y-1">
                <p className="text-xs text-[#64748B]">
                  Class {q.classLevel} · {q.dimension} · {q.questionType} · {q.expertReviewStatus}
                </p>
                <p className="text-sm font-medium text-[#1E293B]">{q.promptEn}</p>
                <p className="text-xs text-[#64748B]">{q.promptTe}</p>
              </div>
            ))}
            <div className="flex justify-between items-center pt-2 text-xs text-[#64748B]">
              <span className="font-mono-num">
                Page {page} of {Math.max(1, Math.ceil(filteredQuestions.length / pageSize))}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn-outline text-xs px-3 py-1"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page * pageSize >= filteredQuestions.length}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-outline text-xs px-3 py-1"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Streams Management */}
      {section === 'streams' && (
        <div className="saas-card p-6 space-y-3">
          {educationPaths.map((p) => (
            <div
              key={p.id}
              className="app-subpanel p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-[#1E293B]">
                  <span className="font-mono-num text-[#2563EB] mr-2">{p.code}</span>
                  {p.nameEn}
                </p>
                <p className="text-xs text-[#64748B] font-mono-num">
                  Last verified: {p.lastVerifiedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleVerifyPathDate(p)}
                className="btn-outline text-xs px-3.5 py-1.5 text-[#172554] hover:bg-blue-50"
              >
                Mark Verified Today
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete Firestore Career Override?"
        description="This removes any custom admin override for this career record from Firestore. Bundled default careers remain available."
        confirmLabel="Delete Override"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
        onConfirm={() => void handleConfirmDeleteCareer()}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
}
