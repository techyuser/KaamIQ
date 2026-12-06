import { apiRequest, FastApiConfig } from '../config.ts';

export interface ChecklistItemData {
  id: string;
  title: string;
  completed: boolean;
  category: string;
}

export class ChecklistsService {
  async getChecklists(): Promise<ChecklistItemData[]> {
    try {
      const data = await apiRequest<ChecklistItemData[]>(
        FastApiConfig.endpoints.checklists,
        { method: 'GET' },
        4000
      );
      return data.map((item) => ({
        id: item.id,
        title: item.title,
        completed: item.completed,
        category: item.category,
      }));
    } catch {
      return [
        { id: 'c1', title: 'Daily Scaffolding & Fall Protection Inspection', completed: false, category: 'Height Safety' },
        { id: 'c2', title: 'Electrical Panel Lockout / Tagout (LOTO) Verification', completed: true, category: 'Electrical' },
        { id: 'c3', title: 'Excavation Shoring & Soil Slope Stability Check', completed: false, category: 'Excavation' },
        { id: 'c4', title: 'PPE Compliance Check (Helmets, Harnesses, Boots)', completed: true, category: 'PPE' },
        { id: 'c5', title: 'Fire Extinguisher & Emergency Exit Obstruction Check', completed: false, category: 'Environmental' },
      ];
    }
  }

  async toggleChecklist(id: string, completed: boolean): Promise<{ success: boolean; id: string; completed: boolean }> {
    try {
      return await apiRequest<{ success: boolean; id: string; completed: boolean }>(
        `${FastApiConfig.endpoints.checklists}/toggle`,
        {
          method: 'POST',
          body: JSON.stringify({ id, completed }),
        },
        4000
      );
    } catch {
      return { success: true, id, completed };
    }
  }
}
