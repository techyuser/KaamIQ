# KaamIQ
## Product Requirements Document (PRD)

**Product:** KaamIQ  
**Version:** 2.0  
**Platform:** Multi-device offline-first construction safety intelligence platform  
**AI Architecture:** Hybrid local/cloud inference (llama.cpp Android, WebLLM/WebGPU Web, FastAPI cloud fallback) with retrieval-augmented generation  
**Initial Languages:** Hindi and English  
**Primary Domain:** Construction Site Safety  
**Previous Version:** 1.0 (Android-only scope)  
**Change Date:** 2026-12-05

---

## Revision History

| Version | Date | Author | Description |
|---|---|---|---|
| 1.0 | Initial | Product Team | Android mobile application with supervisor dashboard |
| 2.0 | 2026-12-05 | Architecture Team | Multi-device platform: Android native, Web/PWA, Supervisor Dashboard, Shared FastAPI backend |

---

## 1. Product Overview

KaamIQ is a unified, multi-device, offline-first AI-powered construction safety platform that helps workers understand potential hazards associated with their tasks and working environments.

The product combines specialized language models, structured safety knowledge, voice-based interaction, contextual hazard analysis, and cross-device synchronization across Android native, responsive web (PWA), and supervisor dashboard interfaces — all backed by a shared FastAPI backend and PostgreSQL database.

Its primary purpose is to help workers answer three questions on any device:

1. What could go wrong with the task I am about to perform?
2. Why is this situation potentially dangerous?
3. What should I do to reduce the risk or seek assistance?

The system must provide understandable, practical and safety-conscious guidance with deterministic validation.

## 2. Product Vision

Build an intelligent safety companion that makes expert-reviewed construction safety knowledge accessible to workers at the exact moment they need it, even without internet connectivity, on whatever device they have available.

## 3. Product Goals

- Build an AI system specialized in construction safety.
- Enable offline task-based safety assessment on all platforms.
- Understand Hindi and English queries on all platforms.
- Identify contextual hazards using structured reasoning.
- Provide clear preventive recommendations.
- Support voice-based interaction where platform permits.
- Incorporate image-assisted assessment where platform permits.
- Enable supervisors to review and communicate safety concerns on mobile and desktop.
- Maintain functional feature parity between Android and web applications.
- Share authentication, user profiles, safety knowledge, and assessment history across devices.
- Use hybrid AI: local inference (Android llama.cpp, Web WebLLM/WebGPU) with cloud fallback.

## 4. Target Users and Personas

### Persona A: Construction Worker

**Profile:** Worker with limited technical knowledge who performs physical construction activities.

**Needs:**
- Simple language.
- Voice-based interaction.
- Quick safety assessment.
- Clear preventive instructions.
- Offline access.
- Consistent experience on personal phone, shared tablet, or site computer.

**Example:** "Main third floor par drilling karne ja raha hoon. Kya precautions lene chahiye?"

### Persona B: Site Supervisor

**Profile:** Responsible for coordinating workers and communicating safety instructions.

**Needs:**
- Task-specific safety checklists.
- Easy hazard reporting.
- Worker-friendly instructions.
- Access to recurring observations.
- Desktop dashboard in site office, mobile access on-site.

### Persona C: Safety Officer

**Profile:** Responsible for site safety practices and inspections.

**Needs:**
- Structured hazard observations.
- Knowledge verification.
- Safety documentation.
- Review of reported concerns.
- Analytics and reporting on desktop.

---

## 5. Core Product Modules

### Module 1: AI Safety Assistant

**Purpose:** Allow workers to ask questions about construction safety.

**Features:**
- Text-based questions on all platforms.
- Voice-based questions where supported.
- Hindi and English support.
- Context-aware answers.
- Follow-up questions.
- Offline inference (Android: llama.cpp; Web: WebLLM/WebGPU where supported).
- Cloud fallback when connected.

**Example:**

**Input:** "I'm working on a temporary platform at height. What should I check before starting?"

