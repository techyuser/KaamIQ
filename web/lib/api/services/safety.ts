import { apiRequest, FastApiConfig } from '../config.ts';

export interface SafetyEvaluationResult {
  success: boolean;
  source: string;
  riskLevel: string;
  hazards: string[];
  preventiveControls: string[];
  knowledgeRef: string;
  escalationRequired: boolean;
}

interface BackendEvaluationPayload {
  risk_level?: string;
  hazards?: string[];
  preventive_controls?: string[];
  knowledge_reference?: string;
  escalation_required?: boolean;
  source?: string;
}

export class SafetyService {
  async evaluate(taskDescription: string, profession?: string, language?: string): Promise<SafetyEvaluationResult> {
    try {
      const data = await apiRequest<BackendEvaluationPayload>(
        `${FastApiConfig.endpoints.assessments}/evaluate`,
        {
          method: 'POST',
          body: JSON.stringify({ task_description: taskDescription, profession, language }),
        },
        15000
      );

      return {
        success: true,
        source: data.source || 'backend',
        riskLevel: data.risk_level || 'MEDIUM',
        hazards: data.hazards || ['General site safety'],
        preventiveControls: data.preventive_controls || ['Follow standard safety guidelines'],
        knowledgeRef: data.knowledge_reference || 'IS / OSHA Standard',
        escalationRequired: data.escalation_required || false,
      };
    } catch {
      // Offline fallback
      const desc = taskDescription.toLowerCase();
      if (['height', 'drilling', 'scaffolding', 'ladder', 'roof', 'machan', 'ऊंचाई', 'मचान'].some(k => desc.includes(k))) {
        return {
          success: true,
          source: 'offline-fallback',
          riskLevel: 'CRITICAL',
          hazards: ['Fall from height (> 2 meters)', 'Unsecured platform or scaffolding instability', 'Falling tools or materials onto workers below'],
          preventiveControls: [
            'Wear a full-body safety harness anchored to a certified structural lifeline.',
            'Verify the scaffolding tag is green and inspected within the last 24 hours.',
            'Install guardrails, mid-rails, and toe boards before work commences.',
            'Use tool lanyards and barricade the drop zone below.'
          ],
          knowledgeRef: 'IS 4912:1978 / OSHA 1926.501',
          escalationRequired: true
        };
      } else if (['electrical', 'wire', 'power', 'shock', 'panel', 'cable', 'bijli', 'बिजली', 'करंट'].some(k => desc.includes(k))) {
        return {
          success: true,
          source: 'offline-fallback',
          riskLevel: 'CRITICAL',
          hazards: ['Severe electrical shock or electrocution', 'Arc flash and thermal burns', 'Exposed live wire or wet-surface contact'],
          preventiveControls: [
            'Isolate power supply and apply Lockout/Tagout (LOTO) before starting.',
            'Verify zero voltage with a calibrated tester before touching conductors.',
            'Use 1000V insulated tools, dielectric gloves, and rubber-soled boots.',
            'Ensure ELCB/RCCB (30 mA) protection on all temporary site circuits.'
          ],
          knowledgeRef: 'IS 5216 / OSHA 1926.416',
          escalationRequired: true
        };
      } else if (['steel', 'unloading', 'loading', 'crane', 'rigging', 'lifting', 'rebar', 'sariya', 'सरिया', 'heavy', 'truck', 'load'].some(k => desc.includes(k))) {
        return {
          success: true,
          source: 'offline-fallback',
          riskLevel: 'HIGH',
          hazards: ['Crushing or pinch-point injury from shifting heavy steel bundles', 'Suspended load drop due to sling, shackle, or crane failure', 'Sharp-edge hand lacerations and severe back strain'],
          preventiveControls: [
            'Use a certified crane/hoist for heavy steel—inspect wire ropes, slings, and shackles before lifting.',
            'Maintain a strict exclusion zone; never stand under or in the swing path of suspended loads.',
            'Use two tag lines to guide steel bundles and wear cut-resistant gloves with steel-toe boots.',
            'Stack unloaded steel on level timber dunnage with side chocks to prevent rolling.'
          ],
          knowledgeRef: 'IS 13367 / OSHA 1926.251 (Material Handling & Rigging)',
          escalationRequired: true
        };
      } else if (['excavation', 'trench', 'digging', 'pit', 'khudai', 'खुदाई', 'mitti', 'soil'].some(k => desc.includes(k))) {
        return {
          success: true,
          source: 'offline-fallback',
          riskLevel: 'CRITICAL',
          hazards: ['Trench wall collapse or soil cave-in', 'Underground utility strike (electric, gas, or water lines)', 'Workers or equipment falling into open excavation'],
          preventiveControls: [
            'Install shoring, sloping, or trench boxes for excavations deeper than 1.5 meters.',
            'Scan and mark underground utilities before any digging.',
            'Keep excavated soil and heavy machinery at least 1 meter back from the edge.',
            'Provide rigid barricades and a safe ladder within 7.5 meters.'
          ],
          knowledgeRef: 'IS 3764 / OSHA 1926.651',
          escalationRequired: true
        };
      } else if (['weld', 'welding', 'cutting', 'grinder', 'grinding', 'hot work', 'cylinder', 'gas', 'spark', 'वेल्डिंग'].some(k => desc.includes(k))) {
        return {
          success: true,
          source: 'offline-fallback',
          riskLevel: 'HIGH',
          hazards: ['Fire or explosion from sparks near flammables or gas cylinders', 'Arc eye (UV radiation), thermal burns, and flying particles', 'Toxic welding fume inhalation'],
          preventiveControls: [
            'Obtain a Hot Work Permit and keep an ABC fire extinguisher within 5 meters.',
            'Wear an auto-darkening welding helmet, leather apron, and welding gloves.',
            'Clear combustibles within 11 meters or cover with fire blankets.',
            'Chain gas cylinders upright with flashback arrestors fitted.'
          ],
          knowledgeRef: 'IS 818 / OSHA 1926.352',
          escalationRequired: false
        };
      } else {
        return {
          success: true,
          source: 'offline-fallback',
          riskLevel: 'MEDIUM',
          hazards: ['Manual handling strain and struck-by site equipment hazards', 'Slip, trip, and fall hazards from uneven surfaces or debris', 'Falling debris or overhead tool hazards'],
          preventiveControls: [
            'Conduct a 2-minute pre-task toolbox talk with the crew before starting.',
            'Wear mandatory PPE: IS-certified helmet, high-visibility vest, gloves, and steel-toe boots.',
            'Keep walkways clear, barricade active work zones, and inspect tools before use.'
          ],
          knowledgeRef: 'IS 12254 / General Site Safety Standard',
          escalationRequired: false
        };
      }
    }
  }
}
