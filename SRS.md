# KaamIQ — Software Requirements Specification (SRS)

**Document Version:** 1.1  
**Status:** Multi-Device Platform Specification  
**Product Type:** AI-Powered Construction Safety Intelligence Platform  

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional and non-functional requirements for KaamIQ, a unified multi-device construction safety intelligence platform designed for the Indian construction industry.

### 1.2 Multi-Device Scope
KaamIQ operates across:
1. **Native Android Application:** Kotlin + Jetpack Compose, Room DB, local llama.cpp inference.
2. **Responsive Web Application & PWA:** Next.js + React + TypeScript + Tailwind CSS, IndexedDB, WebLLM/WebGPU local inference.
3. **Shared FastAPI Backend:** Python + PostgreSQL, authentication, orchestration, safety validation, cloud inference fallback.

---

## 2. Functional Requirements

| ID | Requirement | Platform | Priority |
|---|---|---|---|
| FR-01 | Offline-first essential safety intelligence | Android & Web | Critical |
| FR-02 | Multilingual support for Hindi and English | Android & Web | Critical |
| FR-03 | Contextual hazard assessment and priority classification | Android & Web | Critical |
| FR-04 | Deterministic safety validation layer | Backend & Local | Critical |
| FR-05 | Safety checklist generation | Android & Web | High |
| FR-06 | Supervisor dashboard and observation review | Web | High |
| FR-07 | Shared user authentication and synchronization | Cross-Platform | High |

---

## 3. System Architecture

The system uses a shared backend architecture where both the native Android app and the Next.js web application consume identical FastAPI services, ensuring consistent safety reasoning and data models.

**Version History:**
- v1.0: Android-centric MVP specification.
- v1.1: Multi-device platform specification supporting web, PWA, Android, and FastAPI backend.
