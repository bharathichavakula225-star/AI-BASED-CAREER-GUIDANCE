import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Lock,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { auth } from '@/src/firebase';
import type {
  AssessmentResultData,
  Language,
  RecommendationItem,
  StudentProfileData,
} from '@/src/types/career';
import type { UnifiedAIResponse } from '@/src/lib/aiSafety';
import { askCareerMentor, buildSafeStudentContext } from '@/src/services/aiService';
import { UnifiedAIResponseCard } from '@/src/components/UnifiedAIResponseCard';
import { useToast } from '@/src/components/ToastContext';
import { t } from '@/src/i18n/translations';

interface LegacyStructuredReply {
  reply?: string;
  whySuggestedOrRelevant?: string;
  skillsToDevelop?: string[];
  educationOptions?: string[];
  practicalNextSteps?: string[];
  clarifyingQuestion?: string;
  informationGapNote?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  structured?: UnifiedAIResponse | LegacyStructuredReply;
}

interface SavedConversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

interface AIMentorPageProps {
  lang: Language;
  isAuthenticated: boolean;
  studentUid?: string;
  profile: StudentProfileData | null;
  latestResult: AssessmentResultData | null;
  recommendations: RecommendationItem[];
  initialPrompt?: string;
  onRequireAuth: () => void;
}

function normalizeToUnified(
  raw: UnifiedAIResponse | LegacyStructuredReply | undefined,
  fallbackText: string,
  lang: Language
): UnifiedAIResponse {
  if (raw && 'summary' in raw && typeof raw.summary === 'string') {
    return raw as UnifiedAIResponse;
  }
  const legacy = (raw || {}) as LegacyStructuredReply;
  return {
    summary: legacy.reply || fallbackText,
    career_options: [],
    matching_reasons: legacy.whySuggestedOrRelevant ? [legacy.whySuggestedOrRelevant] : [],
    strengths: [],
    skills_to_develop: Array.isArray(legacy.skillsToDevelop) ? legacy.skillsToDevelop : [],
    education_pathways: Array.isArray(legacy.educationOptions) ? legacy.educationOptions : [],
    alternative_options: [],
    next_steps: Array.isArray(legacy.practicalNextSteps) ? legacy.practicalNextSteps : [],
    limitations:
      legacy.informationGapNote ||
      (lang === 'te'
        ? 'ఇది అన్వేషణాత్మక మార్గదర్శనం మాత్రమే.'
        : 'Exploratory educational guidance only—not a definitive prediction.'),
    clarifying_question: legacy.clarifyingQuestion || '',
  };
}