**Expected output:**
- Potential fall hazards.
- Platform stability checks.
- Appropriate fall protection requirements.
- Access and edge protection considerations.
- Instructions to stop and escalate if required protections are absent.

The assistant must never interpret the absence of reported hazards as proof that the task is safe.

### Module 2: Contextual Hazard Analyzer

**Purpose:** Analyze a proposed task and its conditions to identify potential safety concerns.

**Input parameters:**
- Task description.
- Working height.
- Equipment involved.
- Environmental conditions.
- PPE availability.
- Relevant site conditions.

**Output:**
- Hazard category.
- Potential consequence.
- Risk priority.
- Explanation.
- Recommended preventive controls.
- Escalation requirement.

**Risk classifications:**

| Classification | Meaning |
|---|---|
| Critical | Potential immediate threat requiring work to stop and qualified intervention |
| High | Significant hazard requiring controls before proceeding |
| Medium | Identified concern requiring preventive measures |
| Low | Lower-priority concern requiring routine precautions |
| Insufficient information | Not enough information to assess the situation |

These classifications are decision-support labels, not certified safety ratings.

### Module 3: Image-Assisted Hazard Assessment

**Purpose:** Allow workers to submit photographs of their working environment.

**Features:**
- Camera capture (Android: CameraX; Web: Browser Camera API).
- Offline image processing where supported.
- Identification of visible safety concerns.
- Contextual analysis using the worker's task description.
- Explanation of visible limitations.

**Example:**

A worker submits a photograph showing a temporary work platform.

The system may identify visible concerns such as missing guardrails or apparent instability.

**Important constraints:**
- A photograph cannot establish structural integrity.
- Hidden electrical hazards cannot reliably be detected visually.
- The system must disclose uncertainty.
- Workers must not be encouraged to approach dangerous locations to capture photographs.

### Module 4: Smart Safety Checklist

**Purpose:** Generate task-specific checklists before work begins.

**Features:**
- Task selection.
- Dynamic checklist generation.
- PPE verification.
- Equipment inspection reminders.
- Environmental checks.
- Completion status.
- Cross-device sync.

**Example:**

**Task:** Working at height.

Generated checklist:
- Confirm the work area has approved access.
- Verify appropriate fall protection.
- Check platform condition and stability.
- Verify edge protection.
- Confirm tools and materials are secured.
- Obtain supervisor approval where required.

Checklist items must be based on applicable, verified procedures rather than invented by the model.

### Module 5: Voice Interaction

**Purpose:** Enable workers to use KaamIQ without extensive typing.

**Features:**
- Speech-to-text (Android: native/offline ASR; Web: browser/local ASR where supported).
- Hindi voice input.
- English voice input.
- Spoken responses (Android: native/local TTS; Web: browser/local TTS where supported).
- Text fallback.
- Offline speech processing where platform supports.

**Example:**

Worker says: "Machine se unusual awaaz aa rahi hai."

The system asks relevant clarifying questions and advises the worker to stop using the equipment if a potentially dangerous malfunction is suspected, following site procedures.

### Module 6: Supervisor Dashboard

**Purpose:** Provide site supervisors with structured safety information.

**Features:**
- Review reported hazards.
- View task assessments.
- Create safety briefings.
- Review checklist completion.
- Access recurring safety observations.
- Manage locally stored safety knowledge.
- Desktop and mobile responsive layout.

The dashboard should support local network synchronization when internet access is unavailable.

### Module 7: Safety Knowledge Engine

**Purpose:** Provide verified domain knowledge to the AI model.

**Knowledge categories:**
- Working at height.
- Electrical safety.
- Scaffolding.
- Excavation.
- Material handling.
- Machinery operation.
- PPE.
- Fire prevention.
- Emergency procedures.

Each knowledge entry should contain:
- Unique identifier.
- Hazard category.
- Applicable task.
- Safety procedure.
- Preventive controls.
- Source reference.
- Review date.
- Version.
- Expert verification status.

---

## 6. Primary User Journey

### Journey A: Task Safety Assessment

