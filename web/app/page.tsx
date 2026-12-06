'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Zap, HardHat, Languages, Smartphone, Globe, ArrowRight, Menu, X, Play, CheckCircle2, AlertTriangle, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { AmbientBackdrop } from '@/components/ui/AmbientBackdrop';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const features = [
    {
      title: "Offline Intelligence",
      description: "Local AI inference works in remote construction sites without internet.",
      icon: <Smartphone className="w-6 h-6 text-vibe-cyan" />,
      iconBg: "bg-vibe-cyan/10"
    },
    {
      title: "Multilingual Safety",
      description: "Full support for Hindi and English. Talk to the assistant in your language.",
      icon: <Languages className="w-6 h-6 text-vibe-violet" />,
      iconBg: "bg-vibe-violet/10"
    },
    {
      title: "Task Assessment",
      description: "Get contextual hazard warnings specific to your exact work activity.",
      icon: <HardHat className="w-6 h-6 text-vibe-amber" />,
      iconBg: "bg-vibe-amber/10"
    }
  ];

  return (
    <div className="relative min-h-screen selection:bg-vibe-amber/30">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:bg-vibe-amber focus:text-black focus:font-bold focus:rounded-lg"
      >
        Skip to main content
      </a>
      <AmbientBackdrop />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between bg-[#121624]/90 backdrop-blur-xl rounded-full px-6 py-3 border border-white/10 shadow-xl">
          <div className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-vibe-amber rounded-xl flex items-center justify-center glow-amber group-hover:scale-110 transition-transform">
              <Shield className="text-black w-6 h-6 fill-black/20" />
            </div>
            <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              KaamIQ
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <Link href="#features" className="hover:text-white transition-colors">Features</Link>
            <Link href="#impact" className="hover:text-white transition-colors">Impact</Link>
            <Link href="/dashboard" className="px-5 py-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-white transition-all">
              Launch App
            </Link>
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            className="md:hidden text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden mt-2 max-w-7xl mx-auto vibe-glass rounded-2xl p-4 flex flex-col gap-3 text-sm font-medium text-slate-300"
            >
              <Link href="#features" onClick={() => setIsMenuOpen(false)} className="px-3 py-2 hover:text-white transition-colors">Features</Link>
              <Link href="#impact" onClick={() => setIsMenuOpen(false)} className="px-3 py-2 hover:text-white transition-colors">Impact</Link>
              <Link href="/dashboard" onClick={() => setIsMenuOpen(false)} className="px-4 py-2.5 bg-vibe-amber text-black font-bold rounded-xl text-center">
                Launch App
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <main id="main-content">
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vibe-amber/10 border border-vibe-amber/20 text-vibe-amber text-xs font-bold uppercase tracking-widest mb-6">
              <Zap className="w-3 h-3 fill-vibe-amber" />
              Next-Gen Construction Safety
            </div>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.9]">
              SAFETY INTELLIGENCE <br />
              <span className="text-gradient">EVERYWHERE WORK HAPPENS</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 mb-12">
              KaamIQ brings offline-first, multilingual AI safety intelligence to every construction worker in India. No internet? No problem.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/dashboard"
                className="group relative px-8 py-4 bg-vibe-amber text-black font-extrabold rounded-2xl glow-amber hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                GET STARTED NOW
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/dashboard"
                className="px-8 py-4 bg-white/5 text-white font-bold rounded-2xl border border-white/10 hover:bg-white/10 transition-all flex items-center gap-2"
              >
                WATCH DEMO
                <Play className="w-4 h-4 fill-white" />
              </Link>
            </div>
          </motion.div>

          {/* Interactive App Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-16 relative max-w-5xl mx-auto rounded-[32px] border border-white/10 overflow-hidden shadow-2xl shadow-vibe-violet/10 bg-[#121624]/90 backdrop-blur-2xl text-left"
          >
            {/* Window Top Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-vibe-rose/80" />
                <span className="w-3 h-3 rounded-full bg-vibe-amber/80" />
                <span className="w-3 h-3 rounded-full bg-vibe-emerald/80" />
                <span className="ml-3 text-xs font-mono text-slate-400">KaamIQ Field Assistant — Site Zone B</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-vibe-amber/10 border border-vibe-amber/20 text-vibe-amber text-[11px] font-bold uppercase tracking-wider">
                <WifiOff className="w-3 h-3" />
                Offline Local AI Ready
              </span>
            </div>

            {/* Preview Body */}
            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left: Query & Bilingual Response */}
              <div className="md:col-span-7 space-y-4">
                <div className="p-4 rounded-2xl bg-vibe-amber text-black font-semibold text-sm ml-auto max-w-md">
                  “3rd floor scaffolding drilling — ऊंचाई पर काम के नियम?”
                </div>
                <div className="p-5 rounded-2xl bg-[#0b0d14]/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-vibe-rose/20 text-vibe-rose text-xs font-bold uppercase">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Risk: CRITICAL
                    </span>
                    <span className="text-xs font-mono text-slate-400">IS 4912:1978 / OSHA 1926.501</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    Mandatory full-body harness anchored to a certified lifeline before stepping onto scaffolding above 2m. Verify green inspection tag.
                  </p>
                  <p className="text-xs text-vibe-amber/90 bg-vibe-amber/5 border border-vibe-amber/15 rounded-xl p-3">
                    2 मीटर से ऊपर काम करने से पहले फुल-बॉडी हार्नेस और ग्रीन-टैग मचान की जांच अनिवार्य है।
                  </p>
                </div>
              </div>

              {/* Right: Mandatory PPE & Controls */}
              <div className="md:col-span-5 p-5 rounded-2xl bg-[#0b0d14]/60 border border-white/10 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Mandatory Preventive Controls
                  </div>
                  {[
                    'Full-body harness + shock-absorbing lanyard',
                    'Green scaffolding inspection tag (< 24h)',
                    'Toe boards & guardrails installed',
                    'IS 2925 certified safety helmet & boots',
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-vibe-emerald shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/dashboard"
                  className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-center text-xs font-bold uppercase tracking-wider text-white transition-colors flex items-center justify-center gap-2"
                >
                  Open Full Safety Dashboard
                  <ArrowRight className="w-4 h-4 text-vibe-amber" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4 text-white">BUILT FOR THE FIELD</h2>
            <p className="text-slate-400 max-w-xl mx-auto">Engineered to survive the toughest site conditions and support every worker.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -8 }}
                className="p-8 rounded-[32px] bg-vibe-surface/50 border border-white/5 hover:border-white/10 transition-all"
              >
                <div className={`w-14 h-14 rounded-2xl ${feature.iconBg} flex items-center justify-center mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-4 text-white">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Counter Placeholder */}
      <section id="impact" className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="vibe-glass p-12 rounded-[40px] border-vibe-amber/20">
            <h2 className="text-4xl md:text-6xl font-black mb-6">REDUCING RISKS. <br/>SAVING LIVES.</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mt-12">
              <div>
                <div className="text-4xl font-black text-vibe-amber mb-2">95%+</div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Accuracy</div>
              </div>
              <div>
                <div className="text-4xl font-black text-vibe-rose mb-2">100%</div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Offline</div>
              </div>
              <div className="col-span-2 md:col-span-1">
                <div className="text-4xl font-black text-vibe-violet mb-2">24/7</div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Available</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      </main>
      <footer className="py-12 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <Shield className="text-vibe-amber w-6 h-6" />
            <span className="font-black tracking-tight text-lg">KaamIQ</span>
          </div>
          <p className="text-slate-500 text-sm">© 2026 KaamIQ. Built for PromptWars x UDTech India.</p>
          <div className="flex gap-6" aria-hidden="true">
            <Globe className="w-5 h-5 text-slate-400 hover:text-white transition-colors" />
            <Smartphone className="w-5 h-5 text-slate-400 hover:text-white transition-colors" />
          </div>
        </div>
      </footer>
    </div>
  );
}
