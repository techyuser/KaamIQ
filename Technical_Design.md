# KaamIQ — Technical Design Document (TDD)

**Document Version:** 1.2  
**Status:** Multi-Device Technical Architecture  

---

## 1. Technical Stack

| Layer | Technology |
|---|---|
| Android App | Kotlin + Jetpack Compose + Room |
| Web Application | Next.js 16 + React 19 + TypeScript + Tailwind CSS |
| Backend API | Python + FastAPI + PostgreSQL |
| Local AI (Android) | llama.cpp (GGUF quantization) |
| Local AI (Browser) | WebLLM + WebGPU / Transformers.js |
| Cloud AI Fallback | FastAPI model orchestration |

---

## 2. Architecture Diagram

```text
Android App ──────┐
                  │
Web App / PWA ───┼──> FastAPI Backend ──> PostgreSQL
                  │           │
Supervisor UI ───┘           v
                     Deterministic Safety
                     Validation Layer
```

---

## 3. Core Technical Principles
1. **API Consistency:** Shared REST endpoints for auth, assessments, hazards, knowledge, and synchronization.
2. **Offline Resilience:** Local storage (Room on Android, IndexedDB on Web) enables core safety workflows without connectivity.
3. **Safety Separation:** Deterministic validation rules override or constrain AI outputs to prevent unsafe recommendations.

**Version History:**
- v1.0: Initial design.
- v1.1: Multi-device architecture additions.
- v1.2: Complete synchronization and FastAPI integration specifications.