1. Worker opens KaamIQ (Android app, PWA, or website).
2. Worker selects "Check My Task".
3. Worker describes the activity using voice or text.
4. AI extracts the task and relevant context.
5. AI identifies missing information.
6. AI asks clarifying questions when necessary.
7. The system retrieves applicable verified safety knowledge.
8. The reasoning engine evaluates possible hazards.
9. The application displays the assessment.
10. Worker receives preventive guidance and escalation instructions.

### Journey B: Image-Based Assessment

1. Worker selects "Scan Work Area".
2. Worker captures an image from a safe position.
3. Worker describes the activity.
4. Vision model analyzes visible conditions (platform-dependent).
5. The AI combines image observations with task context.
6. The application presents visible concerns and limitations.
7. Critical concerns trigger stop-work and supervisor escalation guidance.

### Journey C: Safety Checklist

1. Worker selects a construction activity.
2. System identifies applicable safety requirements.
3. Checklist is generated from verified procedures.
4. Worker reviews the checklist.
5. Worker marks applicable items.
6. Unresolved critical requirements are highlighted.
7. Worker is instructed to seek supervisor approval before proceeding where necessary.

### Journey D: Cross-Device Sync

1. Worker completes assessment on mobile device.
2. Data stores locally (Room/IndexedDB).
3. When online, syncs to shared backend (PostgreSQL).
4. Supervisor sees updated data on dashboard (web/desktop).
5. Worker opens PWA on tablet — data is synchronized.

---

## 7. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Application must work without internet for core functionality on all platforms. | P0 |
| FR-02 | Users must submit text-based safety questions. | P0 |
| FR-03 | System must understand Hindi and English. | P0 |
| FR-04 | System must identify construction-related hazards. | P0 |
| FR-05 | System must retrieve relevant verified safety procedures. | P0 |
| FR-06 | System must identify insufficient information. | P0 |
| FR-07 | System must provide preventive recommendations. | P0 |
| FR-08 | System must support task-specific checklists. | P0 |
| FR-09 | System must flag critical safety concerns. | P0 |
| FR-10 | System must support voice input on supported platforms. | P1 |
| FR-11 | System must support spoken responses on supported platforms. | P1 |
| FR-12 | System must support image-based assessment on supported platforms. | P1 |
| FR-13 | System must support supervisor reporting on mobile and desktop. | P1 |
| FR-14 | System must store assessment history locally on each platform. | P1 |
| FR-15 | System should support additional regional languages. | P2 |
| FR-16 | System must support multi-device synchronization via shared backend. | P0 |
| FR-17 | System must provide functional feature parity between Android and web. | P0 |
| FR-18 | System must use shared authentication across platforms. | P0 |

**Priority definitions:**
- P0: Essential for MVP.
- P1: Important enhancement.
- P2: Future development.

---

## 8. AI System Architecture

### 8.1 High-Level Architecture

The AI pipeline uses multiple specialized components rather than depending entirely on a single language model.

```text
             USER INPUT (Android / Web / Desktop)
                  |
        +---------+---------+
        |                   |
     Text Input         Voice Input         Image Input
        |                   |                   |
        |              Local ASR           Vision Model
        |                   |                   |
        +---------+---------+-------------------+
                  |
          INPUT PROCESSING
                  |
          Context Extraction
                  |
          Task Classification
                  |
          Missing Information
                  |
          Safety Knowledge RAG
                  |
          AI MODEL ROUTING
                  |
       +-------------------+-------------------+
       |                   |                   |
  Android Local      Browser Local          Cloud Inference
  (llama.cpp)        (WebLLM/WebGPU)         (FastAPI)
       |                   |                   |
       +-------------------+-------------------+
                  |
          Hazard Reasoning
                  |
          Safety Validation
                  |
          Response Generation
                  |
          +-------+-------+
          |               |
       Risk Summary    Preventive
                       Guidance
          |               |
          +-------+-------+
                  |
              USER OUTPUT
```

### 8.2 Proposed AI Components

**Language Model**

A compact open-weight model specialized through supervised fine-tuning.

