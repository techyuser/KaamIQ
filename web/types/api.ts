export interface User {
  id: string;
  name: string;
  email: string;
  role: 'worker' | 'supervisor' | 'safety_officer';
  language: 'en' | 'hi';
  siteId?: string;
}

export interface SafetyAssessment {
  id: string;
  taskDescription: string;
  language: 'en' | 'hi';
  hazards: Hazard[];
  ppeRequired: PPE[];
  preventiveMeasures: string[];
  stopWorkConditions: string[];
  escalationRequired: boolean;
  confidence: number;
  source: 'local' | 'cloud';
  createdAt: string;
  userId: string;
}

export interface Hazard {
  id: string;
  category: 'height' | 'electrical' | 'falling_objects' | 'machinery' | 'materials' | 'ppe' | 'environmental' | 'chemical';
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  descriptionHi: string;
  prevention: string;
  preventionHi: string;
  applicableStandards: string[];
}

export interface PPE {
  id: string;
  name: string;
  nameHi: string;
  category: 'head' | 'eye' | 'hearing' | 'respiratory' | 'hand' | 'foot' | 'body' | 'fall_protection';
  required: boolean;
  certification: string;
  description: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  textHi: string;
  completed: boolean;
  category: string;
  hazardId?: string;
}

export interface SafetyChecklist {
  id: string;
  taskId: string;
  title: string;
  titleHi: string;
  items: ChecklistItem[];
  completedCount: number;
  totalCount: number;
  createdAt: string;
}

export interface KnowledgeEntry {
  id: string;
  category: string;
  title: string;
  titleHi: string;
  content: string;
  contentHi: string;
  tags: string[];
  lastReviewed: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contentHi?: string;
  language: 'en' | 'hi';
  timestamp: string;
  assessmentId?: string;
}

export interface SyncStatus {
  lastSync: string;
  pendingCount: number;
  isOnline: boolean;
}
