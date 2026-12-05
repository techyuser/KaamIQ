import { FastApiConfig } from './config';
import { SafetyService } from './services/safety';
import { KnowledgeService } from './services/knowledge';
import { AssessmentService } from './services/assessment';
import { ChecklistsService } from './services/checklists';
import { HazardsService } from './services/hazards';

export const api = {
  config: FastApiConfig,
  safety: new SafetyService(),
  knowledge: new KnowledgeService(),
  assessment: new AssessmentService(),
  checklists: new ChecklistsService(),
  hazards: new HazardsService(),
};
