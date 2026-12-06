import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { apiRequest, FastApiConfig, fetchWithTimeout } from '../lib/api/config.ts';
import { AssessmentService } from '../lib/api/services/assessment.ts';
import { ChecklistsService } from '../lib/api/services/checklists.ts';
import { HazardsService } from '../lib/api/services/hazards.ts';
import { KnowledgeService } from '../lib/api/services/knowledge.ts';
import { SafetyService } from '../lib/api/services/safety.ts';
import { DICTATION_LANGUAGES, PROFESSIONS } from '../lib/constants/safety.ts';

function withMockFetch(
  mockImpl: typeof fetch,
  fn: () => Promise<void>
): Promise<void> {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mockImpl;
  return fn().finally(() => {
    globalThis.fetch = originalFetch;
  });
}

describe('KaamIQ API Services & Offline Fallbacks', () => {
  it('exposes expected API endpoints and profession/language constants', () => {
    assert.equal(FastApiConfig.endpoints.assessments, '/api/v1/assessments');
    assert.ok(PROFESSIONS.some(p => p.id === 'rigger'));
    assert.ok(PROFESSIONS.some(p => p.id === 'electrician'));
    assert.ok(DICTATION_LANGUAGES.some(l => l.id === 'hinglish'));
    assert.ok(DICTATION_LANGUAGES.some(l => l.id === 'hi-IN'));
  });

  it('SafetyService uses backend response when available', async () => {
    await withMockFetch(
      (async () =>
        new Response(
          JSON.stringify({
            risk_level: 'HIGH',
            hazards: ['Suspended load'],
            preventive_controls: ['Use tag lines'],
            knowledge_reference: 'IS 13367',
            escalation_required: true,
            source: 'ai-gemini',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )) as typeof fetch,
      async () => {
        const svc = new SafetyService();
        const res = await svc.evaluate('steel unloading', 'rigger', 'hinglish');
        assert.equal(res.success, true);
        assert.equal(res.riskLevel, 'HIGH');
        assert.equal(res.source, 'ai-gemini');
        assert.deepEqual(res.hazards, ['Suspended load']);
      }
    );
  });

  it('SafetyService falls back cleanly offline for height, electrical, steel, excavation, and welding', async () => {
    await withMockFetch(
      (async () => {
        throw new Error('Network offline');
      }) as typeof fetch,
      async () => {
        const svc = new SafetyService();

        const height = await svc.evaluate('ऊंचाई पर मचान का काम');
        assert.equal(height.source, 'offline-fallback');
        assert.equal(height.riskLevel, 'CRITICAL');

        const elec = await svc.evaluate('bijli panel wiring');
        assert.equal(elec.riskLevel, 'CRITICAL');

        const steel = await svc.evaluate('heavy steel unloading');
        assert.equal(steel.riskLevel, 'HIGH');

        const exc = await svc.evaluate('trench khudai');
        assert.equal(exc.riskLevel, 'CRITICAL');

        const weld = await svc.evaluate('gas welding');
        assert.equal(weld.riskLevel, 'HIGH');

        const gen = await svc.evaluate('site sweeping');
        assert.equal(gen.riskLevel, 'MEDIUM');
      }
    );
  });

  it('AssessmentService enriches evaluation with id and timestamp', async () => {
    await withMockFetch(
      (async () => {
        throw new Error('Offline');
      }) as typeof fetch,
      async () => {
        const svc = new AssessmentService();
        const res = await svc.submitAssessment({ taskDescription: 'scaffolding check', userId: 'u1' });
        assert.ok(res.id.startsWith('assessment-'));
        assert.ok(res.createdAt.length > 10);
        assert.equal(res.riskLevel, 'CRITICAL');
      }
    );
  });

  it('KnowledgeService, HazardsService, and ChecklistsService provide offline fallbacks', async () => {
    await withMockFetch(
      (async () => {
        throw new Error('Offline');
      }) as typeof fetch,
      async () => {
        const kb = await new KnowledgeService().getKnowledge();
        assert.ok(kb.length >= 4);
        assert.ok(kb[0].titleHi.length > 0);

        const hazards = await new HazardsService().getHazards();
        assert.ok(hazards.length >= 4);
        assert.ok(hazards.every(h => Boolean(h.severity)));

        const checklistsSvc = new ChecklistsService();
        const items = await checklistsSvc.getChecklists();
        assert.ok(items.length >= 5);

        const toggled = await checklistsSvc.toggleChecklist('c1', true);
        assert.equal(toggled.success, true);
        assert.equal(toggled.completed, true);
      }
    );
  });

  it('apiRequest throws on non-OK HTTP responses', async () => {
    await withMockFetch(
      (async () => new Response('Server Error', { status: 500 })) as typeof fetch,
      async () => {
        await assert.rejects(
          () => apiRequest('/api/v1/knowledge', { method: 'GET' }, 1000),
          /API request failed \(500\)/
        );
      }
    );
  });

  it('fetchWithTimeout aborts slow requests', async () => {
    await withMockFetch(
      ((_url: string | URL | Request, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        })) as typeof fetch,
      async () => {
        await assert.rejects(
          () => fetchWithTimeout('http://localhost:9999/slow', {}, 25),
          { name: 'AbortError' }
        );
      }
    );
  });
});
