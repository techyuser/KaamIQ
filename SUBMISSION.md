# KaamIQ — Submission & Run Guide

**Competition:** PromptWars x UDTech India 2026 Open Innovation Challenge  
**Project:** KaamIQ (Offline-First Multilingual Construction Safety Intelligence Platform)  
**Status:** Deployed & Verified MVP  

---

## Live Deployment

- **Web App:** https://kaamiq-web-production.up.railway.app
- **Dashboard:** https://kaamiq-web-production.up.railway.app/dashboard
- **Safety Intelligence API:** https://kaamiq-api-production.up.railway.app/health
- **GitHub Repository:** https://github.com/techyuser/KaamIQ

---

## Architecture Summary

1. **Frontend (Next.js 16 + TypeScript + Tailwind CSS v4):**
   - Located in `/web`
   - Pre-assistant **Profession & Language Setup** (8 construction trades, Hinglish + 8 Indian languages).
   - Continuous multilingual **Web Speech API voice dictation** (`useVoiceDictation` hook).
   - Modular views for AI Safety Assistant, Task Safety Assessment, Hazard Analysis, Checklists, and Bilingual IS/OSHA Knowledge Base.
   - Hardened HTTP security headers, `fetchWithTimeout` offline resilience, and WCAG-aligned keyboard/screen-reader accessibility.

2. **Backend (Zero-Dependency Python `ThreadingHTTPServer`):**
   - Located in `/backend/main.py`
   - **AI-First Evaluation** (`POST /api/v1/assessments/evaluate`): Gemini AI (`gemini-3.5-flash-lite`) with automatic fallback to OpenAI/Groq, local Ollama, and localized Hindi/Hinglish/English IS & OSHA rule engines.
   - Endpoints for `/health`, `/api/v1`, `/api/v1/knowledge`, `/api/v1/hazards`, `/api/v1/checklists`, and `/api/v1/checklists/toggle` with 64 KB payload limits and security headers.

---

## How to Run & Test Locally

### 1. Run the Backend & Tests
```bash
cd backend
python3 -m unittest test_main.py -v
python3 main.py
```
API runs on `http://localhost:8000` (health check at `/health`).

### 2. Run the Web Application & Tests
```bash
cd web
npm install
npm run lint && npx tsc --noEmit && npm test && npm run build
npm run dev
```
Open `http://localhost:3000` in your browser.
