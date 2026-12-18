import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  PieChart,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  AIUsageRecord,
  AssessmentResultData,
  AuditLogData,
  DimensionKey,
  GuardianConsentData,
  Language,
  ScoringWeights,
  StudentProfileData,
  UserAccountData,
  UserRole,
} from '@/src/types/career';
import {
  adminAssignCounselorToStudent,
  adminFetchAiUsageRecords,
  adminFetchAllUsers,
  adminFetchAssessmentResults,
  adminFetchAuditLogs,
  adminFetchConsents,
  adminFetchStudentProfiles,
  adminUpdateUserRole,
  updateScoringWeights,
} from '@/src/services/dataService';
import { formatUserFacingFirebaseError } from '@/src/lib/firestoreError';
import { fetchServerAIMetrics, type ServerAIMetrics } from '@/src/services/aiService';
import type { AppRoute } from '@/src/components/Navbar';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { FirebaseStatusCard } from '@/src/components/FirebaseStatusCard';
import { TableSkeleton } from '@/src/components/Skeleton';
import { useToast } from '@/src/components/ToastContext';
import type { FirebaseHealthReport } from '@/src/lib/firebaseHealth';
import { t } from '@/src/i18n/translations';

interface AdminDashboardPageProps {
  lang: Language;
  userAccount: UserAccountData | null;
  isAuthenticated: boolean;
  scoringWeights: ScoringWeights;
  activeSubTab?: string;
  onSelectSubTab?: (tab: string) => void;
  onWeightsUpdated: (weights: ScoringWeights) => void;
  onNavigate: (route: AppRoute, subTab?: string) => void;
  onRequireAuth: () => void;
  firebaseHealth?: FirebaseHealthReport;
  checkingHealth?: boolean;
  onRefreshHealth?: () => void;
}

type AdminTab =
  | 'overview'
  | 'users'
  | 'students'
  | 'parents'
  | 'counselors'
  | 'ai-config'
  | 'ai-usage'
  | 'rec-analytics'
  | 'analytics'
  | 'consents'
  | 'audit'
  | 'weights';

