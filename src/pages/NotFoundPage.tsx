import React from 'react';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import type { Language } from '@/src/types/career';
import type { AppRoute } from '@/src/components/Navbar';

interface NotFoundPageProps {
  lang: Language;
  fallbackRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function NotFoundPage({ lang, fallbackRoute, onNavigate }: NotFoundPageProps) {
  return (
    <div className="max-w-xl mx-auto py-16 px-4">
      <div className="saas-card p-8 sm:p-10 text-center space-y-5">
        <div className="w-12 h-12 rounded-[10px] bg-blue-50 text-[#172554] flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono-num font-bold tracking-wider uppercase text-[#2563EB]">
            404 · {lang === 'te' ? 'పేజీ కనుగొనబడలేదు' : 'Page Not Found'}
          </p>
          <h1 className="page-title">
            {lang === 'te'
              ? 'మీరు వెతుకుతున్న పేజీ అందుబాటులో లేదు'
              : 'We could not find that workspace view'}
          </h1>
          <p className="text-sm text-[#64748B] leading-relaxed">
            {lang === 'te'
              ? 'లింక్ మారిపోయి ఉండవచ్చు లేదా ఆ పేజీ తొలగించబడి ఉండవచ్చు. దయచేసి మీ డాష్‌బోర్డ్‌కు తిరిగి వెళ్లండి.'
              : 'The URL path may have changed or is unavailable for your workspace. Return safely to your dashboard or home page.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate(fallbackRoute)}
            className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'te' ? 'డాష్‌బోర్డ్‌కు వెళ్లండి' : 'Go to Workspace'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="btn-outline inline-flex items-center gap-2 px-4 py-2.5 text-sm"
          >
            <Home className="w-4 h-4" />
            <span>{lang === 'te' ? 'హోమ్ పేజీ' : 'Home Page'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