Potential starting models:
- Qwen-family open-weight models.
- Gemma-family open-weight models.
- Other compatible compact models.

Final selection should depend on licensing, language performance, inference speed and hardware constraints.

**Fine-tuning**

Use LoRA or QLoRA to specialize the model on construction safety reasoning.

Training examples should include:
- Construction scenarios.
- Hazard identification.
- Task-specific questions.
- Safety procedure interpretation.
- Missing-context detection.
- Risk prioritization.
- Appropriate refusal and escalation.
- Hindi and English examples.

**Retrieval-Augmented Generation (RAG)**

The system should retrieve expert-reviewed safety knowledge before generating recommendations.

**Vision Model**

A separate vision component can analyze visible hazards in uploaded photographs.

**Speech Model**

Local speech recognition and text-to-speech components should support Hindi and English.

### 8.3 Critical AI Safety Requirements

- The AI must not invent safety regulations.
- Every important safety recommendation should be traceable to verified knowledge or clearly identified as general guidance.
- Missing information must be explicitly acknowledged.
- Critical hazards must trigger conservative escalation.
- The system must not issue a definitive safe-to-work certification.
- The AI must never override approved site procedures or qualified safety personnel.
- Low-confidence or unsupported scenarios must be escalated rather than guessed.
- **Safety validation layer must operate independently of the language model.**

---

## 9. User Interface Requirements

### Public Website

Pages:
- Home (Landing)
- About KaamIQ
- Features
- How It Works
- Safety Intelligence
- For Construction Companies
- Contact
- Sign In
- Get Started

### Worker Application (Authenticated)

Primary navigation:
1. Dashboard
2. AI Safety Assistant
3. Check My Task
4. Scan Work Area
5. Safety Checklist
6. My Reports
7. PPE Recommendations
8. Settings

### Home Screen (Authenticated)

Display:
- Greeting and selected language.
- Large voice interaction button (where supported).
- Task assessment shortcut.
- Image assessment shortcut (where supported).
- Safety checklist shortcut.
- Recent assessments.
- Sync status indicator.

### Assessment Screen

Display:
- Task summary.
- Identified hazards.
- Risk priority.
- Why the situation may be dangerous.
- Recommended preventive measures.
- Missing information.
- Supervisor escalation instructions.
- Referenced safety knowledge.
- Local vs Cloud inference indicator.

### Design Principles

- Minimalist and easy-to-understand interface.
- Large touch targets.
- Simple language.
- High contrast.
- Clear visual hierarchy.
- Voice-first interaction where supported.
- No unnecessary technical terminology.
- Usable on affordable Android smartphones and all modern browsers.
- **Responsive design: mobile-first, tablet, desktop.**
- **PWA installable.**
- **Offline state clearly indicated.**

---

## 10. Non-Functional Requirements

### Performance
- Core AI inference must run locally where platform supports.
- Target response time: under 15 seconds for supported text assessments on selected target hardware.
- Application should minimize memory and battery consumption.

### Reliability
- The application must handle incomplete inputs.
- The system must provide fallback responses if AI inference fails.
- Safety knowledge should remain accessible even if the model is unavailable.
- Cross-device sync must resolve conflicts without data loss.

### Security
- Store user information locally by default.
- Encrypt sensitive locally stored records.
- Do not transmit site photographs without explicit authorization.
- Provide controlled supervisor access.
- Maintain an auditable record of knowledge versions and assessments.
- Shared authentication with secure token handling.
- HTTPS communication.

### Usability
- Support simple Hindi and English.
- Avoid long technical paragraphs.
- Make critical warnings visually distinguishable.
- Support users with limited reading proficiency through voice.

### Offline Capability

The following must work without internet:
- Core text interaction.
- Local knowledge retrieval.
- Supported language processing.
- Hazard assessment.
- Checklist generation.
- Assessment history.
- Offline speech and vision capabilities where installed.

The following may require connectivity:
- First-time account registration.
- Initial model downloads.
- Cloud AI inference.
- Remote supervisor analytics.
- Live product catalogue updates.
- Cross-device synchronization.
- Push notifications on unsupported browsers.

