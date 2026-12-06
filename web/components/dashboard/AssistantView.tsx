'use client';

import React from 'react';
import { ArrowRight, Mic, MicOff, Sparkles } from 'lucide-react';
import type { SafetyEvaluationResult } from '@/lib/api/services/safety';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content?: string;
  evaluation?: SafetyEvaluationResult & { task: string };
}

interface AssistantViewProps {
  messages: ChatMessage[];
  inputQuery: string;
  isLoading: boolean;
  isListening: boolean;
  speechError: string | null;
  onInputChange: (value: string) => void;
  onToggleDictation: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

/** Conversational AI Safety Assistant with live status announcements and voice input. */
export function AssistantView({
  messages,
  inputQuery,
  isLoading,
  isListening,
  speechError,
  onInputChange,
  onToggleDictation,
  onSubmit,
}: AssistantViewProps) {
  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col">
      <div role="log" aria-live="polite" className="flex-1 overflow-y-auto space-y-4 mb-6 pr-2">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.evaluation ? (
              <div className="max-w-2xl p-5 rounded-2xl text-sm leading-relaxed bg-vibe-surface border border-white/10 text-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div className="font-bold text-white">
                    Safety Evaluation: <span className="text-vibe-amber">&ldquo;{msg.evaluation.task}&rdquo;</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                      msg.evaluation.riskLevel === 'CRITICAL'
                        ? 'bg-vibe-rose/20 text-vibe-rose'
                        : msg.evaluation.riskLevel === 'HIGH'
                          ? 'bg-vibe-amber/20 text-vibe-amber'
                          : 'bg-vibe-cyan/20 text-vibe-cyan'
                    }`}
                  >
                    Risk: {msg.evaluation.riskLevel} ({msg.evaluation.source})
                  </span>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-vibe-rose mb-2">
                    Hazards Identified
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-slate-300">
                    {msg.evaluation.hazards.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-vibe-emerald mb-2">
                    Mandatory Preventive Controls
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-slate-200">
                    {msg.evaluation.preventiveControls.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                {msg.evaluation.escalationRequired && (
                  <div className="px-3 py-2 rounded-xl bg-vibe-rose/15 border border-vibe-rose/30 text-vibe-rose text-xs font-bold uppercase tracking-wide">
                    ⚠️ Stop-Work / Supervisor Escalation Required Before Starting
                  </div>
                )}

                <div className="text-xs font-mono text-slate-400 pt-2 border-t border-white/5">
                  Standard Reference: {msg.evaluation.knowledgeRef}
                </div>
              </div>
            ) : (
              <div
                className={`max-w-xl p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-vibe-amber text-black font-medium'
                    : 'bg-vibe-surface border border-white/10 text-slate-200'
                }`}
              >
                {msg.content}
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="p-4 rounded-2xl bg-vibe-surface border border-white/10 text-slate-400 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin text-vibe-amber" />
              Analyzing safety standards (IS / OSHA)...
            </div>
          </div>
        )}
      </div>

      {speechError && (
        <div role="alert" className="mb-3 px-4 py-2 rounded-xl bg-vibe-rose/10 border border-vibe-rose/20 text-vibe-rose text-xs font-medium">
          {speechError}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-3" aria-label="Quick safety scenarios">
        {[
          'Scaffolding safety check',
          'mujhe heavy steel ka unloading karna hai',
          'बिजली का काम करना है',
        ].map(sample => (
          <button
            key={sample}
            type="button"
            onClick={() => onInputChange(sample)}
            className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 hover:text-white transition-colors"
          >
            {sample}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex gap-3">
        <input
          type="text"
          aria-label="Ask or dictate a safety question"
          value={inputQuery}
          onChange={e => onInputChange(e.target.value)}
          placeholder="Ask or dictate in your language (e.g. 'Scaffolding safety check' or 'ऊंचाई पर काम')"
          className="flex-1 px-5 py-4 bg-vibe-surface rounded-2xl border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-vibe-amber transition-colors"
        />
        <button
          type="button"
          onClick={onToggleDictation}
          title={isListening ? 'Stop dictation' : 'Dictate in selected language'}
          aria-label={isListening ? 'Stop dictation' : 'Start voice dictation'}
          className={`px-4 py-4 rounded-2xl border font-bold transition-all flex items-center gap-2 ${
            isListening
              ? 'bg-vibe-rose text-white border-vibe-rose animate-pulse'
              : 'bg-vibe-surface text-slate-200 border-white/10 hover:border-vibe-amber hover:text-vibe-amber'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          <span className="hidden sm:inline text-xs">{isListening ? 'Listening...' : 'Dictate'}</span>
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-4 bg-vibe-amber text-black font-extrabold rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          Ask AI
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
