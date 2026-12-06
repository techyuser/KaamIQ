'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Briefcase, Languages, Shield } from 'lucide-react';
import {
  DICTATION_LANGUAGES,
  PROFESSIONS,
  type DictationLangId,
  type ProfessionId,
} from '@/lib/constants/safety';

interface SetupScreenProps {
  profession: ProfessionId;
  dictationLang: DictationLangId;
  onSelectProfession: (id: ProfessionId) => void;
  onSelectLanguage: (id: DictationLangId) => void;
  onComplete: () => void;
}

/** Pre-assistant onboarding screen to select worker profession and preferred language. */
export function SetupScreen({
  profession,
  dictationLang,
  onSelectProfession,
  onSelectLanguage,
  onComplete,
}: SetupScreenProps) {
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
              <span className="text-[10px] uppercase font-bold text-vibe-amber tracking-widest">
                Safety Intelligence
              </span>
            </div>
          </Link>
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Quick Setup
          </span>
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-black text-white mb-2">
            Tell us your role &amp; language
          </h1>
          <p className="text-sm text-slate-400">
            KaamIQ will tailor hazard alerts, safety controls, and voice dictation to your trade and preferred language.
          </p>
        </div>

        <fieldset className="space-y-3">
          <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-vibe-amber mb-3">
            <Briefcase className="w-4 h-4" />
            1. Select Your Profession
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PROFESSIONS.map(p => (
              <button
                key={p.id}
                type="button"
                aria-pressed={profession === p.id}
                onClick={() => onSelectProfession(p.id)}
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
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-vibe-cyan mb-3">
            <Languages className="w-4 h-4" />
            2. Select Your Language (Text &amp; Voice Dictation)
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {DICTATION_LANGUAGES.map(l => (
              <button
                key={l.id}
                type="button"
                aria-pressed={dictationLang === l.id}
                onClick={() => onSelectLanguage(l.id)}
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
        </fieldset>

        <button
          type="button"
          onClick={onComplete}
          className="w-full py-4 bg-vibe-amber text-black font-extrabold rounded-2xl glow-amber hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-base"
        >
          Open AI Safety Assistant
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