The application must display a clear connection status and distinguish local results from cloud results.

---

## 11. Suggested Technology Stack

| Layer | Android | Web | Shared |
|---|---|---|---|
| Application | Kotlin + Jetpack Compose | Next.js + React + TypeScript | — |
| Styling | Material3 | Tailwind CSS | — |
| Local Database | Room / SQLite | IndexedDB | — |
| Local AI | llama.cpp (GGUF) | WebLLM / WebGPU / Transformers.js | — |
| Backend | FastAPI (Python) | FastAPI (Python) | FastAPI (Python) |
| Database | — | — | PostgreSQL |
| Auth | Shared JWT/OAuth | Shared JWT/OAuth | Shared |
| Sync | Custom | Custom | Custom |
| File Storage | Local | IndexedDB/Cache | S3-compatible |
| Deployment | APK/AAB | Docker + Web Hosting | Docker |
| Model Fine-tuning | Hugging Face + PEFT + QLoRA | — | — |
| Vector Database | FAISS (local) | IndexedDB vector / Local | — |
| Speech Recognition | Whisper-compatible local | Browser ASR / Local | — |
| Text-to-Speech | Piper/local TTS | Browser TTS / Local | — |
| Image Understanding | Compact vision-language model | Browser vision / Local | — |
| Data Validation | Pydantic | Pydantic | Pydantic |
| Testing | Pytest + Playwright | Pytest + Playwright | Pytest + Playwright |

Technology selection is provisional and should be validated against the target hardware.

---

## 12. MVP Scope

The first release should prioritize a working, reliable safety assessment pipeline over a large collection of features.

### MVP — Must Have

1. Offline application on Android and web (PWA).
2. Hindi and English text interaction on all platforms.
3. Specialized construction safety model.
4. Verified safety knowledge base.
5. Task-aware hazard identification.
6. Contextual safety recommendations.
7. Missing-information detection.
8. Critical hazard escalation.
9. Task-specific safety checklist.
10. Local assessment history (Room + IndexedDB).
11. Shared FastAPI backend with deterministic safety validation.
12. Cross-device synchronization (when online).
13. Public website.
14. Responsive web application (PWA).

### MVP — If Time Permits

1. Voice input/output on supported platforms.
2. Image-assisted assessment on supported platforms.
2. Supervisor dashboard with analytics.
3. PPE recommendation engine with commercial transparency.

### Future Releases

- More Indian regional languages.
- Advanced computer vision.
- Site-specific safety knowledge.
- Multi-site enterprise management.
- Industry expansion.
- Expert feedback and model improvement pipeline.
- iOS native application.

---

## 13. Acceptance Criteria

The MVP will be considered functionally complete when:

**AC-01: Offline operation**
- A worker can complete a supported assessment with the internet disabled on both Android and web.

**AC-02: Language support**
- The system correctly processes supported Hindi and English test inputs on all platforms.

**AC-03: Hazard identification**
- The model identifies relevant hazards in the curated construction scenario evaluation set.

**AC-04: Contextual reasoning**
- Different working conditions produce appropriately different assessments.

**AC-05: Missing information**
- The model asks clarifying questions when essential context is unavailable.

**AC-06: Critical hazard handling**
- Defined critical scenarios trigger conservative stop-work and escalation guidance.

**AC-07: Verified knowledge**
- Safety recommendations can be traced to approved knowledge sources.

**AC-08: Checklist generation**
- Task-specific checklists contain relevant, verified safety requirements.

**AC-09: Error handling**
- The system does not produce fabricated safety assurances when components fail.

**AC-10: Data persistence**
- Assessment history remains accessible after restarting the application on each platform.

**AC-11: Cross-device sync**
- Assessment completed on one platform appears on another after synchronization.

**AC-12: Safety-commercial separation**
- Sponsored PPE listings do not influence safety assessment outcomes.

---

## 14. Testing Strategy

