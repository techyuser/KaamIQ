# KaamIQ
## Business Requirements Document (BRD)

**Product:** KaamIQ  
**Product Category:** AI-powered Construction Safety Intelligence Platform  
**Version:** 2.0  
**Document Status:** Revised for Multi-Device Architecture  
**Target Market:** Indian Construction Industry  
**Primary Users:** Construction Workers, Site Supervisors and Safety Officers  
**Platforms:** Android Native Application, Responsive Web Application (PWA), Public Website, Supervisor Dashboard  
**Previous Version:** 1.0 (Android-only scope)  
**Change Date:** 2026-12-05

---

## Revision History

| Version | Date | Author | Description |
|---|---|---|---|
| 1.0 | Initial | Product Team | Android-only offline-first safety assistant |
| 2.0 | 2026-12-05 | Architecture Team | Multi-device platform: Android native, Web/PWA, Supervisor Dashboard, Shared FastAPI backend |

---

## 1. Executive Summary

KaamIQ is a unified, multi-device, offline-first, multilingual AI-powered construction safety intelligence platform designed to reduce workplace accidents by helping construction workers recognize, understand and respond to potential hazards before they become incidents.

Construction workers frequently operate in environments where safety information is difficult to access, technical instructions are not understood, and professional safety supervision may be limited.

Traditional safety systems largely depend on written instructions, training sessions, warning signs and human supervision. These approaches do not always provide contextual guidance at the exact moment a worker needs it.

KaamIQ aims to bridge this gap through a specialized AI system capable of understanding construction activities, interpreting worker queries in regional languages, identifying contextual safety risks and providing understandable preventive guidance — accessible on any device the worker or supervisor uses.

Unlike conventional safety applications, KaamIQ is designed to function without continuous internet connectivity, making it suitable for remote construction sites and resource-constrained environments.

**Vision:** Make practical construction safety knowledge accessible to every worker, regardless of literacy level, language, internet availability, or device.

## 2. Problem Statement

Construction workers encounter numerous occupational hazards, including:

- Working at heights and on unstable platforms.
- Electrical exposure and unsafe wiring.
- Falling objects and unsecured materials.
- Unsafe machinery operation.
- Improper handling of construction materials.
- Inadequate personal protective equipment (PPE).
- Unsafe combinations of tasks and environmental conditions.

However, the underlying problem extends beyond the existence of these hazards.

### 2.1 The communication gap

Many safety instructions are documented in formal or technical language that workers may not understand.

### 2.2 The contextual awareness gap

A worker may know general safety rules but fail to recognize why a particular combination of activities and site conditions creates a dangerous situation.

### 2.3 The accessibility gap

Construction sites may have unreliable internet connectivity, limited access to professional safety personnel and insufficient digital infrastructure. Workers may only have access to personal smartphones, shared tablets, or site office computers.

### 2.4 The knowledge gap

Safety knowledge is frequently distributed across manuals, experienced workers, supervisors and training materials rather than being accessible through a unified, searchable system.

### 2.5 The intervention gap

Existing safety practices often focus on training and post-incident reporting. Workers also need accessible preventive guidance during daily operations, on whatever device is available.

### 2.6 The device fragmentation gap

Construction organizations use a mix of Android phones, tablets, laptops, and desktop computers. Safety intelligence must be available consistently across all these devices with the same core workflows, adapted to each device's capabilities.

## 3. Business Objectives

KaamIQ aims to:

1. Improve access to practical construction safety knowledge across all device types.
2. Reduce the communication barrier between safety professionals and workers.
3. Enable contextual hazard identification before work begins, on any device.
4. Make safety guidance accessible in multiple Indian languages (initially Hindi and English).
5. Provide essential functionality without internet connectivity on all supported platforms.
6. Support supervisors in communicating and documenting safety concerns across devices.
7. Demonstrate how specialized local AI models can address real-world industrial problems across Android native and web platforms.
8. Maintain functional feature parity between Android and web applications with device-adaptive AI execution.
9. Establish a unified safety intelligence platform with shared authentication, knowledge, and synchronization.

## 4. Target Stakeholders

### Primary stakeholders

**Construction Workers**
- Need understandable safety instructions.
- Require quick access to preventive guidance.
- May have limited literacy or digital experience.
- Use personal Android smartphones, shared tablets, or site computers.

**Site Supervisors**
- Need to communicate safety procedures.
- Require a consistent way to identify and communicate risks.
- Need assistance preparing task-specific safety briefings.
- Access the platform from mobile devices on-site and desktops in site offices.

**Safety Officers**
- Need structured hazard observations.
- Require a supporting tool for safety education and awareness.
- Need visibility into recurring safety concerns.
- Use both mobile and desktop interfaces for reporting and analytics.

### Secondary stakeholders

- Construction companies.
- Small contractors.
- Industrial training organizations.
- Occupational safety organizations.
- Infrastructure developers.

## 5. Proposed Solution

KaamIQ will provide a unified AI-powered safety assistant accessible through multiple client applications that share the same central intelligence, knowledge repository, backend services, and user accounts.

