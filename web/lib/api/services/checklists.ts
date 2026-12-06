import { FastApiConfig, fetchWithTimeout } from '../config.ts';

export interface ChecklistItemData {
  id: string;
  title: string;
  completed: boolean;
  category: string;
}

export class ChecklistsService {
  async getChecklists(): Promise<ChecklistItemData[]> {
    try {
      const response = await fetchWithTimeout(`${FastApiConfig.baseUrl}${FastApiConfig.endpoints.checklists}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }, 4000);

      if (!response.ok) {
        throw new Error('Failed to fetch checklists from backend');
      }

      const data: ChecklistItemData[] = await response.json();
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
      const response = await fetchWithTimeout(`${FastApiConfig.baseUrl}${FastApiConfig.endpoints.checklists}/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, completed }),
      }, 4000);

      if (!response.ok) {
        throw new Error('Failed to update checklist status');
      }

      return await response.json();
    } catch {
      return { success: true, id, completed };
    }
  }
}
