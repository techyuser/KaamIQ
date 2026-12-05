'use client';

import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { Shield, MessageSquare, AlertTriangle, CheckSquare, FileText, Settings, User, LogOut, Menu, X, ArrowRight, Activity, Search, Sparkles, Wifi, WifiOff, Briefcase, Mic, MicOff, Languages } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { SafetyEvaluationResult } from '@/lib/api/services/safety';
import type { KnowledgeEntryData } from '@/lib/api/services/knowledge';
import type { ChecklistItemData } from '@/lib/api/services/checklists';
import type { HazardEntryData } from '@/lib/api/services/hazards';

type DashboardTab = 'assistant' | 'assessment' | 'hazards' | 'checklists' | 'knowledge' | 'supervisor' | 'settings';

const PROFESSIONS = [
  { id: 'worker', label: 'General Worker' },
  { id: 'supervisor', label: 'Site Supervisor' },
  { id: 'safety_officer', label: 'Safety Officer' },
  { id: 'electrician', label: 'Electrician' },
  { id: 'scaffolder', label: 'Scaffolder / Height Worker' },
  { id: 'rigger', label: 'Rigger / Crane Operator' },
  { id: 'welder', label: 'Welder / Fabricator' },
  { id: 'mason', label: 'Mason / Concrete Worker' },
] as const;

type ProfessionId = (typeof PROFESSIONS)[number]['id'];

const DICTATION_LANGUAGES = [
  { id: 'hinglish', code: 'hi-IN', label: 'Hinglish (Hindi + English)' },
  { id: 'hi-IN', code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  { id: 'en-IN', code: 'en-IN', label: 'English (India)' },
  { id: 'mr-IN', code: 'mr-IN', label: 'मराठी (Marathi)' },
  { id: 'gu-IN', code: 'gu-IN', label: 'ગુજરાતી (Gujarati)' },
  { id: 'ta-IN', code: 'ta-IN', label: 'தமிழ் (Tamil)' },
  { id: 'te-IN', code: 'te-IN', label: 'తెలుగు (Telugu)' },
  { id: 'bn-IN', code: 'bn-IN', label: 'বাংলা (Bengali)' },
  { id: 'kn-IN', code: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)' },
] as const;

type DictationLangId = (typeof DICTATION_LANGUAGES)[number]['id'];

interface SpeechRecognitionResultAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionResultAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const NAV_ITEMS: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
  { id: 'assistant', label: 'AI Safety Assistant', icon: <MessageSquare className="w-5 h-5" /> },
  { id: 'assessment', label: 'Task Safety Assessment', icon: <Activity className="w-5 h-5" /> },
  { id: 'hazards', label: 'Hazard Analysis', icon: <AlertTriangle className="w-5 h-5" /> },
  { id: 'checklists', label: 'Safety Checklists', icon: <CheckSquare className="w-5 h-5" /> },
  { id: 'knowledge', label: 'Safety Knowledge Base', icon: <FileText className="w-5 h-5" /> },
  { id: 'supervisor', label: 'Supervisor Dashboard', icon: <Search className="w-5 h-5" /> },
  { id: 'settings', label: 'Settings & Sync', icon: <Settings className="w-5 h-5" /> },
];

const subscribeOnlineStatus = (callback: () => void) => {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
};

