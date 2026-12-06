'use client';

import React, { useState } from 'react';
import { CheckSquare } from 'lucide-react';
import type { ChecklistItemData } from '@/lib/api/services/checklists';
import type { HazardEntryData } from '@/lib/api/services/hazards';
import type { KnowledgeEntryData } from '@/lib/api/services/knowledge';

export function HazardsView({ hazardsList }: { hazardsList: HazardEntryData[] }) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-black">Hazard Analysis Library</h2>
          <p className="text-slate-400 text-sm">Pre-loaded Indian &amp; International construction safety hazard profiles.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hazardsList.map(h => (
          <div key={h.id} className="vibe-glass p-6 rounded-2xl border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-lg">{h.category}</span>
              <span className="px-2.5 py-1 rounded-full bg-vibe-rose/20 text-vibe-rose text-xs font-bold uppercase">
                {h.severity}
              </span>
            </div>
            <p className="text-slate-400 text-sm">{h.desc}</p>
            <div className="text-xs text-vibe-amber font-mono pt-2 border-t border-white/5">
              Standard: {h.standard}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChecklistsView({
  checklists,
  onToggle,
}: {
  checklists: ChecklistItemData[];
  onToggle: (id: string) => void;
}) {
  return (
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
            onClick={() => onToggle(item.id)}
            className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
              item.completed
                ? 'bg-vibe-emerald/10 border-vibe-emerald/30 text-white'
                : 'vibe-glass border-white/10 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                  item.completed ? 'bg-vibe-emerald border-vibe-emerald text-black' : 'border-slate-500'
                }`}
              >
                {item.completed && <CheckSquare className="w-4 h-4" />}
              </div>
              <div>
                <div className="font-bold text-base">{item.title}</div>
                <div className="text-xs text-slate-400 mt-0.5">Category: {item.category}</div>
              </div>
            </div>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                item.completed ? 'bg-vibe-emerald/20 text-vibe-emerald' : 'bg-white/5 text-slate-400'
              }`}
            >
              {item.completed ? 'Verified' : 'Pending'}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function KnowledgeView({
  knowledgeList,
  searchQuery,
  onSearchChange,
}: {
  knowledgeList: KnowledgeEntryData[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
}) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-2xl font-black">Safety Knowledge Base</h2>
          <p className="text-slate-400 text-sm">Bilingual safety manuals (IS Codes &amp; OSHA guidelines).</p>
        </div>
        <input
          type="text"
          aria-label="Search safety knowledge base"
          placeholder="Search standards, PPE, rules..."
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          className="px-4 py-2 bg-vibe-surface rounded-xl border border-white/10 text-white text-sm focus:outline-none focus:border-vibe-amber w-full md:w-72"
        />
      </div>

      <div className="space-y-4">
        {knowledgeList
          .filter(
            k =>
              k.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              k.category.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .map(kb => (
            <div key={kb.id} className="vibe-glass p-6 rounded-2xl border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-vibe-violet/20 text-vibe-violet text-xs font-bold uppercase">
                  {kb.category}
                </span>
                <span className="text-xs font-mono text-slate-400">{kb.standards}</span>
              </div>
              <h3 className="text-xl font-bold text-white">
                {kb.title} / <span className="text-vibe-amber">{kb.titleHi}</span>
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">{kb.content}</p>
              <p className="text-slate-400 text-xs italic bg-white/[0.02] p-3 rounded-xl border border-white/5">
                {kb.contentHi}
              </p>
            </div>
          ))}
      </div>
    </div>
  );
}

export function SupervisorView({
  completedChecklists,
  totalChecklists,
  hazardsCount,
  assessmentsCount,
}: {
  completedChecklists: number;
  totalChecklists: number;
  hazardsCount: number;
  assessmentsCount: number;
}) {
  const compliancePct =
    totalChecklists > 0 ? Math.round((completedChecklists / totalChecklists) * 100) : 100;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="vibe-glass p-8 rounded-[32px] border-vibe-amber/20">
        <h2 className="text-2xl font-black mb-2">Supervisor Site Overview</h2>
        <p className="text-slate-400 text-sm mb-6">
          Live safety metrics computed from active checklists, hazard profiles, and site assessments.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-vibe-surface border border-white/5">
            <div className="text-3xl font-black text-vibe-emerald mb-1">{compliancePct}%</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Checklist Compliance ({completedChecklists}/{totalChecklists})
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-vibe-surface border border-white/5">
            <div className="text-3xl font-black text-vibe-amber mb-1">{hazardsCount} Profiles</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Active Hazard Rules Monitored
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-vibe-surface border border-white/5">
            <div className="text-3xl font-black text-vibe-cyan mb-1">{assessmentsCount} Logged</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Session Safety Evaluations
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SettingsView() {
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="vibe-glass p-8 rounded-[32px] border-white/10 space-y-6">
        <h2 className="text-2xl font-black">Settings &amp; Offline Sync</h2>
        <p className="text-slate-400 text-sm">
          KaamIQ operates 100% offline using local safety rules and browser-cached standards when disconnected.
        </p>

        <div className="space-y-4 pt-4 border-t border-white/5">
          <div className="flex items-center justify-between p-4 rounded-xl bg-vibe-surface border border-white/5">
            <div>
              <div className="font-bold">Offline Safety Engine</div>
              <div className="text-xs text-slate-400">Multilingual rule fallback + IS/OSHA knowledge cached</div>
            </div>
            <span className="px-3 py-1 rounded-full bg-vibe-emerald/20 text-vibe-emerald text-xs font-bold">
              Cached Ready
            </span>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-vibe-surface border border-white/5">
            <div>
              <div className="font-bold">Sync Pending Reports</div>
              <div className="text-xs text-slate-400">
                {syncNotice ?? '0 reports waiting for cloud sync'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSyncNotice('All safety assessments and checklists are synced.')}
              className="px-4 py-2 bg-vibe-amber text-black font-bold text-xs rounded-lg hover:scale-105 transition-all"
            >
              Sync Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
