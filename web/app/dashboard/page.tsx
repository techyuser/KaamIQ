'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  Briefcase,
  CheckSquare,
  FileText,
  Languages,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Shield,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { ChecklistItemData } from '@/lib/api/services/checklists';
import type { HazardEntryData } from '@/lib/api/services/hazards';
import type { KnowledgeEntryData } from '@/lib/api/services/knowledge';
import type { SafetyEvaluationResult } from '@/lib/api/services/safety';
import {
  DICTATION_LANGUAGES,
  PROFESSIONS,
  type DashboardTab,
  type DictationLangId,
  type ProfessionId,
} from '@/lib/constants/safety';
import { useVoiceDictation } from '@/lib/hooks/useVoiceDictation';
import { AssessmentView } from '@/components/dashboard/AssessmentView';
import { AssistantView, type ChatMessage } from '@/components/dashboard/AssistantView';
import {
  ChecklistsView,
  HazardsView,
  KnowledgeView,
  SettingsView,
  SupervisorView,
} from '@/components/dashboard/SafetyTabs';
import { SetupScreen } from '@/components/dashboard/SetupScreen';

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

  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    () => navigator.onLine,
    () => true
  );

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Namaste! I am KaamIQ. How can I help you ensure safety on your construction site today? Ask in Hindi, Hinglish, or English (e.g. "Scaffolding safety check", "mujhe heavy steel ka unloading karna hai", or "ऊंचाई पर काम करने के नियम").',
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const [taskDescription, setTaskDescription] = useState('');
  const [assessmentResult, setAssessmentResult] = useState<(SafetyEvaluationResult & { task: string }) | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const [knowledgeList, setKnowledgeList] = useState<KnowledgeEntryData[]>([]);
  const [knowledgeSearch, setKnowledgeSearch] = useState('');
  const [checklists, setChecklists] = useState<ChecklistItemData[]>([]);
  const [hazardsList, setHazardsList] = useState<HazardEntryData[]>([]);

  const { listeningTarget, speechError, toggleDictation, stopDictation } = useVoiceDictation(
    dictationLang,
    (target, text) => {
      if (target === 'chat') {
        setInputQuery(text);
      } else {
        setTaskDescription(text);
      }
    }
  );

  useEffect(() => {
    api.knowledge.getKnowledge().then(setKnowledgeList);
    api.checklists.getChecklists().then(setChecklists);
    api.hazards.getHazards().then(setHazardsList);
  }, []);

  const selectedProfessionLabel =
    PROFESSIONS.find(p => p.id === profession)?.label ?? 'Site Supervisor';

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
        { role: 'assistant', evaluation: { task: userMsg, ...evalResult } },
      ]);
    } catch {
      setChatMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: '⚠️ Offline mode active. Ensure proper PPE and check site supervisor guidelines.',
        },
      ]);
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
      setAssessmentResult({ task: taskDescription, ...result });
    } catch {
      setAssessmentResult({
        task: taskDescription,
        success: false,
        riskLevel: 'HIGH',
        hazards: ['General construction hazard'],
        preventiveControls: ['Wear approved PPE and inspect equipment.'],
        knowledgeRef: 'General Safety Rule',
        escalationRequired: false,
        source: 'fallback',
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const toggleChecklist = (id: string) => {
    const target = checklists.find(c => c.id === id);
    if (!target) return;
    const nextCompleted = !target.completed;
    setChecklists(prev => prev.map(c => (c.id === id ? { ...c, completed: nextCompleted } : c)));
    void api.checklists.toggleChecklist(id, nextCompleted);
  };

  if (!hasCompletedSetup) {
    return (
      <SetupScreen
        profession={profession}
        dictationLang={dictationLang}
        onSelectProfession={setProfession}
        onSelectLanguage={setDictationLang}
        onComplete={() => setHasCompletedSetup(true)}
      />
    );
  }

  return (
    <div className="flex h-screen bg-[#0b0d14] text-slate-100 overflow-hidden font-sans">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:bg-vibe-amber focus:text-black focus:font-bold focus:rounded-lg"
      >
        Skip to main content
      </a>
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#121624] border-r border-white/5 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-vibe-amber rounded-xl flex items-center justify-center glow-amber">
              <Shield className="text-black w-6 h-6 fill-black/20" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight block">KaamIQ</span>
              <span className="text-[10px] uppercase font-bold text-vibe-amber tracking-widest">
                Safety Intelligence
              </span>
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

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto" aria-label="Dashboard sections">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              type="button"
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                activeTab === item.id
                  ? 'bg-vibe-amber text-black font-bold shadow-lg shadow-vibe-amber/10'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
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
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isOnline ? 'bg-vibe-emerald animate-pulse' : 'bg-vibe-amber'
                    }`}
                  />
                  {isOnline ? 'Online / Synced' : 'Offline Mode (Local AI)'}
                </div>
              </div>
            </div>
            <Link
              href="/"
              aria-label="Exit to landing page"
              className="text-slate-500 hover:text-vibe-rose transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </aside>

      <main id="dashboard-main" className="flex-1 flex flex-col min-w-0 overflow-hidden">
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
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 ${
                isOnline
                  ? 'bg-vibe-emerald/10 border border-vibe-emerald/20 text-vibe-emerald'
                  : 'bg-vibe-amber/10 border border-vibe-amber/20 text-vibe-amber'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {isOnline ? 'Cloud + Local LLM' : 'Offline Local LLM Active'}
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {activeTab === 'assistant' && (
            <AssistantView
              messages={chatMessages}
              inputQuery={inputQuery}
              isLoading={isChatLoading}
              isListening={listeningTarget === 'chat'}
              speechError={speechError}
              onInputChange={setInputQuery}
              onToggleDictation={() => toggleDictation('chat', inputQuery)}
              onSubmit={handleSendMessage}
            />
          )}
          {activeTab === 'assessment' && (
            <AssessmentView
              taskDescription={taskDescription}
              assessmentResult={assessmentResult}
              isEvaluating={isEvaluating}
              isListening={listeningTarget === 'assessment'}
              speechError={speechError}
              onTaskChange={setTaskDescription}
              onToggleDictation={() => toggleDictation('assessment', taskDescription)}
              onSubmit={handleRunAssessment}
            />
          )}
          {activeTab === 'hazards' && <HazardsView hazardsList={hazardsList} />}
          {activeTab === 'checklists' && (
            <ChecklistsView checklists={checklists} onToggle={toggleChecklist} />
          )}
          {activeTab === 'knowledge' && (
            <KnowledgeView
              knowledgeList={knowledgeList}
              searchQuery={knowledgeSearch}
              onSearchChange={setKnowledgeSearch}
            />
          )}
          {activeTab === 'supervisor' && (
            <SupervisorView
              completedChecklists={checklists.filter(c => c.completed).length}
              totalChecklists={checklists.length}
              hazardsCount={hazardsList.length}
              assessmentsCount={chatMessages.filter(m => Boolean(m.evaluation)).length + (assessmentResult ? 1 : 0)}
            />
          )}
          {activeTab === 'settings' && <SettingsView />}
        </div>
      </main>
    </div>
  );
}