The system will allow workers to describe their intended activity through text or voice. Where supported, workers may also submit photographs of their work environment.

The AI will analyze the available context and generate:
- Identified potential hazards.
- Explanation of why a situation may be unsafe.
- Relevant preventive measures.
- Required protective equipment.
- Conditions under which work should not proceed.
- Recommended escalation to a supervisor or qualified safety professional.

KaamIQ will not replace certified safety professionals, mandatory site inspections or approved safety procedures.

## 6. Core Business Capabilities

### 6.1 Task-Aware Safety Intelligence

Understand the task being performed instead of relying exclusively on generic safety FAQs.

### 6.2 Contextual Hazard Assessment

Consider available information such as:
- Nature of the task.
- Tools and equipment involved.
- Working environment.
- Weather and visibility conditions.
- Height and access conditions.
- Relevant safety procedures.

### 6.3 Multilingual Interaction

Allow workers to communicate in supported regional languages, initially prioritizing Hindi and English, across all platforms.

### 6.4 Offline AI Accessibility

Provide essential safety reasoning and verified knowledge through locally deployed AI models on Android (llama.cpp) and browser-local inference where supported (WebLLM/WebGPU), with cloud fallback when connected.

### 6.5 Safety Knowledge Repository

Maintain structured information covering:
- Construction safety procedures.
- Hazard categories.
- PPE requirements.
- Preventive measures.
- Emergency response guidance.
- Task-specific safety checklists.

Knowledge is version-controlled, expert-reviewed, and synchronized across all platforms.

### 6.6 Supervisor Support

Provide tools to create task-specific safety briefings, review reported concerns and communicate preventive instructions — accessible from both mobile and desktop interfaces.

### 6.7 Cross-Device Synchronization

Maintain consistent user profiles, assessment history, safety knowledge, and checklists across Android and web platforms through shared backend synchronization.

## 7. Business Requirements

| ID | Business requirement | Priority | Traceability |
|---|---|---|---|
| BR-01 | System must provide construction-specific safety intelligence. | Critical | PR-FR-01, SRS-FR-AIAS-01 |
| BR-02 | System must support offline operation on all platforms. | Critical | PR-FR-02, SRS-FR-OFF-01 |
| BR-03 | System must support Hindi and English across all platforms. | Critical | PR-FR-03, SRS-FR-AIAS-02 |
| BR-04 | System must identify contextual hazards. | Critical | PR-FR-04, SRS-FR-HAZ-01 |
| BR-05 | System must provide actionable preventive guidance. | Critical | PR-FR-05, SRS-FR-AIAS-05 |
| BR-06 | System must support voice-based interaction on supported platforms. | High | PR-FR-10, SRS-FR-VOICE-01 |
| BR-07 | System should support image-based hazard assessment. | High | PR-FR-12, SRS-FR-IMG-01 |
| BR-08 | System should support supervisor workflows on mobile and desktop. | Medium | PR-FR-13, SRS-FR-SUP-01 |
| BR-09 | System should maintain safety observations and reports with cross-device sync. | Medium | PR-FR-14, SRS-FR-OFF-04 |
| BR-10 | System should support additional regional languages. | Future | PR-FR-15 |
| BR-11 | System must provide functional feature parity between Android and web. | Critical | PR-FR-16, TD-ADR-012 |
| BR-12 | System must use shared authentication and user profiles across platforms. | Critical | TD-ADR-013 |
| BR-13 | System must maintain safety-commercial separation on all platforms. | Critical | PR-COMM-01, SRS-NFR-SEC-05 |

## 8. Business Scope

### In Scope

- Offline-first AI safety assistant on Android and web.
- Public marketing website for discovery and user acquisition.
- Responsive web application (PWA) installable on all devices.
- Native Android application (Kotlin/Jetpack Compose).
- Supervisor dashboard accessible on mobile and desktop.
- Shared FastAPI backend with PostgreSQL.
- Construction-specific knowledge base with version control.
- Contextual hazard reasoning with deterministic validation.
- Hindi and English interaction on all platforms.
- Voice input and spoken responses where platform supports.
- Safety checklist generation from verified procedures.
- Image-assisted hazard observations (platform-dependent).
- Supervisor-facing reporting and analytics.
- Local data storage: Room/SQLite (Android), IndexedDB (Web).
- Cross-device synchronization via shared backend.
- Hybrid AI: local inference + cloud fallback.
- PPE recommendations with commercial transparency.

### Out of Scope

- Autonomous control of construction machinery.
- Replacement of professional safety inspections.
- Automated certification of a construction site as safe.
- Guaranteed prediction of accidents.
- Emergency service dispatch.
- Unsupervised control of electrical or mechanical systems.
- iOS native application (future consideration).
- Real-time sensor integration (future consideration).

## 9. Business Success Metrics

The following are proposed pilot targets, not established performance claims.

