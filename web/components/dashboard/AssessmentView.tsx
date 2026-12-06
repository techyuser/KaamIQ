'use client';

import React from 'react';
import { Activity, CheckSquare, Mic, MicOff, Sparkles } from 'lucide-react';
import type { SafetyEvaluationResult } from '@/lib/api/services/safety';

interface AssessmentViewProps {
  taskDescription: string;
  assessmentResult: (SafetyEvaluationResult & { task: string }) | null;
  isEvaluating: boolean;
  isListening: boolean;
  speechError: string | null;
  onTaskChange: (value: string) => void;
  onToggleDictation: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

/** Task Safety Assessment form and structured hazard/control evaluation card. */
export function AssessmentView({
  taskDescription,
  assessmentResult,
  isEvaluating,
  isListening,
  speechError,
  onTaskChange,
  onToggleDictation,
  onSubmit,
}: AssessmentViewProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="vibe-glass p-8 rounded-[32px] border-white/10">
        <h2 className="text-2xl font-black mb-4">Task Safety Assessment</h2>
        <p className="text-slate-400 text-sm mb-6">
          Describe your upcoming construction activity to instantly check hazards, required PPE, and preventive controls.
        </p>

        <form onSubmit={onSubmit} className="space-y-4">
          <textarea
            aria-label="Describe construction task"
            value={taskDescription}
            onChange={e => onTaskChange(e.target.value)}
            placeholder="Describe or dictate your task in your language (e.g. '3rd floor exterior drilling' or 'मुझे भारी स्टील उतारना है')"
            className="w-full h-32 px-5 py-4 bg-vibe-surface rounded-2xl border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-vibe-amber transition-colors resize-none"
          />
          {speechError && (
            <div role="alert" className="px-4 py-2 rounded-xl bg-vibe-rose/10 border border-vibe-rose/20 text-vibe-rose text-xs font-medium">
              {speechError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onToggleDictation}
              className={`px-6 py-4 rounded-2xl border font-bold transition-all flex items-center justify-center gap-2 ${
                isListening
                  ? 'bg-vibe-rose text-white border-vibe-rose animate-pulse'
                  : 'bg-vibe-surface text-slate-200 border-white/10 hover:border-vibe-amber hover:text-vibe-amber'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              {isListening ? 'Listening... (Tap to Stop)' : 'Dictate Task'}
            </button>
            <button
              type="submit"
              disabled={isEvaluating}
              className="flex-1 py-4 bg-vibe-amber text-black font-extrabold rounded-2xl hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isEvaluating ? <Sparkles className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
              {isEvaluating ? 'Evaluating Safety Rules...' : 'Run Safety Assessment'}
            </button>
          </div>
        </form>
      </div>

      {assessmentResult && (
        <div className="vibe-glass p-8 rounded-[32px] border-vibe-rose/30 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span
              className={`px-3 py-1 rounded-full font-bold text-xs uppercase tracking-widest ${
                assessmentResult.riskLevel === 'CRITICAL'
                  ? 'bg-vibe-rose/20 text-vibe-rose'
                  : 'bg-vibe-amber/20 text-vibe-amber'
              }`}
            >
              Risk Level: {assessmentResult.riskLevel}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Ref: {assessmentResult.knowledgeRef} ({assessmentResult.source})
            </span>
          </div>

          {assessmentResult.escalationRequired && (
            <div className="px-4 py-3 rounded-xl bg-vibe-rose/15 border border-vibe-rose/30 text-vibe-rose text-xs font-bold uppercase tracking-wide">
              ⚠️ Stop-Work / Supervisor Escalation Required Before Starting
            </div>
          )}

          <div>
            <h3 className="text-lg font-bold text-white mb-3">Identified Hazards</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {assessmentResult.hazards.map((h, i) => (
                <div key={i} className="p-4 rounded-xl bg-vibe-surface border border-vibe-rose/20 text-slate-200 text-sm font-medium">
                  ⚠️ {h}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-3">Mandatory Preventive Controls</h3>
            <ul className="space-y-2">
              {assessmentResult.preventiveControls.map((c, i) => (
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
  );
}
