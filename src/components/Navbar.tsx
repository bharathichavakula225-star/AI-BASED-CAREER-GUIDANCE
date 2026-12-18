import React, { useState } from 'react';
import { Compass, Globe, Menu, X } from 'lucide-react';
import type { Language, UserAccountData } from '@/src/types/career';
import { t } from '@/src/i18n/translations';

export type AppRoute =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'assessment-intro'
  | 'assessment-questions'
  | 'assessment-results'
  | 'recommendations'
  | 'saved-careers'
  | 'reports'
  | 'career-details'
  | 'streams'
  | 'roadmap'
  | 'mentor'
  | 'parent'
  | 'counselor'
  | 'admin'
  | 'catalog-admin'
  | 'notifications'
  | 'privacy'
  | 'not-found';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  lang: Language;
  onToggleLang: () => void;
  userAccount: UserAccountData | null;
  isAuthenticated: boolean;
}

export function Navbar({
  currentRoute,
  onNavigate,
  lang,
  onToggleLang,
  userAccount,
  isAuthenticated,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryDashboardRoute: AppRoute =
    userAccount?.role === 'parent'
      ? 'parent'
      : userAccount?.role === 'counselor'
        ? 'counselor'
        : userAccount?.role === 'admin'
          ? 'admin'
          : 'dashboard';

  const navItems: { route: AppRoute; label: string }[] = [
    { route: 'landing', label: t(lang, 'navHome') },
    { route: 'recommendations', label: t(lang, 'navExplore') },
    { route: 'streams', label: t(lang, 'navStreams') },
    { route: 'mentor', label: t(lang, 'navMentor') },
  ];

  const handleNav = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <div className="no-print sticky top-0 z-40 bg-white border-b border-[#E2E8F0]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#1E293B] whitespace-nowrap shrink-0 rounded-lg"
        >
          <span className="w-8 h-8 rounded-[8px] bg-[#172554] flex items-center justify-center text-white shrink-0">
            <Compass className="w-4 h-4" />
          </span>
          <span>{t(lang, 'brand')}</span>
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-[#172554] border-[#2563EB] font-semibold'
                    : 'text-[#64748B] border-transparent hover:text-[#1E293B] hover:border-[#CBD5E1]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => handleNav(primaryDashboardRoute)}
              className="btn-primary btn-press hidden md:inline-flex px-4 py-2 text-xs whitespace-nowrap shrink-0"
            >
              {userAccount?.displayName ? `${userAccount.displayName.split(' ')[0]} · ${t(lang, 'navDashboard')}` : t(lang, 'navDashboard')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('auth')}
              className="btn-primary btn-press hidden md:inline-flex px-4 py-2 text-xs whitespace-nowrap shrink-0"
            >
              {t(lang, 'signIn')}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden btn-icon text-[#1E293B]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Secondary Workspace Utility Bar */}
      <div className="bg-[#F5F7FB] border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 overflow-x-auto text-[#64748B]">
            <button
              type="button"
              onClick={() => handleNav('parent')}
              className="whitespace-nowrap shrink-0 hover:text-[#172554] transition-colors"
            >
              {lang === 'te' ? 'తల్లిదండ్రుల పోర్టల్' : 'Parent Portal'}
            </button>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <button
              type="button"
              onClick={() => handleNav('counselor')}
              className="whitespace-nowrap shrink-0 hover:text-[#172554] transition-colors"
            >
              {lang === 'te' ? 'కౌన్సిలర్' : 'Counselor'}
            </button>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <button
              type="button"
              onClick={() => handleNav('privacy')}
              className="whitespace-nowrap shrink-0 hover:text-[#172554] transition-colors"
            >
              {lang === 'te' ? 'గోప్యత & DPDP' : 'Privacy & DPDP'}
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] border border-[#E2E8F0] bg-white text-[#1E293B] hover:border-[#2563EB] hover:text-[#172554] font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
            {t(lang, 'langSwitch')}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#E2E8F0] px-4 py-3 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`block w-full text-left px-3 py-2.5 rounded-[8px] text-sm font-medium ${
                currentRoute === item.route
                  ? 'bg-[#EFF6FF] text-[#172554] font-semibold'
                  : 'text-[#1E293B] hover:bg-[#F5F7FB]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav(isAuthenticated ? primaryDashboardRoute : 'auth')}
            className="btn-primary w-full py-2.5 text-sm"
          >
            {isAuthenticated ? t(lang, 'navDashboard') : t(lang, 'signIn')}
          </button>
        </div>
      )}
    </div>
  );
}