export function AdminDashboardPage({
  lang,
  userAccount,
  isAuthenticated,
  scoringWeights,
  activeSubTab = 'overview',
  onSelectSubTab,
  onWeightsUpdated,
  onNavigate,
  onRequireAuth,
  firebaseHealth,
  checkingHealth = false,
  onRefreshHealth,
}: AdminDashboardPageProps) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<AdminTab>((activeSubTab as AdminTab) || 'overview');
  const [users, setUsers] = useState<UserAccountData[]>([]);
  const [students, setStudents] = useState<StudentProfileData[]>([]);
  const [consents, setConsents] = useState<GuardianConsentData[]>([]);
  const [results, setResults] = useState<AssessmentResultData[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogData[]>([]);
  const [aiUsageRecords, setAiUsageRecords] = useState<AIUsageRecord[]>([]);
  const [serverMetrics, setServerMetrics] = useState<ServerAIMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Server AI health state
  const [aiHealth, setAiHealth] = useState<{ status: string; geminiConfigured: boolean } | null>(null);

  // Search & Pagination
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const pageSize = 8;

  // Confirmation dialog state for role/status updates
  const [pendingRoleChange, setPendingRoleChange] = useState<{
    uid: string;
    displayName: string;
    newRole: UserRole;
    active: boolean;
  } | null>(null);
  const [updatingRole, setUpdatingRole] = useState(false);

  // Editable scoring weights
  const [weightsDraft, setWeightsDraft] = useState<ScoringWeights>(scoringWeights);

  const isAdmin = userAccount?.role === 'admin';

  useEffect(() => {
    if (activeSubTab) {
      setTab(activeSubTab as AdminTab);
    }
  }, [activeSubTab]);

  const changeTab = (next: AdminTab) => {
    setTab(next);
    onSelectSubTab?.(next);
  };

  const loadAdminData = async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [uList, sList, cList, rList, aList, aiList, srvMetrics] = await Promise.all([
        adminFetchAllUsers(),
        adminFetchStudentProfiles(),
        adminFetchConsents(),
        adminFetchAssessmentResults(),
        adminFetchAuditLogs(),
        adminFetchAiUsageRecords().catch(() => []),
        fetchServerAIMetrics().catch(() => null),
      ]);
      setUsers(uList);
      setStudents(sList);
      setConsents(cList);
      setResults(rList);
      setAuditLogs(aList);
      setAiUsageRecords(aiList);
      setServerMetrics(srvMetrics);
    } catch (err) {
      setErrorMsg(formatUserFacingFirebaseError(err, lang));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      void loadAdminData();
      fetch('/api/health')
        .then((r) => r.json())
        .then((d) => setAiHealth(d as { status: string; geminiConfigured: boolean }))
        .catch(() => setAiHealth(null));
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    setWeightsDraft(scoringWeights);
  }, [scoringWeights]);

  const counselors = useMemo(
    () => users.filter((u) => u.role === 'counselor' && u.active),
    [users]
  );

  const parents = useMemo(
    () => users.filter((u) => u.role === 'parent'),
    [users]
  );

  const pendingCounselorRequests = useMemo(
    () => users.filter((u) => u.requestedRole === 'counselor' && u.role !== 'counselor'),
    [users]
  );

  const filteredUsers = useMemo(() => {
    if (!userSearch.trim()) return users;
    const q = userSearch.toLowerCase();
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.requestedRole || '').toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const pagedUsers = filteredUsers.slice((userPage - 1) * pageSize, userPage * pageSize);
  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));

  const analytics = useMemo(() => {
    const class9Count = students.filter((s) => s.classLevel === '9').length;
    const class10Count = students.filter((s) => s.classLevel === '10').length;
    const verifiedConsents = students.filter((s) => s.consentStatus === 'verified').length;
    const avgCoverage =
      results.length > 0
        ? Math.round(results.reduce((acc, r) => acc + r.overallCoverage, 0) / results.length)
        : 0;

    // Interest theme frequency from real student profiles
    const interestCounts = new Map<string, number>();
    students.forEach((s) => {
      (s.interests || []).forEach((tag) => {
        interestCounts.set(tag, (interestCounts.get(tag) || 0) + 1);
      });
    });
    const topInterests = Array.from(interestCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    // Average dimension scores across all 9 dimensions (with legacy 8-dim fallback)
    const dimKeys: DimensionKey[] = [
      'interest',
      'subject_preference',
      'logical',
      'numerical',
      'verbal',
      'creativity',
      'problem_solving',
      'work_style',
      'learning_preferences',
    ];
    const dimAverages = dimKeys.map((k) => ({
      key: k,
      avg:
        results.length > 0
          ? Math.round(
              results.reduce(
                (sum, r) =>
                  sum +
                  (r.dimensionScores?.[k] ??
                    (k === 'learning_preferences' ? r.dimensionScores?.work_style ?? 0 : 0)),
                0
              ) / results.length
            )
          : 0,
    }));

    return {
      class9Count,
      class10Count,
      verifiedConsents,
      avgCoverage,
      topInterests,
      dimAverages,
    };
  }, [students, results]);

  const confirmUpdateUserRole = async () => {
    if (!pendingRoleChange || !userAccount) return;
    setUpdatingRole(true);
    setErrorMsg('');
    try {
      await adminUpdateUserRole(
        pendingRoleChange.uid,
        pendingRoleChange.newRole,
        pendingRoleChange.active,
        userAccount.uid
      );
      showToast(
        `Updated ${pendingRoleChange.displayName} to role=${pendingRoleChange.newRole}.`,
        'success'
      );
      setPendingRoleChange(null);
      await loadAdminData();
    } catch (err) {
      const msg = formatUserFacingFirebaseError(err, lang);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setUpdatingRole(false);
    }
  };

  const handleAssignCounselor = async (studentUid: string, counselorUid: string) => {
    if (!userAccount) return;
    setErrorMsg('');
    try {
      await adminAssignCounselorToStudent(studentUid, counselorUid, userAccount.uid);
      showToast('Counselor assignment updated.', 'success');
      await loadAdminData();
    } catch (err) {
      const msg = formatUserFacingFirebaseError(err, lang);
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  const handleSaveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAccount) return;
    const sum =
      Number(weightsDraft.interestWeight) +
      Number(weightsDraft.aptitudeWeight) +
      Number(weightsDraft.subjectPreferenceWeight) +
      Number(weightsDraft.skillsPreferencesWeight);
    if (sum <= 0) {
      setErrorMsg('Weights must sum to a positive number.');
      return;
    }
    setErrorMsg('');
    try {
      await updateScoringWeights(weightsDraft, userAccount.uid);
      onWeightsUpdated(weightsDraft);
      showToast('Deterministic scoring weights saved to Firestore.', 'success');
    } catch (err) {
      const msg = formatUserFacingFirebaseError(err, lang);
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="saas-card p-10 text-center space-y-4">
          <Lock className="w-8 h-8 text-[#172554] mx-auto" />
          <h1 className="text-2xl font-bold text-[#1E293B]">{t(lang, 'adminTitle')}</h1>
          <button
            type="button"
            onClick={onRequireAuth}
            className="btn-primary btn-press px-5 py-2.5 text-sm"
          >
            {t(lang, 'signIn')}
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="saas-card p-8 text-center space-y-3">
          <Lock className="w-8 h-8 text-[#D97706] mx-auto" />
          <h1 className="text-xl font-bold text-[#1E293B]">{t(lang, 'adminTitle')}</h1>
          <p className="text-sm text-[#64748B]">
            Administrator privileges are required to view platform analytics, manage roles, or edit scoring weights.
          </p>
        </div>
      </div>
    );
  }

  const maxInterestCount = Math.max(1, ...analytics.topInterests.map(([, count]) => count));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="page-title">{t(lang, 'adminTitle')}</h1>
          <p className="text-xs text-[#64748B]">
            Aggregate analytics omit sensitive student PII. Role updates require explicit confirmation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('catalog-admin', 'careers')}
          className="btn-primary btn-press px-4 py-2 text-xs shrink-0"
        >
          Manage Careers, Questions & Streams →
        </button>
      </div>

      {errorMsg && (
        <div className="app-alert app-alert-danger">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="app-tabs">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'students', label: `Students (${students.length})` },
            { id: 'parents', label: `Parents (${parents.length})` },
            { id: 'counselors', label: `Counselors (${counselors.length})` },
            { id: 'analytics', label: 'Analytics' },
            { id: 'rec-analytics', label: 'Recommendations' },
            { id: 'ai-usage', label: `AI Usage (${aiUsageRecords.length})` },
            { id: 'consents', label: `Consents (${consents.length})` },
            { id: 'ai-config', label: 'AI Config' },
            { id: 'audit', label: 'Audit Logs' },
            { id: 'weights', label: 'Weights' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => changeTab(item.id)}
            className={`app-tab ${tab === item.id ? 'app-tab-active' : ''}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <TableSkeleton rows={5} cols={4} />}

      {/* Overview & Analytics Charts */}
      {(tab === 'overview' || tab === 'analytics') && !loading && (
        <div className="space-y-6">
          {tab === 'overview' && firebaseHealth && (
            <FirebaseStatusCard
              report={firebaseHealth}
              checking={checkingHealth}
              onRefresh={onRefreshHealth}
            />
          )}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="saas-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Registered Users</span>
                <Users className="w-4 h-4 text-[#172554]" />
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#1E293B]">{users.length}</p>
            </div>
            <div className="saas-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Class 9 / Class 10</span>
                <ClipboardCheck className="w-4 h-4 text-[#2563EB]" />
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#1E293B]">
                {analytics.class9Count} / {analytics.class10Count}
              </p>
            </div>
            <div className="saas-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Verified Consents</span>
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#16A34A]">
                {analytics.verifiedConsents}
              </p>
            </div>
            <div className="saas-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Assessments (Avg Cov.)</span>
                <BarChart3 className="w-4 h-4 text-[#2563EB]" />
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#172554]">
                {results.length} ({analytics.avgCoverage}%)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="saas-card p-6 space-y-4">
              <h2 className="section-title">
                Assessment Completion & Cohort Distribution
              </h2>
              {students.length === 0 ? (
                <p className="text-sm text-[#64748B] py-6 text-center">
                  No student cohorts registered yet. Charts populate automatically from Firestore records.
                </p>
              ) : (
                <div className="space-y-4">
                  {[
                    {
                      label: 'Class 9 Enrolled',
                      value: analytics.class9Count,
                      total: students.length,
                      color: '#172554',
                    },
                    {
                      label: 'Class 10 Enrolled',
                      value: analytics.class10Count,
                      total: students.length,
                      color: '#2563EB',
                    },
                    {
                      label: 'Completed Exploratory Assessments',
                      value: results.length,
                      total: students.length,
                      color: '#3B82F6',
                    },
                    {
                      label: 'Guardian Consent Verified',
                      value: analytics.verifiedConsents,
                      total: students.length,
                      color: '#16A34A',
                    },
                  ].map((row) => {
                    const pct = row.total > 0 ? Math.min(100, Math.round((row.value / row.total) * 100)) : 0;
                    return (
                      <div key={row.label} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-[#1E293B]">{row.label}</span>
                          <span className="font-mono-num text-[#64748B]">
                            {row.value} / {row.total} ({pct}%)
                          </span>
                        </div>
                        <div className="app-progress-track">
                          <div
                            className="app-progress-fill"
                            style={{ width: `${pct}%`, backgroundColor: row.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="saas-card p-6 space-y-4">
              <h2 className="section-title">
                Top Career Interest Themes
              </h2>
              {analytics.topInterests.length === 0 ? (
                <p className="text-sm text-[#64748B] py-6 text-center">
                  No student interest profiles recorded yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {analytics.topInterests.map(([tag, count]) => {
                    const pct = Math.round((count / maxInterestCount) * 100);
                    return (
                      <div key={tag} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-[#1E293B] capitalize">{tag}</span>
                          <span className="font-mono-num text-[#64748B]">{count} students</span>
                        </div>
                        <div className="app-progress-track">
                          <div
                            className="app-progress-fill bg-[#2563EB]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recommendation Analytics (9-Dimension Cohort Averages) */}
      {tab === 'rec-analytics' && !loading && (
        <div className="saas-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-[#2563EB]" />
            <div>
              <h2 className="section-title">
                9-Dimension Cohort Averages & Recommendation Signals
              </h2>
              <p className="text-xs text-[#64748B]">
                Anonymized dimension distributions across {results.length} assessment snapshots.
              </p>
            </div>
          </div>
          {results.length === 0 ? (
            <p className="text-sm text-[#64748B] py-4">No assessment results recorded yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analytics.dimAverages.map((item) => (
                <div key={item.key} className="app-subpanel p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E293B] capitalize">
                      {item.key.replace(/_/g, ' ')}
                    </span>
                    <span className="font-mono-num font-bold text-[#172554]">{item.avg}%</span>
                  </div>
                  <div className="app-progress-track">
                    <div
                      className="app-progress-fill bg-[#2563EB]"
                      style={{ width: `${item.avg}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AI Usage Analytics */}
      {tab === 'ai-usage' && !loading && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="saas-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Server AI Requests</span>
                <Activity className="w-4 h-4 text-[#172554]" />
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#1E293B]">
                {serverMetrics?.totalRequests ?? aiUsageRecords.length}
              </p>
            </div>
            <div className="saas-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Cache Hits</span>
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#16A34A]">
                {serverMetrics?.cacheHits ?? aiUsageRecords.filter((r) => r.cached).length}
              </p>
            </div>
            <div className="saas-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Avg Latency</span>
                <Sparkles className="w-4 h-4 text-[#2563EB]" />
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#172554]">
                {serverMetrics?.avgLatencyMs ??
                  (aiUsageRecords.length > 0
                    ? Math.round(aiUsageRecords.reduce((s, r) => s + r.latencyMs, 0) / aiUsageRecords.length)
                    : 0)}{' '}
                ms
              </p>
            </div>
            <div className="saas-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Errors / Safety Flags</span>
                <AlertCircle className="w-4 h-4 text-[#D97706]" />
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#1E293B]">
                {(serverMetrics?.errors ?? 0) + (serverMetrics?.safetyFlagged ?? 0)}
              </p>
            </div>
          </div>

          <div className="saas-card p-6 space-y-4">
            <h2 className="section-title">
              Non-PII AI Telemetry Log (Latest {aiUsageRecords.length})
            </h2>
            {aiUsageRecords.length === 0 ? (
              <p className="text-sm text-[#64748B]">No AI usage telemetry recorded in Firestore yet.</p>
            ) : (
              <div className="app-table-wrap">
                <table className="app-table min-w-[600px]">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Language</th>
                      <th>Latency</th>
                      <th>Chars (In / Out)</th>
                      <th>Cached</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aiUsageRecords.slice(0, 25).map((rec) => (
                      <tr key={rec.id || `${rec.userUid}_${rec.latencyMs}`}>
                        <td className="font-semibold capitalize">
                          {rec.serviceType.replace('_', ' ')}
                        </td>
                        <td className="uppercase">{rec.language}</td>
                        <td className="font-mono-num">{rec.latencyMs} ms</td>
                        <td className="font-mono-num text-[#64748B]">
                          {rec.promptChars} / {rec.responseChars}
                        </td>
                        <td>{rec.cached ? 'Yes' : 'No'}</td>
                        <td>
                          <span
                            className={`font-semibold capitalize ${
                              rec.status === 'success'
                                ? 'text-[#16A34A]'
                                : rec.status === 'rate_limited'
                                  ? 'text-[#D97706]'
                                  : 'text-[#DC2626]'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Users & Roles */}
      {tab === 'users' && !loading && (
        <div className="saas-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="section-title">User & Role Management</h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUserPage(1);
                }}
                placeholder="Search by name or role..."
                className="app-input pl-9 pr-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="app-table-wrap">
            <table className="app-table min-w-[600px]">
              <thead>
                <tr>
                  <th>Display Name</th>
                  <th>Current Role</th>
                  <th>Requested</th>
                  <th>Status</th>
                  <th>Change Role</th>
                </tr>
              </thead>
              <tbody>
                {pagedUsers.map((u) => (
                  <tr key={u.uid}>
                    <td className="font-medium">{u.displayName}</td>
                    <td className="capitalize">{u.role}</td>
                    <td className="text-[#D97706] capitalize">{u.requestedRole || '—'}</td>
                    <td>
                      <span className={u.active ? 'text-[#16A34A] font-semibold' : 'text-[#DC2626] font-semibold'}>
                        {u.active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Role for ${u.displayName}`}
                          value={u.role}
                          onChange={(e) =>
                            setPendingRoleChange({
                              uid: u.uid,
                              displayName: u.displayName,
                              newRole: e.target.value as UserRole,
                              active: u.active,
                            })
                          }
                          className="app-select w-auto px-2 py-1 text-xs"
                        >
                          <option value="student">student</option>
                          <option value="parent">parent</option>
                          <option value="counselor">counselor</option>
                          <option value="admin">admin</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingRoleChange({
                              uid: u.uid,
                              displayName: u.displayName,
                              newRole: u.role,
                              active: !u.active,
                            })
                          }
                          className="btn-outline px-2.5 py-1 text-xs"
                        >
                          {u.active ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-[#64748B] pt-2">
            <span className="font-mono-num">
              Page {userPage} of {totalUserPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={userPage <= 1}
                onClick={() => setUserPage((p) => p - 1)}
                className="btn-outline px-3 py-1 text-xs disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={userPage >= totalUserPages}
                onClick={() => setUserPage((p) => p + 1)}
                className="btn-outline px-3 py-1 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Students Directory */}
      {tab === 'students' && !loading && (
        <div className="saas-card p-6 space-y-4">
          <h2 className="section-title">Student Profiles & Counselor Assignment</h2>
          <div className="app-table-wrap">
            <table className="app-table min-w-[600px]">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class & Board</th>
                  <th>Location</th>
                  <th>DPDP Consent</th>
                  <th>Assign Counselor</th>
                </tr>
              </thead>
              <tbody>
                {students.map((st) => (
                  <tr key={st.userId}>
                    <td className="font-medium">{st.displayName}</td>
                    <td>Class {st.classLevel} · {st.board}</td>
                    <td className="text-[#64748B]">{st.district}, {st.state}</td>
                    <td className="capitalize font-semibold">{st.consentStatus}</td>
                    <td>
                      <select
                        aria-label={`Counselor for ${st.displayName}`}
                        value={st.linkedCounselorUid || ''}
                        onChange={(e) => void handleAssignCounselor(st.userId, e.target.value)}
                        className="app-select w-auto px-2.5 py-1 text-xs"
                      >
                        <option value="">Unassigned</option>
                        {counselors.map((c) => (
                          <option key={c.uid} value={c.uid}>{c.displayName}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Parents Management */}
      {tab === 'parents' && !loading && (
        <div className="saas-card p-6 space-y-4">
          <h2 className="section-title">
            Parent & Guardian Accounts (<span className="font-mono-num">{parents.length}</span>)
          </h2>
          {parents.length === 0 ? (
            <p className="text-sm text-[#64748B]">No parent/guardian accounts registered yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {parents.map((p) => {
                const linkedConsents = consents.filter((c) => c.guardianUid === p.uid);
                return (
                  <div key={p.uid} className="app-subpanel p-4 space-y-1">
                    <p className="text-sm font-semibold text-[#1E293B]">{p.displayName}</p>
                    <p className="text-xs text-[#64748B]">
                      Status: <strong className={p.active ? 'text-[#16A34A]' : 'text-[#DC2626]'}>{p.active ? 'Active' : 'Suspended'}</strong>
                    </p>
                    <p className="text-xs font-mono-num text-[#2563EB] font-medium">
                      {linkedConsents.length} linked consent(s)
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Dedicated Counselor Verification & Workload Tab */}
      {tab === 'counselors' && !loading && (
        <div className="space-y-5">
          {pendingCounselorRequests.length > 0 && (
            <div className="saas-card p-6 space-y-3 border-[#FDE68A] bg-[#FFFBEB]">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#D97706]" />
                <h2 className="section-title">
                  Pending Counselor Role Requests ({pendingCounselorRequests.length})
                </h2>
              </div>
              <div className="space-y-2">
                {pendingCounselorRequests.map((req) => (
                  <div
                    key={req.uid}
                    className="p-3.5 bg-white rounded-[10px] border border-[#E2E8F0] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1E293B]">{req.displayName}</p>
                      <p className="text-xs text-[#64748B]">Current Role: {req.role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingRoleChange({
                          uid: req.uid,
                          displayName: req.displayName,
                          newRole: 'counselor',
                          active: true,
                        })
                      }
                      className="btn-primary btn-press px-3.5 py-1.5 text-xs"
                    >
                      Approve Counselor
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="saas-card p-6 space-y-4">
            <h2 className="section-title">
              Active Career Counselors (<span className="font-mono-num">{counselors.length}</span>)
            </h2>
            {counselors.length === 0 ? (
              <p className="text-sm text-[#64748B]">No active counselor accounts yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {counselors.map((c) => {
                  const assignedCount = students.filter((s) => s.linkedCounselorUid === c.uid).length;
                  return (
                    <div key={c.uid} className="app-subpanel p-4 space-y-1">
                      <p className="text-sm font-semibold text-[#1E293B]">{c.displayName}</p>
                      <p className="text-xs font-mono-num text-[#2563EB] font-medium">
                        {assignedCount} assigned students
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Consents Registry */}
      {tab === 'consents' && !loading && (
        <div className="saas-card p-6 space-y-4">
          <h2 className="section-title">
            Guardian Consent & DPDP Registry (<span className="font-mono-num">{consents.length}</span>)
          </h2>
          {consents.length === 0 ? (
            <p className="text-sm text-[#64748B]">No guardian consent records submitted yet.</p>
          ) : (
            <div className="app-table-wrap">
              <table className="app-table min-w-[540px]">
                <thead>
                  <tr>
                    <th>Student Label</th>
                    <th>Guardian</th>
                    <th>Method</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {consents.map((c) => (
                    <tr key={c.id}>
                      <td className="font-medium">{c.studentDisplayName || c.studentUid}</td>
                      <td className="text-[#64748B]">{c.guardianName} ({c.relationship})</td>
                      <td className="text-[#64748B]">{c.verificationMethod}</td>
                      <td className="font-semibold capitalize">{c.consentStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* AI Configuration */}
      {tab === 'ai-config' && (
        <div className="space-y-6 max-w-4xl">
          {firebaseHealth && (
            <FirebaseStatusCard
              report={firebaseHealth}
              checking={checkingHealth}
              onRefresh={onRefreshHealth}
            />
          )}
          <div className="saas-card p-6 space-y-5 max-w-3xl">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#172554]" />
            <h2 className="section-title">AI Career Mentor Guardrails & Server Status</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="app-subpanel p-4 space-y-1">
              <p className="text-xs text-[#64748B]">Server Endpoints (/api/ai/*)</p>
              <p className="text-sm font-semibold text-[#1E293B] flex items-center gap-1.5">
                {aiHealth?.geminiConfigured ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    <span>Gemini API Key Configured Server-Side</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-[#D97706]" />
                    <span>Awaiting GEMINI_API_KEY in Server Secrets</span>
                  </>
                )}
              </p>
            </div>
            <div className="app-subpanel p-4 space-y-1">
              <p className="text-xs text-[#64748B]">Privacy & Data Retention Mode</p>
              <p className="text-sm font-semibold text-[#16A34A]">
                store: false · Zero PII · Rate Limited (20/min)
              </p>
            </div>
          </div>

          <div className="text-xs text-[#64748B] space-y-2 leading-relaxed">
            <p>
              <strong>Child-Safe Prompt Policy:</strong> The server-side system instruction enforces exploratory guidance for Classes 9 & 10, bilingual English/Telugu responses, explicit acknowledgement of Indian stream alternatives (MPC, BiPC, MEC, CEC, Polytechnic, ITI, NSQF), and blocks predictive fate claims via output sanitization.
            </p>
            <p>
              <strong>Secret Management:</strong> API keys are strictly managed via runtime Secrets on the server and are never stored in Firestore or exposed in client code.
            </p>
          </div>
          </div>
        </div>
      )}

      {/* System Settings: Scoring Weights */}
      {tab === 'weights' && (
        <form onSubmit={handleSaveWeights} className="saas-card p-6 space-y-5 max-w-xl">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#172554]" />
            <h2 className="section-title">Deterministic Recommendation Weights</h2>
          </div>
          <p className="text-xs text-[#64748B]">
            Adjust how the scoring engine weights each category (automatically normalized to 100%). Never includes marks-as-intelligence or protected attributes.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(
              [
                { key: 'interestWeight', label: 'Interest Alignment (%)' },
                { key: 'aptitudeWeight', label: 'Aptitude Dimensions (%)' },
                { key: 'subjectPreferenceWeight', label: 'Subject Preferences (%)' },
                { key: 'skillsPreferencesWeight', label: 'Skills, Work & Learning Style (%)' },
              ] as const
            ).map((field) => (
              <div key={field.key} className="space-y-1">
                <label htmlFor={field.key} className="block text-xs font-medium text-[#64748B]">
                  {field.label}
                </label>
                <input
                  id={field.key}
                  type="number"
                  min={0}
                  max={100}
                  value={weightsDraft[field.key]}
                  onChange={(e) =>
                    setWeightsDraft((prev) => ({
                      ...prev,
                      [field.key]: Number(e.target.value),
                    }))
                  }
                  className="app-input font-mono-num"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="btn-primary btn-press px-5 py-2.5 text-sm"
          >
            Save Scoring Weights
          </button>
        </form>
      )}

      {/* Audit Logs */}
      {tab === 'audit' && !loading && (
        <div className="saas-card p-6 space-y-4">
          <h2 className="section-title">Security & Consent Audit Logs</h2>
          <div className="app-table-wrap">
            <table className="app-table min-w-[600px]">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Actor Role</th>
                  <th>Target</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="font-mono-num font-semibold">{log.action}</td>
                    <td className="capitalize">{log.actorRole}</td>
                    <td className="text-[#64748B]">{log.targetCollection}/{log.targetId}</td>
                    <td className="text-[#64748B]">{log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Accessible ConfirmDialog for Role/Status changes */}
      <ConfirmDialog
        open={Boolean(pendingRoleChange)}
        title="Confirm Role or Status Update"
        description={
          pendingRoleChange
            ? `Update ${pendingRoleChange.displayName} to role="${pendingRoleChange.newRole}" (active: ${String(
                pendingRoleChange.active
              )})? This change updates Firestore RBAC permissions immediately.`
            : ''
        }
        confirmLabel="Confirm Change"
        cancelLabel="Cancel"
        variant="primary"
        loading={updatingRole}
        onConfirm={() => void confirmUpdateUserRole()}
        onCancel={() => setPendingRoleChange(null)}
      />
    </div>
  );
}
