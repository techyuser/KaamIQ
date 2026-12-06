# KaamIQ — Offline-First Multilingual Construction Safety Intelligence

**Built for PromptWars × UDTech India 2026**

- **Live Web App:** https://kaamiq-web-production.up.railway.app
- **Live Safety API:** https://kaamiq-api-production.up.railway.app/health
- **Quality & Audit Report:** [docs/QUALITY_REPORT.md](docs/QUALITY_REPORT.md)
- **Submission Guide:** [SUBMISSION.md](SUBMISSION.md)

KaamIQ brings real-time, **AI-powered construction safety intelligence** to frontline workers, riggers, electricians, scaffolders, and site supervisors across India—designed for **multilingual voice/text interaction** (Hinglish, Hindi, English, and regional Indian languages) and **offline-first resilience** on remote job sites.

---

## Problem Statement & Alignment

Construction workers on Indian job sites frequently face high-risk activities (working at heights, heavy steel rigging/unloading, live electrical work, trenching, and hot work) without immediate access to safety officers or English-only compliance manuals.

KaamIQ bridges this gap by:
1. **Asking Role & Language Upfront:** Before entering the assistant, users select their **profession** (e.g., *Rigger*, *Electrician*, *Scaffolder*, *Site Supervisor*, *Safety Officer*) and **language** (*Hinglish*, *हिन्दी*, *English*, *मराठी*, *ગુજરાતી*, *தமிழ்*, *తెలుగు*, *বাংলা*, *ಕನ್ನಡ*).
2. **Voice Dictation in Local Languages:** Workers can speak naturally using continuous Web Speech API dictation directly in the AI Safety Assistant or Task Safety Assessment.
3. **AI-First + Offline-Resilient Evaluation:** Queries are evaluated first by **Gemini AI** (with automatic fallback to OpenAI/Groq, local **Ollama**, or deterministic **IS/OSHA rule-based fallback**) so guidance works both online and offline.
4. **Actionable Bullet-Point Controls:** Every evaluation returns a clear risk level (`CRITICAL`, `HIGH`, `MEDIUM`), structured bullet-point hazards, role-specific preventive controls, and exact **IS / OSHA** standard references.

---

## Key Features

- **Pre-Assistant Role & Language Setup:** Quick onboarding screen to configure profession and text/voice language before starting.
- **AI Safety Assistant:** Conversational safety guidance with continuous multilingual voice dictation and structured bullet-point hazard/control cards.
- **Task Safety Assessment:** Dedicated task analyzer for pre-job hazard checks and PPE/control verification.
- **Hazard Analysis Library:** Pre-loaded critical construction hazard profiles mapped to IS & OSHA standards.
- **Daily Safety Checklists:** Keyboard-accessible interactive checklists synced with the backend and offline fallback.
- **Bilingual Safety Knowledge Base:** Searchable English + Hindi (`हिन्दी`) safety manuals covering Fall Protection, LOTO, PPE, and Excavation.
- **Accessibility (a11y):** Semantic `<button>` / `role="checkbox"` controls, `aria-live="polite"` chat log announcements, `aria-current` navigation states, and `aria-label` attributes across interactive controls.

---

## Project Structure

```text
KaamIQ/
├── web/                  # Next.js 16 + TypeScript + Tailwind CSS v4 frontend
│   ├── app/              # App Router pages (Landing, Dashboard, custom SVG icon)
│   ├── components/       # UI components (AmbientBackdrop)
│   └── lib/api/          # Typed API client & offline-fallback services
├── backend/              # Zero-dependency Python HTTP API server
│   ├── main.py           # AI-first (Gemini/OpenAI/Ollama) + rule-fallback REST API
│   └── requirements.txt  # Optional FastAPI/pytest dependencies
├── android/              # Android module placeholder
├── BRD.md                # Business Requirements Document
├── PRD.md                # Product Requirements Document
├── SRS.md                # Software Requirements Specification
├── Technical_Design.md   # Technical Architecture
└── SUBMISSION.md         # Submission & Run Guide
```

---

## Quick Start

### 1. Start the Backend API (`http://localhost:8000`)

Create `backend/.env` (optional, for live AI replies):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Run the server:
```bash
python3 backend/main.py
```

**Endpoints:**
- `GET /api/v1` — Health & service status
- `POST /api/v1/assessments/evaluate` — AI-first safety evaluation (`task_description`, `profession`, `language`)
- `GET /api/v1/knowledge` — Bilingual IS/OSHA knowledge base
- `GET /api/v1/hazards` — Hazard profiles
- `GET /api/v1/checklists` & `POST /api/v1/checklists/toggle` — Daily safety checklists

### 2. Start the Web App (`http://localhost:3000`)

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (Chrome/Edge recommended for Web Speech voice dictation).

---

## Verification & Quality Checks

- **Linting:** `cd web && npm run lint` (0 errors, 0 warnings)
- **Type Checking:** `cd web && npx tsc --noEmit` (0 errors)
- **Production Build:** `cd web && npm run build` (clean build with Tailwind CSS v4 via `@tailwindcss/turbopack`)
- **Backend Verification:** `python3 -m py_compile backend/main.py` and end-to-end HTTP endpoint tests.
