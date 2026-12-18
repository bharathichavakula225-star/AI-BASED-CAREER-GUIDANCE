import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Route,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { Language } from '@/src/types/career';
import type { AppRoute } from '@/src/components/Navbar';
import { t } from '@/src/i18n/translations';

interface LandingPageProps {
  lang: Language;
  onNavigate: (route: AppRoute) => void;
  isAuthenticated: boolean;
}

export function LandingPage({ lang, onNavigate, isAuthenticated }: LandingPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [streamImgFailed, setStreamImgFailed] = useState(false);
  const [mentorImgFailed, setMentorImgFailed] = useState(false);

  return (
    <div className="bg-[#F5F7FB]">
      {/* Hero Split Section */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-[#172554] tracking-wide">
                {lang === 'te'
                  ? 'తరగతులు 9 & 10 · భారతదేశం · ఇంగ్లీష్ & తెలుగు'
                  : 'Classes 9 & 10 · India · English & తెలుగు'}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#1E293B] leading-[1.14] text-balance">
                {t(lang, 'heroTitle')}
              </h1>
              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                {t(lang, 'heroSubtitle')}
              </p>

              <div className="app-alert app-alert-info text-sm">
                <ShieldCheck className="w-5 h-5 text-[#172554] shrink-0 mt-0.5" />
                <span>{t(lang, 'heroDisclaimer')}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(isAuthenticated ? 'assessment-intro' : 'auth')}
                  className="btn-primary px-5 py-3 whitespace-nowrap shrink-0"
                >
                  {t(lang, 'ctaTakeAssessment')}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('streams')}
                  className="btn-outline px-5 py-3 whitespace-nowrap shrink-0"
                >
                  {t(lang, 'ctaExploreStreams')}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('recommendations')}
                  className="text-sm font-semibold text-[#2563EB] hover:text-[#172554] hover:underline px-2 py-2 whitespace-nowrap shrink-0"
                >
                  {t(lang, 'ctaExploreCareers')}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] rounded-[12px] overflow-hidden border border-[#E2E8F0] bg-[#F5F7FB] shadow-sm">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_career_navigator_1797518346260.jpg"
                    alt="Indian Class 9 and 10 students exploring science, architecture, and technology together"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-blue-50 to-slate-100">
                    <Compass className="w-12 h-12 text-[#172554] mb-3" />
                    <p className="text-sm font-semibold text-[#1E293B]">{t(lang, 'brand')}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Capabilities Strip */}
          <div className="mt-14 pt-10 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <Compass className="w-5 h-5 text-[#172554]" />
              <h2 className="text-sm font-bold text-[#1E293B]">{t(lang, 'trustPillar1Title')}</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">{t(lang, 'trustPillar1Desc')}</p>
            </div>
            <div className="space-y-2">
              <Sparkles className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#1E293B]">{t(lang, 'trustPillar2Title')}</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">{t(lang, 'trustPillar2Desc')}</p>
            </div>
            <div className="space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#16A34A]" />
              <h2 className="text-sm font-bold text-[#1E293B]">{t(lang, 'trustPillar3Title')}</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">{t(lang, 'trustPillar3Desc')}</p>
            </div>
            <div className="space-y-2">
              <Route className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#1E293B]">
                {lang === 'te' ? 'బహుళ మార్గాలు' : 'Academic & Vocational'}
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {lang === 'te'
                  ? 'MPC, BiPC, MEC, CEC తో పాటు పాలిటెక్నిక్, ITI మరియు NSQF నైపుణ్య మార్గాలు.'
                  : 'Compare MPC, BiPC, MEC, CEC alongside Polytechnic, ITI, and NSQF skill pathways.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stream Explorer Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="saas-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-[12px] overflow-hidden border border-[#E2E8F0] bg-[#F5F7FB] aspect-[4/3]">
              {!streamImgFailed ? (
                <img
                  src="/src/assets/images/stream_explorer_illustration_1797518346068.jpg"
                  alt="Diagram of Class 10 branching pathways including engineering, health sciences, commerce, and design"
                  referrerPolicy="no-referrer"
                  onError={() => setStreamImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6">
                  <BookOpen className="w-10 h-10 text-[#172554]" />
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold text-[#2563EB]">
              {lang === 'te' ? '10వ తరగతి తర్వాత స్పష్టత' : 'Post-Class 10 Clarity'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B]">
              {t(lang, 'streamsTitle')}
            </h2>
            <p className="text-base text-[#64748B] leading-relaxed">
              {t(lang, 'streamsSubtitle')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs text-[#1E293B]">
              <div className="app-subpanel p-3 font-semibold">MPC · BiPC</div>
              <div className="app-subpanel p-3 font-semibold">MEC · CEC</div>
              <div className="app-subpanel p-3 font-semibold">Polytechnic</div>
              <div className="app-subpanel p-3 font-semibold">ITI · NSQF</div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('streams')}
                className="btn-secondary px-4 py-2.5"
              >
                {t(lang, 'ctaExploreStreams')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Parent & Counselor Partnership Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="saas-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold text-[#172554]">
              {lang === 'te' ? 'విద్యార్థులు, తల్లిదండ్రులు & కౌన్సిలర్లు కలిసి' : 'Students, Parents & Counselors Together'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B]">
              {lang === 'te'
                ? 'తల్లిదండ్రుల సమ్మతి మరియు కౌన్సిలర్ మార్గదర్శకత్వం'
                : 'Guided Human Conversations, Supported by Safe AI'}
            </h2>
            <p className="text-base text-[#64748B] leading-relaxed">
              {lang === 'te'
                ? 'విద్యార్థుల నివేదికలను తల్లిదండ్రులు DPDP సమ్మతితో చూడవచ్చు. కౌన్సిలర్లు అనుమతి ఉన్న విద్యార్థులకు వ్యక్తిగత సూచనలు జోడించవచ్చు.'
                : 'Parents link via a Guardian Link Code to grant or withdraw DPDP consent anytime, while school counselors review authorized reports and add constructive human guidance.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('mentor')}
                className="btn-primary px-4 py-2.5"
              >
                <Sparkles className="w-4 h-4" />
                {t(lang, 'navMentor')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('parent')}
                className="btn-outline px-4 py-2.5"
              >
                <UserCheck className="w-4 h-4 text-[#2563EB]" />
                {lang === 'te' ? 'తల్లిదండ్రుల పోర్టల్' : 'Parent Portal'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="btn-press inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#64748B] hover:text-[#1E293B]"
              >
                <ShieldCheck className="w-4 h-4" />
                {t(lang, 'privacyTitle')}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[12px] overflow-hidden border border-[#E2E8F0] bg-[#F5F7FB] aspect-[4/3]">
              {!mentorImgFailed ? (
                <img
                  src="/src/assets/images/mentor_guidance_session_1797518348285.jpg"
                  alt="Indian career counselor discussing a printed career exploration report with a student and parent"
                  referrerPolicy="no-referrer"
                  onError={() => setMentorImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6">
                  <ShieldCheck className="w-10 h-10 text-[#172554]" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
