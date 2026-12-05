# KaamIQ — Submission & Run Guide

**Competition:** PromptWars x UDTech India 2026 Open Innovation Challenge  
**Project:** KaamIQ (AI-Powered Construction Safety Intelligence Platform)  
**Status:** Submission-Ready MVP  

---

## Architecture Summary

1. **Frontend (Next.js 16 + TypeScript + Tailwind CSS)**:
   - Located in `/web`
   - Obsidian glassmorphism aesthetic with electric amber safety accents (`vibecoding-design-system`).
   - Features responsive landing page and fully interactive authenticated application shell (AI Safety Assistant, Task Assessment, Hazard Analyzer, Checklists).
   - Progressive Web App (PWA) manifest and offline support configured.

2. **Backend (Python FastAPI)**:
   - Located in `/backend`
   - Exposes REST endpoints (`/api/v1/assessments/evaluate`) with deterministic safety rules validating critical heights, electrical hazards, and PPE requirements.
   - Designed for PostgreSQL persistence and cloud/local hybrid AI orchestration.

3. **Android (Kotlin + Jetpack Compose)**:
   - Native offline-first architecture specified for llama.cpp local GGUF inference and Room/SQLite storage.

---

## How to Run Locally

### 1. Run the Web Application
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

### 2. Run the FastAPI Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```
API runs on `http://localhost:8000` (Swagger docs at `/docs`).

---
Co-Authored-By: Claude Code <noreply@anthropic.com>