export function AIMentorPage({
  lang,
  isAuthenticated,
  studentUid = 'guest',
  profile,
  latestResult,
  recommendations,
  initialPrompt = '',
  onRequireAuth,
}: AIMentorPageProps) {
  const { showToast } = useToast();
  const storageKey = `aicn_mentor_sessions_${studentUid}`;

  const loadedStorageKeyRef = useRef<string>(storageKey);
  const [conversations, setConversations] = useState<SavedConversation[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as SavedConversation[]) : [];
    } catch {
      return [];
    }
  });
  const [activeSessionId, setActiveSessionId] = useState<string>(() => `chat_${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState(initialPrompt);
  const [useStudentContext, setUseStudentContext] = useState(
    Boolean(profile && (profile.consentStatus === 'verified' || profile.classLevel))
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (profile) {
      setUseStudentContext(Boolean(profile.consentStatus === 'verified' || profile.classLevel));
    }
  }, [profile]);

  useEffect(() => {
    if (loadedStorageKeyRef.current !== storageKey) {
      loadedStorageKeyRef.current = storageKey;
      try {
        const raw = localStorage.getItem(storageKey);
        setConversations(raw ? (JSON.parse(raw) as SavedConversation[]) : []);
      } catch {
        setConversations([]);
      }
      setActiveSessionId(`chat_${Date.now()}`);
      setMessages([]);
      setErrorMsg('');
    }
  }, [storageKey]);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    if (loadedStorageKeyRef.current !== storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(conversations.slice(0, 10)));
    } catch {
      // Ignore storage quota issues
    }
  }, [conversations, storageKey]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const starterPrompts =
    lang === 'te'
      ? [
          '10వ తరగతి తర్వాత MPC మరియు పాలిటెక్నిక్ మధ్య తేడాలు ఏమిటి?',
          'BiPC తీసుకుంటే వైద్యం కాకుండా ఇంకా ఏ కెరీర్ అవకాశాలు ఉంటాయి?',
          '9వ తరగతిలో నేను ఏ నైపుణ్యాలు సాధన చేయవచ్చు?',
        ]
      : [
          'Compare MPC vs Polytechnic Diploma after Class 10 without bias.',
          'What career options exist with BiPC besides MBBS?',
          'What practical projects can a Class 9 student do to explore design or coding?',
        ];

  const startNewChat = () => {
    setActiveSessionId(`chat_${Date.now()}`);
    setMessages([]);
    setErrorMsg('');
  };

  const loadSession = (session: SavedConversation) => {
    setActiveSessionId(session.id);
    setMessages(session.messages);
    setErrorMsg('');
  };

  const deleteSession = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeSessionId === id) {
      startNewChat();
    }
    showToast(lang === 'te' ? 'సంభాషణ తొలగించబడింది.' : 'Conversation removed.', 'info');
  };

  const persistCurrentMessages = (nextMsgs: ChatMessage[]) => {
    if (nextMsgs.length === 0) return;
    const firstUserMsg = nextMsgs.find((m) => m.role === 'user')?.text || 'Career Exploration';
    const title = firstUserMsg.length > 44 ? `${firstUserMsg.slice(0, 44)}...` : firstUserMsg;
    const updatedSession: SavedConversation = {
      id: activeSessionId,
      title,
      updatedAt: new Date().toLocaleDateString(),
      messages: nextMsgs,
    };
    setConversations((prev) => {
      const others = prev.filter((c) => c.id !== activeSessionId);
      return [updatedSession, ...others].slice(0, 10);
    });
  };

  const sendMessage = async (textOverride?: string) => {
    const promptText = (textOverride ?? input).trim();
    if (!promptText || loading) return;

    if (!isAuthenticated || !auth.currentUser) {
      onRequireAuth();
      return;
    }

    setErrorMsg('');
    const previousMessages = messages;
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: promptText,
    };
    const nextHistory = [...previousMessages, userMsg];
    setMessages(nextHistory);
    persistCurrentMessages(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const safeContext =
        useStudentContext && profile
          ? buildSafeStudentContext({ profile, latestResult, recommendations })
          : null;

      const structured = await askCareerMentor({
        message: promptText,
        language: lang,
        history: previousMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        useStudentContext: Boolean(safeContext),
        studentContext: safeContext,
      });

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: structured.summary,
        structured,
      };
      const withReply = [...nextHistory, assistantMsg];
      setMessages(withReply);
      persistCurrentMessages(withReply);
    } catch (err) {
      setMessages(previousMessages);
      persistCurrentMessages(previousMessages);
      if (!textOverride) setInput(promptText);
      const msg = err instanceof Error ? err.message : t(lang, 'errorGeneric');
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[#172554] text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-[#2563EB]" />
            <span>{lang === 'te' ? 'తెలుగు & ఇంగ్లీష్ మార్గదర్శకత్వం' : 'Bilingual Grounded Guidance'}</span>
          </div>
          <h1 className="page-title">
            {t(lang, 'mentorTitle')}
          </h1>
          <p className="text-sm text-[#64748B]">{t(lang, 'mentorSubtitle')}</p>
        </div>

        {isAuthenticated && (
          <button
            type="button"
            onClick={startNewChat}
            className="btn-secondary text-xs px-3.5 py-2 border border-blue-200 self-start"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{lang === 'te' ? 'కొత్త చాట్' : 'New Conversation'}</span>
          </button>
        )}
      </div>

      {!isAuthenticated ? (
        <div className="saas-card p-10 text-center space-y-4 max-w-2xl mx-auto">
          <Lock className="w-8 h-8 text-[#172554] mx-auto" />
          <h2 className="text-lg font-semibold text-[#1E293B]">
            {lang === 'te' ? 'AI మెంటార్ కోసం సైన్ ఇన్ చేయండి' : 'Sign in to chat with AI Career Mentor'}
          </h2>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            {lang === 'te'
              ? 'విద్యార్థుల భద్రత కోసం AI మెంటార్ సైన్ ఇన్ చేసిన ఖాతాలకు మాత్రమే అందుబాటులో ఉంటుంది. వ్యక్తిగత వివరాలు AI శిక్షణకు ఉపయోగించబడవు.'
              : 'For student safety and authenticated guidance, please sign in with Google. Personal identifiers are never sent or used to train AI models.'}
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="btn-primary px-5 py-2.5"
          >
            {t(lang, 'signIn')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Conversation History Rail */}
          <aside className="lg:col-span-3 saas-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-[#1E293B]">
                {lang === 'te' ? 'గత చాట్‌లు' : 'Saved Conversations'}
              </h2>
              <span className="text-[11px] font-mono-num text-[#64748B]">{conversations.length}</span>
            </div>

            {conversations.length === 0 ? (
              <p className="text-xs text-[#64748B] py-4 text-center">
                {lang === 'te'
                  ? 'మీ సంభాషణలు ఇక్కడ సేవ్ చేయబడతాయి.'
                  : 'Your exploration chats will appear here.'}
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`group flex items-center justify-between gap-2 p-2.5 rounded-[8px] border text-xs transition-colors ${
                      conv.id === activeSessionId
                        ? 'bg-blue-50/80 border-[#2563EB]/30 text-[#172554]'
                        : 'bg-[#F5F7FB] border-[#E2E8F0] text-[#1E293B] hover:bg-slate-100/70'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => loadSession(conv)}
                      className="flex-1 text-left min-w-0"
                    >
                      <span className="font-medium block truncate">{conv.title}</span>
                      <span className="text-[10px] text-[#64748B]">{conv.updatedAt}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSession(conv.id)}
                      className="text-slate-400 hover:text-[#DC2626] p-1 shrink-0"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B] leading-relaxed">
              {lang === 'te'
                ? 'AI మెంటార్ అన్వేషణ కోసం మాత్రమే; ఖచ్చితమైన కెరీర్ అంచనా వేయదు.'
                : 'Disclaimer: AI guidance supports exploration only and never makes definitive career decisions.'}
            </div>
          </aside>

          {/* Main Chat Panel */}
          <div className="lg:col-span-9 saas-card overflow-hidden flex flex-col">
            {/* Privacy & Context Opt-In Bar */}
            <div className="px-5 py-3 bg-[#F5F7FB] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#1E293B]">
                <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span>
                  {lang === 'te'
                    ? 'వ్యక్తిగత పేరు/ఈమెయిల్ పంపబడవు · సర్వర్ స్టోరేజ్ లేదు'
                    : 'Zero PII sent · No server prompt retention'}
                </span>
              </div>
              {profile && (
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#1E293B] font-medium">
                  <input
                    type="checkbox"
                    checked={useStudentContext}
                    onChange={(e) => setUseStudentContext(e.target.checked)}
                    className="rounded border-slate-300 text-[#172554] focus:ring-[#2563EB]"
                  />
                  <span>
                    {lang === 'te'
                      ? 'నా అసెస్‌మెంట్ & ఆసక్తుల సందర్భాన్ని ఉపయోగించు'
                      : 'Include anonymized assessment & subject context'}
                  </span>
                </label>
              )}
            </div>

            {/* Conversation Viewport */}
            <div className="p-5 space-y-5 min-h-[380px] max-h-[580px] overflow-y-auto">
              {messages.length === 0 ? (
                <div className="space-y-4 py-8">
                  <p className="text-sm text-[#64748B] text-center">
                    {lang === 'te'
                      ? 'కింది ప్రశ్నలలో ఒకదాన్ని ఎంచుకోండి లేదా మీ స్వంత ప్రశ్న అడగండి:'
                      : 'Choose a starter question below or type your own in English or Telugu:'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {starterPrompts.map((sp, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => void sendMessage(sp)}
                        className="app-subpanel p-4 text-left text-xs font-medium text-[#1E293B] hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors"
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'user' ? (
                      <div className="max-w-[82%] px-4 py-3 rounded-[12px] bg-[#172554] text-white text-sm leading-relaxed">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="max-w-[94%] w-full">
                        <UnifiedAIResponseCard
                          lang={lang}
                          compact
                          response={normalizeToUnified(msg.structured, msg.text, lang)}
                          onSelectSuggestion={(q) => setInput(q)}
                        />
                      </div>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="app-subpanel inline-flex items-center gap-2 p-3.5 text-xs text-[#64748B]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#172554]" />
                  <span>
                    {lang === 'te' ? 'సమాధానం సిద్ధం అవుతోంది...' : 'Thinking carefully with verified guidance...'}
                  </span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {errorMsg && (
              <div className="app-alert app-alert-danger mx-5 mb-3 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-[#E2E8F0] bg-white flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t(lang, 'mentorPlaceholder')}
                maxLength={1200}
                className="app-input flex-1"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="btn-primary px-5 py-2.5"
              >
                <Send className="w-4 h-4" />
                <span>{t(lang, 'send')}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