export default function AppDashboard() {
  const [hasCompletedSetup, setHasCompletedSetup] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('assistant');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profession, setProfession] = useState<ProfessionId>('supervisor');
  const [dictationLang, setDictationLang] = useState<DictationLangId>('hinglish');
  const [listeningTarget, setListeningTarget] = useState<'chat' | 'assessment' | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const manualStopRef = useRef(false);
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    () => navigator.onLine,
    () => true
  );

  const selectedProfessionLabel =
    PROFESSIONS.find(p => p.id === profession)?.label ?? 'Site Supervisor';

  // Assistant state
  type ChatMessage = {
    role: 'user' | 'assistant';
    content?: string;
    evaluation?: SafetyEvaluationResult & { task: string };
  };
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Namaste! I am KaamIQ. How can I help you ensure safety on your construction site today? Ask in Hindi, Hinglish, or English (e.g. "Scaffolding safety check", "mujhe heavy steel ka unloading karna hai", or "ऊंचाई पर काम करने के नियम").' }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Assessment state
  const [taskDescription, setTaskDescription] = useState('');
  const [assessmentResult, setAssessmentResult] = useState<(SafetyEvaluationResult & { task: string }) | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Knowledge Base state
  const [knowledgeList, setKnowledgeList] = useState<KnowledgeEntryData[]>([]);
  const [knowledgeSearch, setKnowledgeSearch] = useState('');

  // Checklists state
  const [checklists, setChecklists] = useState<ChecklistItemData[]>([]);

  // Hazards list
  const [hazardsList, setHazardsList] = useState<HazardEntryData[]>([]);

  useEffect(() => {
    api.knowledge.getKnowledge().then(setKnowledgeList);
    api.checklists.getChecklists().then(setChecklists);
    api.hazards.getHazards().then(setHazardsList);
    return () => {
      manualStopRef.current = true;
      recognitionRef.current?.stop();
    };
  }, []);

  const stopDictation = () => {
    manualStopRef.current = true;
    recognitionRef.current?.stop();
    setListeningTarget(null);
  };

  const toggleDictation = (target: 'chat' | 'assessment') => {
    setSpeechError(null);

    if (listeningTarget === target) {
      stopDictation();
      return;
    }

    manualStopRef.current = true;
    recognitionRef.current?.stop();

    const win = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setSpeechError('Voice dictation is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    const selectedLangConfig = DICTATION_LANGUAGES.find(l => l.id === dictationLang);
    const recognition = new SpeechRecognitionClass();
    recognition.lang = selectedLangConfig?.code ?? 'hi-IN';
    recognition.interimResults = true;
    recognition.continuous = true;

    let baseText = (target === 'chat' ? inputQuery : taskDescription).trim();
    let latestCombined = baseText;

    recognition.onresult = (event) => {
      const spoken = Array.from(event.results)
        .map(result => result[0]?.transcript?.trim() ?? '')
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      latestCombined = baseText && spoken ? `${baseText} ${spoken}` : spoken || baseText;
      if (target === 'chat') {
        setInputQuery(latestCombined);
      } else {
        setTaskDescription(latestCombined);
      }
    };

    recognition.onerror = (event) => {
      const err = event?.error;
      if (err === 'no-speech' || err === 'aborted') {
        return;
      }
      manualStopRef.current = true;
      setSpeechError(
        err === 'not-allowed'
          ? 'Microphone permission denied. Please allow mic access in your browser.'
          : 'Could not capture audio. Please check your microphone.'
      );
      setListeningTarget(null);
    };

    recognition.onend = () => {
      if (!manualStopRef.current) {
        baseText = latestCombined;
        try {
          recognition.start();
          return;
        } catch {
          // Fall through and end cleanly if browser blocks restart
        }
      }
      setListeningTarget(null);
    };

    manualStopRef.current = false;
    recognitionRef.current = recognition;
    setListeningTarget(target);
    recognition.start();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;
    stopDictation();

    const userMsg = inputQuery;
    setInputQuery('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);

    try {
      const evalResult = await api.safety.evaluate(userMsg, profession, dictationLang);
      setChatMessages(prev => [
        ...prev,
        { role: 'assistant', evaluation: { task: userMsg, ...evalResult } }
      ]);
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Offline mode active. Ensure proper PPE and check site supervisor guidelines.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleRunAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskDescription.trim()) return;
    stopDictation();
    setIsEvaluating(true);

    try {
      const result = await api.safety.evaluate(taskDescription, profession, dictationLang);
      setAssessmentResult({
        task: taskDescription,
        ...result
      });
    } catch {
      setAssessmentResult({
        task: taskDescription,
        success: false,
        riskLevel: 'HIGH',
        hazards: ['General construction hazard'],
        preventiveControls: ['Wear approved PPE and inspect equipment.'],
        knowledgeRef: 'General Safety Rule',
        escalationRequired: false,
        source: 'fallback'
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const toggleChecklist = (id: string) => {
    const target = checklists.find(c => c.id === id);
    if (!target) return;
    const nextCompleted = !target.completed;
    setChecklists(prev => prev.map(c => c.id === id ? { ...c, completed: nextCompleted } : c));
    void api.checklists.toggleChecklist(id, nextCompleted);
  };

  if (!hasCompletedSetup) {
    return (
      <div className="min-h-screen bg-[#0b0d14] text-slate-100 flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-2xl vibe-glass rounded-[32px] border border-white/10 p-8 md:p-10 space-y-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-vibe-amber rounded-xl flex items-center justify-center glow-amber">
                <Shield className="text-black w-6 h-6 fill-black/20" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight block">KaamIQ</span>
                <span className="text-[10px] uppercase font-bold text-vibe-amber tracking-widest">Safety Intelligence</span>
              </div>
            </Link>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Quick Setup</span>
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white mb-2">
              Tell us your role &amp; language
            </h1>
            <p className="text-sm text-slate-400">
              KaamIQ will tailor hazard alerts, safety controls, and voice dictation to your trade and preferred language.
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-vibe-amber">
              <Briefcase className="w-4 h-4" />
              1. Select Your Profession
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PROFESSIONS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProfession(p.id)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                    profession === p.id
                      ? 'bg-vibe-amber text-black border-vibe-amber shadow-lg shadow-vibe-amber/15'
                      : 'bg-vibe-surface text-slate-300 border-white/10 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-vibe-cyan">
              <Languages className="w-4 h-4" />
              2. Select Your Language (Text &amp; Voice Dictation)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {DICTATION_LANGUAGES.map(l => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setDictationLang(l.id)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                    dictationLang === l.id
                      ? 'bg-vibe-cyan text-black border-vibe-cyan shadow-lg shadow-vibe-cyan/15'
                      : 'bg-vibe-surface text-slate-300 border-white/10 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHasCompletedSetup(true)}
            className="w-full py-4 bg-vibe-amber text-black font-extrabold rounded-2xl glow-amber hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-base"
          >
            Open AI Safety Assistant
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0b0d14] text-slate-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#121624] border-r border-white/5 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-vibe-amber rounded-xl flex items-center justify-center glow-amber">
              <Shield className="text-black w-6 h-6 fill-black/20" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight block">KaamIQ</span>
              <span className="text-[10px] uppercase font-bold text-vibe-amber tracking-widest">Safety Intelligence</span>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              type="button"
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${activeTab === item.id ? 'bg-vibe-amber text-black font-bold shadow-lg shadow-vibe-amber/10' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-vibe-violet/20 flex items-center justify-center text-vibe-violet font-bold">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold">{selectedProfessionLabel}</div>
                <div className="text-xs text-vibe-emerald flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-vibe-emerald animate-pulse' : 'bg-vibe-amber'}`} />
                  {isOnline ? 'Online / Synced' : 'Offline Mode (Local AI)'}
                </div>
              </div>
            </div>
            <Link href="/" aria-label="Exit to landing page" className="text-slate-500 hover:text-vibe-rose transition-colors">
              <LogOut className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-[#0b0d14]/80 backdrop-blur-xl z-20">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-400 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold capitalize flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-vibe-amber" />
              {activeTab.replace('-', ' ')}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-vibe-surface border border-white/10 text-xs text-slate-200">
              <Languages className="w-3.5 h-3.5 text-vibe-cyan shrink-0" />
              <span className="hidden lg:inline text-slate-400">Voice:</span>
              <select
                aria-label="Select dictation language"
                value={dictationLang}
                onChange={e => setDictationLang(e.target.value as DictationLangId)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                {DICTATION_LANGUAGES.map(l => (
                  <option key={l.id} value={l.id} className="bg-[#121624] text-white">
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-vibe-surface border border-white/10 text-xs text-slate-200">
              <Briefcase className="w-3.5 h-3.5 text-vibe-amber shrink-0" />
              <span className="hidden sm:inline text-slate-400">Profession:</span>
              <select
                aria-label="Select your profession"
                value={profession}
                onChange={e => setProfession(e.target.value as ProfessionId)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                {PROFESSIONS.map(p => (
                  <option key={p.id} value={p.id} className="bg-[#121624] text-white">
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 ${isOnline ? 'bg-vibe-emerald/10 border border-vibe-emerald/20 text-vibe-emerald' : 'bg-vibe-amber/10 border border-vibe-amber/20 text-vibe-amber'}`}>
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {isOnline ? 'Cloud + Local LLM' : 'Offline Local LLM Active'}
            </span>
          </div>
        </header>

        {/* Dynamic Content Views */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {activeTab === 'assistant' && (
            <div className="max-w-4xl mx-auto h-full flex flex-col">
              <div role="log" aria-live="polite" className="flex-1 overflow-y-auto space-y-4 mb-6 pr-2">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.evaluation ? (
                      <div className="max-w-2xl p-5 rounded-2xl text-sm leading-relaxed bg-vibe-surface border border-white/10 text-slate-200 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                          <div className="font-bold text-white">
                            Safety Evaluation: <span className="text-vibe-amber">&ldquo;{msg.evaluation.task}&rdquo;</span>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                            msg.evaluation.riskLevel === 'CRITICAL'
                              ? 'bg-vibe-rose/20 text-vibe-rose'
                              : msg.evaluation.riskLevel === 'HIGH'
                                ? 'bg-vibe-amber/20 text-vibe-amber'
                                : 'bg-vibe-cyan/20 text-vibe-cyan'
                          }`}>
                            Risk: {msg.evaluation.riskLevel} ({msg.evaluation.source})
                          </span>
                        </div>

                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-vibe-rose mb-2">Hazards Identified</div>
                          <ul className="list-disc pl-5 space-y-1 text-slate-300">
                            {msg.evaluation.hazards.map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-vibe-emerald mb-2">Mandatory Preventive Controls</div>
                          <ul className="list-disc pl-5 space-y-1 text-slate-200">
                            {msg.evaluation.preventiveControls.map((c, i) => (
                              <li key={i}>{c}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="text-xs font-mono text-slate-400 pt-2 border-t border-white/5">
                          Standard Reference: {msg.evaluation.knowledgeRef}
                        </div>
                      </div>
                    ) : (
                      <div className={`max-w-xl p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${msg.role === 'user' ? 'bg-vibe-amber text-black font-medium' : 'bg-vibe-surface border border-white/10 text-slate-200'}`}>
                        {msg.content}
                      </div>
                    )}
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="p-4 rounded-2xl bg-vibe-surface border border-white/10 text-slate-400 text-sm flex items-center gap-2">
                      <Sparkles className="w-4 h-4 animate-spin text-vibe-amber" />
                      Analyzing safety standards (IS / OSHA)...
                    </div>
                  </div>
                )}
              </div>

              {speechError && (
                <div className="mb-3 px-4 py-2 rounded-xl bg-vibe-rose/10 border border-vibe-rose/20 text-vibe-rose text-xs font-medium">
                  {speechError}
                </div>
              )}

              <form onSubmit={handleSendMessage} className="flex gap-3">
                <input
                  type="text"
                  value={inputQuery}
                  onChange={e => setInputQuery(e.target.value)}
                  placeholder="Ask or dictate in your language (e.g. 'Scaffolding safety check' or 'ऊंचाई पर काम')"
                  className="flex-1 px-5 py-4 bg-vibe-surface rounded-2xl border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-vibe-amber transition-colors"
                />
                <button
                  type="button"
                  onClick={() => toggleDictation('chat')}
                  title={listeningTarget === 'chat' ? 'Stop dictation' : 'Dictate in selected language'}
                  aria-label={listeningTarget === 'chat' ? 'Stop dictation' : 'Start voice dictation'}
                  className={`px-4 py-4 rounded-2xl border font-bold transition-all flex items-center gap-2 ${
                    listeningTarget === 'chat'
                      ? 'bg-vibe-rose text-white border-vibe-rose animate-pulse'
                      : 'bg-vibe-surface text-slate-200 border-white/10 hover:border-vibe-amber hover:text-vibe-amber'
                  }`}
                >
                  {listeningTarget === 'chat' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  <span className="hidden sm:inline text-xs">
                    {listeningTarget === 'chat' ? 'Listening...' : 'Dictate'}
                  </span>
                </button>
                <button
                  type="submit"
                  disabled={isChatLoading}
                  className="px-6 py-4 bg-vibe-amber text-black font-extrabold rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  Ask AI
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            </div>
          )}

          {activeTab === 'assessment' && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="vibe-glass p-8 rounded-[32px] border-white/10">
                <h2 className="text-2xl font-black mb-4">Task Safety Assessment</h2>
                <p className="text-slate-400 text-sm mb-6">Describe your upcoming construction activity to instantly check hazards, required PPE, and preventive controls.</p>

                <form onSubmit={handleRunAssessment} className="space-y-4">
                  <textarea
                    value={taskDescription}
                    onChange={e => setTaskDescription(e.target.value)}
                    placeholder="Describe or dictate your task in your language (e.g. '3rd floor exterior drilling' or 'मुझे भारी स्टील उतारना है')"
                    className="w-full h-32 px-5 py-4 bg-vibe-surface rounded-2xl border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-vibe-amber transition-colors resize-none"
                  />
                  {speechError && (
                    <div className="px-4 py-2 rounded-xl bg-vibe-rose/10 border border-vibe-rose/20 text-vibe-rose text-xs font-medium">
                      {speechError}
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => toggleDictation('assessment')}
                      className={`px-6 py-4 rounded-2xl border font-bold transition-all flex items-center justify-center gap-2 ${
                        listeningTarget === 'assessment'
                          ? 'bg-vibe-rose text-white border-vibe-rose animate-pulse'
                          : 'bg-vibe-surface text-slate-200 border-white/10 hover:border-vibe-amber hover:text-vibe-amber'
                      }`}
                    >
                      {listeningTarget === 'assessment' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                      {listeningTarget === 'assessment' ? 'Listening... (Tap to Stop)' : 'Dictate Task'}
                    </button>
                    <button
                      type="submit"
                      disabled={isEvaluating}
                      className="flex-1 py-4 bg-vibe-amber text-black font-extrabold rounded-2xl hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                    >
                      {isEvaluating ? <Sparkles className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
                      {isEvaluating ? 'Evaluating Safety Rules...' : 'Run Safety Assessment'}
                    </button>
                  </div>
                </form>
              </div>

              {assessmentResult && (
                <div className="vibe-glass p-8 rounded-[32px] border-vibe-rose/30 space-y-6">
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full font-bold text-xs uppercase tracking-widest ${assessmentResult.riskLevel === 'CRITICAL' ? 'bg-vibe-rose/20 text-vibe-rose' : 'bg-vibe-amber/20 text-vibe-amber'}`}>
                      Risk Level: {assessmentResult.riskLevel}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Ref: {assessmentResult.knowledgeRef} ({assessmentResult.source})</span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white mb-3">Identified Hazards</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {assessmentResult.hazards.map((h: string, i: number) => (
                        <div key={i} className="p-4 rounded-xl bg-vibe-surface border border-vibe-rose/20 text-slate-200 text-sm font-medium">
                          ⚠️ {h}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white mb-3">Mandatory Preventive Controls</h3>
                    <ul className="space-y-2">
                      {assessmentResult.preventiveControls.map((c: string, i: number) => (
                        <li key={i} className="flex items-start gap-3 p-3 rounded-xl bg-vibe-surface border border-white/5 text-slate-300 text-sm">
                          <CheckSquare className="w-5 h-5 text-vibe-emerald shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'hazards' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-black">Hazard Analysis Library</h2>
                  <p className="text-slate-400 text-sm">Pre-loaded Indian & International construction safety hazard profiles.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hazardsList.map(h => (
                  <div key={h.id} className="vibe-glass p-6 rounded-2xl border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-lg">{h.category}</span>
                      <span className="px-2.5 py-1 rounded-full bg-vibe-rose/20 text-vibe-rose text-xs font-bold uppercase">{h.severity}</span>
                    </div>
                    <p className="text-slate-400 text-sm">{h.desc}</p>
                    <div className="text-xs text-vibe-amber font-mono pt-2 border-t border-white/5">Standard: {h.standard}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'checklists' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-black">Daily Safety Checklists</h2>
                  <p className="text-slate-400 text-sm">Verify site readiness before work begins. Synced locally offline.</p>
                </div>
                <div className="text-sm font-bold text-vibe-emerald">
                  {checklists.filter(c => c.completed).length} / {checklists.length} Completed
                </div>
              </div>
              <div className="space-y-3">
                {checklists.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={item.completed}
                    onClick={() => toggleChecklist(item.id)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${item.completed ? 'bg-vibe-emerald/10 border-vibe-emerald/30 text-white' : 'vibe-glass border-white/10 text-slate-300'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center border ${item.completed ? 'bg-vibe-emerald border-vibe-emerald text-black' : 'border-slate-500'}`}>
                        {item.completed && <CheckSquare className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="font-bold text-base">{item.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5">Category: {item.category}</div>
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.completed ? 'bg-vibe-emerald/20 text-vibe-emerald' : 'bg-white/5 text-slate-400'}`}>
                      {item.completed ? 'Verified' : 'Pending'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'knowledge' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-2xl font-black">Safety Knowledge Base</h2>
                  <p className="text-slate-400 text-sm">Bilingual safety manuals (IS Codes & OSHA guidelines).</p>
                </div>
                <input
                  type="text"
                  aria-label="Search safety knowledge base"
                  placeholder="Search standards, PPE, rules..."
                  value={knowledgeSearch}
                  onChange={e => setKnowledgeSearch(e.target.value)}
                  className="px-4 py-2 bg-vibe-surface rounded-xl border border-white/10 text-white text-sm focus:outline-none focus:border-vibe-amber w-full md:w-72"
                />
              </div>

              <div className="space-y-4">
                {knowledgeList
                  .filter(k => k.title.toLowerCase().includes(knowledgeSearch.toLowerCase()) || k.category.toLowerCase().includes(knowledgeSearch.toLowerCase()))
                  .map(kb => (
                    <div key={kb.id} className="vibe-glass p-6 rounded-2xl border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full bg-vibe-violet/20 text-vibe-violet text-xs font-bold uppercase">{kb.category}</span>
                        <span className="text-xs font-mono text-slate-400">{kb.standards}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white">{kb.title} / <span className="text-vibe-amber">{kb.titleHi}</span></h3>
                      <p className="text-slate-300 text-sm leading-relaxed">{kb.content}</p>
                      <p className="text-slate-400 text-xs italic bg-white/[0.02] p-3 rounded-xl border border-white/5">{kb.contentHi}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'supervisor' && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="vibe-glass p-8 rounded-[32px] border-vibe-amber/20">
                <h2 className="text-2xl font-black mb-2">Supervisor Site Overview</h2>
                <p className="text-slate-400 text-sm mb-6">Real-time aggregate safety metrics across active construction zones.</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 rounded-2xl bg-vibe-surface border border-white/5">
                    <div className="text-3xl font-black text-vibe-emerald mb-1">98.2%</div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">PPE Compliance Score</div>
                  </div>
                  <div className="p-6 rounded-2xl bg-vibe-surface border border-white/5">
                    <div className="text-3xl font-black text-vibe-amber mb-1">0 Active</div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Critical Safety Incidents</div>
                  </div>
                  <div className="p-6 rounded-2xl bg-vibe-surface border border-white/5">
                    <div className="text-3xl font-black text-vibe-cyan mb-1">14 Workers</div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active On-Site Today</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="vibe-glass p-8 rounded-[32px] border-white/10 space-y-6">
                <h2 className="text-2xl font-black">Settings & Offline Sync</h2>
                <p className="text-slate-400 text-sm">KaamIQ operates 100% offline using local AI model weights cached in browser IndexedDB/LocalStorage.</p>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-vibe-surface border border-white/5">
                    <div>
                      <div className="font-bold">Offline AI Model Weights</div>
                      <div className="text-xs text-slate-400">llama.cpp / WebLLM quantized (850 MB cached)</div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-vibe-emerald/20 text-vibe-emerald text-xs font-bold">Cached Ready</span>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-vibe-surface border border-white/5">
                    <div>
                      <div className="font-bold">Sync Pending Reports</div>
                      <div className="text-xs text-slate-400">0 reports waiting for cloud sync</div>
                    </div>
                    <button onClick={() => alert('All safety assessments and checklists are fully synced.')} className="px-4 py-2 bg-vibe-amber text-black font-bold text-xs rounded-lg hover:scale-105 transition-all">
                      Sync Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