### Functional Testing
- Text input on all platforms.
- Language handling.
- Task classification.
- RAG retrieval.
- Checklist generation.
- Offline functionality.
- Cross-device synchronization.

### AI Evaluation
- Hazard identification accuracy.
- Critical hazard false-negative rate.
- Unsupported recommendation rate.
- Retrieval relevance.
- Hindi and English consistency.
- Uncertainty handling.
- Platform consistency.

### Safety Testing
- Missing PPE scenarios.
- Unsafe work-at-height scenarios.
- Electrical hazard scenarios.
- Equipment malfunction scenarios.
- Conflicting safety instructions.
- Ambiguous descriptions.
- Adversarial prompts attempting to bypass safety rules.

### Device Testing
- Low-memory Android devices.
- Limited storage.
- Airplane mode.
- Interrupted inference.
- Battery consumption.
- Noisy environments for speech recognition.
- Browser compatibility (Chrome, Firefox, Safari, Edge).
- PWA installation and offline launch.
- WebGPU availability detection.

All critical safety scenarios must undergo expert review before any real-world pilot.

---

## 15. Development Roadmap

### Phase 1 — Research and Dataset Preparation
- Define supported construction tasks.
- Collect authoritative safety references.
- Consult construction safety professionals.
- Create structured hazard categories.
- Prepare expert-reviewed training and evaluation datasets.

### Phase 2 — AI Foundation
- Select the base model.
- Prepare the fine-tuning dataset.
- Fine-tune the specialized model.
- Build the local inference pipeline (Android + Web).
- Implement RAG and safety validation.

### Phase 3 — MVP Application
- Build the worker interface (Android + Web).
- Integrate local AI inference.
- Implement task assessment.
- Build checklist generation.
- Implement offline storage (Room + IndexedDB).
- Build shared FastAPI backend.
- Implement cross-device synchronization.
- Build public website.

### Phase 4 — Validation
- Run curated scenario tests.
- Evaluate critical hazard detection.
- Test Hindi and English performance.
- Conduct expert reviews.
- Fix safety-related failures.

### Phase 5 — Demonstration and Pilot
- Prepare realistic construction scenarios.
- Demonstrate offline functionality on Android and web.
- Validate with a small group of workers and safety professionals.
- Gather feedback for the next release.

---

## 16. Product Success Metrics

Initial pilot targets:

| Metric | Target |
|---|---|
| Offline core functionality | 100% of supported workflows on Android and web |
| Hindi/English test coverage | Both languages on all platforms |
| Critical scenario recall | At least 99% on the defined critical test set |
| Verified knowledge traceability | 100% of safety-critical recommendations |
| Supported checklist generation | At least 90% success |
| Core assessment latency | Under 15 seconds on target hardware |
| Cross-device sync success | 95%+ within 30 seconds of connectivity |

These targets must be treated as validation goals, not guarantees. Critical safety performance requires independent expert review.

---

## 17. Product Limitations

KaamIQ is an AI-powered decision-support and safety-awareness tool.

It cannot:
- Guarantee accident prevention.
- Certify a worksite as safe.
- Replace qualified safety officers.
- Replace mandatory inspections.
- Determine hidden structural integrity from photographs.
- Independently authorize dangerous work.
- Replace emergency response services.
- Provide real-time sensor monitoring (future consideration).

The system must direct users to qualified personnel whenever the available information is insufficient or a potentially critical hazard is identified.

---

## 18. Final Product Definition

KaamIQ is not intended to be another general-purpose AI chatbot.

It is a specialized, offline-first, multi-device construction safety intelligence system that combines local language models, verified domain knowledge, contextual reasoning, multilingual interaction, and cross-device synchronization.

Its defining capability is the ability to translate a worker's description of a real-world task into understandable, context-sensitive safety guidance on any device.

**Product tagline:**

"Safety Intelligence. Wherever Work Happens."

**Core mission:**

Making expert-reviewed safety knowledge accessible to every worker, even where the internet cannot reach.

**One platform. Every device. Safety intelligence wherever work happens.**