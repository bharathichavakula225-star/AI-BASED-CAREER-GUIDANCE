import React from 'react';
import { ArrowRight, Bell, CheckCircle2 } from 'lucide-react';
import type { Language } from '@/src/types/career';
import type { AppRoute } from '@/src/components/Navbar';
import type { WorkspaceNotification } from '@/src/components/AppShellLayout';
import { t } from '@/src/i18n/translations';

interface NotificationsPageProps {
  lang: Language;
  notifications: WorkspaceNotification[];
  onNavigate: (route: AppRoute, subTab?: string) => void;
}

export function NotificationsPage({
  lang,
  notifications,
  onNavigate,
}: NotificationsPageProps) {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-[10px] bg-blue-50 text-[#172554] flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </span>
          <div>
            <h1 className="page-title">
              {t(lang, 'notificationsTitle')}
            </h1>
            <p className="text-xs text-[#64748B]">
              {lang === 'te'
                ? 'మీ ప్రొఫైల్, సమ్మతి మరియు అన్వేషణ కార్యకలాపాల నుండి వచ్చిన నిజ-సమయ సూచనలు.'
                : 'Actionable reminders derived directly from your profile, consent status, and counselor notes.'}
            </p>
          </div>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="saas-card p-10 text-center space-y-3">
          <CheckCircle2 className="w-9 h-9 text-[#16A34A] mx-auto" />
          <h2 className="text-base font-semibold text-[#1E293B]">
            {t(lang, 'noNotifications')}
          </h2>
          <p className="text-sm text-[#64748B]">
            {lang === 'te'
              ? 'మీ అన్ని ముఖ్యమైన దశలు తాజాగా ఉన్నాయి.'
              : 'All important exploration and consent reminders are up to date.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="saas-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-[#1E293B]">{n.title}</h2>
                <p className="text-xs text-[#64748B] leading-relaxed">{n.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(n.route, n.subTab)}
                className="btn-outline inline-flex items-center gap-1.5 px-3.5 py-2 text-xs shrink-0"
              >
                <span>{lang === 'te' ? 'తెరవండి' : 'Open'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
