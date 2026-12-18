import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Loader2,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import type { FirebaseHealthReport } from '@/src/lib/firebaseHealth';

interface FirebaseStatusCardProps {
  report: FirebaseHealthReport;
  checking?: boolean;
  onRefresh?: () => void;
  compact?: boolean;
}

export function FirebaseStatusCard({
  report,
  checking = false,
  onRefresh,
  compact = false,
}: FirebaseStatusCardProps) {
  const isHealthy = report.state === 'connected';
  const isInitializing = report.state === 'initializing';

  const statusTone = isHealthy
    ? 'border-emerald-200 bg-emerald-50/70 text-[#16A34A]'
    : isInitializing
      ? 'border-blue-200 bg-blue-50/70 text-[#2563EB]'
      : report.state === 'network_unavailable'
        ? 'border-amber-200 bg-amber-50/80 text-[#D97706]'
        : 'border-red-200 bg-red-50/80 text-[#DC2626]';

  const renderIcon = () => {
    if (isInitializing || checking) return <Loader2 className="w-4 h-4 animate-spin shrink-0" />;
    if (isHealthy) return <CheckCircle2 className="w-4 h-4 shrink-0" />;
    if (report.state === 'network_unavailable') return <WifiOff className="w-4 h-4 shrink-0" />;
    if (report.state === 'permission_denied') return <ShieldAlert className="w-4 h-4 shrink-0" />;
    return <AlertCircle className="w-4 h-4 shrink-0" />;
  };

  const checklist = [
    { label: 'Firebase configuration loaded', ok: report.checks.configLoaded },
    { label: 'Authentication service initialized', ok: report.checks.authInitialized },
    { label: 'Firestore service reachable', ok: report.checks.firestoreReachable },
    { label: 'User authenticated', ok: report.checks.userAuthenticated },
    { label: 'User authorized', ok: report.checks.userAuthorized },
  ];

  return (
    <div className={`saas-card ${compact ? 'p-4' : 'p-6'} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Database className="w-4 h-4 text-[#172554] shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-[#1E293B]">
              Firebase Service Diagnostics
            </h3>
            <p className="text-[11px] font-mono-num text-[#64748B]">
              Project: {report.projectId || 'unset'} · DB: {report.databaseId || 'unset'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] border text-xs font-semibold ${statusTone}`}
          >
            {renderIcon()}
            <span>{report.label}</span>
          </span>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={checking}
              className="btn-outline px-2.5 py-1 text-xs inline-flex items-center gap-1"
              aria-label="Re-check Firebase connectivity"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>Verify</span>
            </button>
          )}
        </div>
      </div>

      <p className="text-xs text-[#64748B] leading-relaxed">{report.detail}</p>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-5'} gap-2`}>
        {checklist.map((item) => (
          <div
            key={item.label}
            className="app-subpanel px-3 py-2 flex items-center justify-between gap-2 text-xs"
          >
            <span className="text-[#1E293B] truncate">{item.label}</span>
            <span
              className={`font-semibold shrink-0 ${
                item.ok ? 'text-[#16A34A]' : 'text-[#64748B]'
              }`}
            >
              {item.ok ? 'Yes' : 'No'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