| Met | Initial target | Traceability |
|---|---|---|
| Supported offline workflows | 100% of defined MVP workflows on both Android and web | SRS-NFR-PER-01 |
| Hindi and English support | Both supported on all platforms | SRS-NFR-USA-01 |
| Safety assessment response | Under 15 seconds on target hardware (Android & web) | SRS-NFR-PER-02 |
| Critical hazard test coverage | 100% of defined critical scenarios tested | SRS-AI-01 |
| Safety guidance factual accuracy | At least 95% on a curated evaluation set | SRS-AI-03 |
| Task-specific checklist generation | Successful on at least 90% of supported test cases | SRS-FR-CHK-03 |
| Offline availability | No internet required for core workflows on both platforms | SRS-FR-OFF-01 |
| Cross-device data consistency | Synchronized profiles, history, and knowledge | TD-ADR-013 |
| Feature parity | Core workflows identical on Android and web | TD-Section 8 |

Safety evaluation must prioritize false-negative rates for critical hazards, not just overall accuracy.

## 10. Business Constraints

- Limited compute resources on affordable smartphones.
- Limited internet connectivity at certain sites.
- Background noise affecting speech recognition.
- Language and dialect variations.
- Incomplete or ambiguous worker descriptions.
- Potentially incorrect AI-generated responses.
- Limited access to expert-verified construction safety datasets.
- WebGPU support varies across browsers and devices.
- Browser storage may be cleared or evicted by the OS.
- Background inference subject to browser lifecycle restrictions.
- Different local storage technologies (Room vs IndexedDB) require careful synchronization design.

## 11. Business Risks

| Risk | Mitigation | Traceability |
|---|---|---|
| AI provides unsafe advice | Verified knowledge retrieval, conservative responses and expert evaluation | SRS-FR-AIAS-10, SRS-AI-7.4 |
| Critical hazards go undetected | Escalation rules and explicit uncertainty handling | SRS-FR-HAZ-09 |
| Language misunderstandings | Regional language testing and speech validation | SRS-FR-AIAS-02 |
| Limited device performance | Quantized small language models; cloud fallback | TD-ADR-008, TD-ADR-010 |
| Outdated safety knowledge | Version-controlled expert-reviewed knowledge base | SRS-5.3 |
| Workers over-rely on AI | Clear limitations and supervisor escalation | SRS-FR-AIAS-07 |
| Cross-device sync conflicts | UUID identifiers, versioning, timestamps, idempotent sync | TD-Section 11 |
| Browser storage eviction | Graceful degradation; cloud fallback; clear user messaging | TD-Section 7 |
| Commercial influence on safety | Independent engines; sponsored labeling; verification rules | SRS-Section 8, BR-13 |

## 12. Expected Business Impact

KaamIQ aims to create measurable value through:

- Description of potential business value:
  - Better access to safety education on any device.
  - Improved hazard awareness.
  - More consistent safety communication.
  - Increased accessibility of expert-reviewed knowledge.
  - Better documentation of recurring safety concerns.
  - Potential reduction in preventable workplace risks.
  - Unified safety intelligence across the organization's device ecosystem.

## 13. Future Business Opportunities

Following successful validation, KaamIQ could expand into:

- Industrial manufacturing.
- Warehousing and logistics.
- Mining safety.
- Agricultural machinery safety.
- Infrastructure maintenance.
- Vocational training and skill development.
- iOS native application.
- Real-time IoT sensor integration.
- Advanced supervisor analytics and predictive safety insights.

## 14. Conclusion

KaamIQ addresses a critical gap in construction safety: the inability to consistently translate safety knowledge into understandable, contextual guidance at the point of work, on whatever device the worker or supervisor has available.

By combining specialized local AI, multilingual communication, structured safety knowledge, and a unified multi-device platform with shared backend intelligence, KaamIQ aims to make preventive safety intelligence accessible to workers regardless of their connectivity, technical background, or device choice.

**One platform. Every device. Safety intelligence wherever work happens.**

---

## Traceability Matrix

| BRD Requirement | PRD Requirement | SRS Requirement | Technical Design ADR |
|---|---|---|---|
| BR-01 | FR-01, FR-04 | FR-AIAS-01, FR-HAZ-01 | ADR-011 |
| BR-02 | FR-01, FR-14 | FR-OFF-01, FR-OFF-02 | ADR-006, ADR-007, ADR-008, ADR-009 |
| BR-03 | FR-03 | FR-AIAS-02, FR-VOICE-03 | ADR-011 |
| BR-04 | FR-04 | FR-HAZ-04 | ADR-011 |
| BR-05 | FR-05, FR-07 | FR-AIAS-05 | ADR-011 |
| BR-06 | FR-10, FR-11 | FR-VOICE-01, FR-VOICE-05 | ADR-008, ADR-009 |
| BR-07 | FR-12 | FR-IMG-01 | ADR-008, ADR-009 |
| BR-08 | FR-13 | FR-SUP-01 | ADR-002, ADR-003 |
| BR-09 | FR-14 | FR-OFF-04, FR-OFF-07 | ADR-013 |
| BR-10 | FR-15 | - | - |
| BR-11 | FR-16 | - | ADR-012 |
| BR-12 | - | FR-AUTH-01 | ADR-013 |
| BR-13 | - | NFR-SEC-05 | ADR-014 |