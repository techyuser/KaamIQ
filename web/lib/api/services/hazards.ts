import { FastApiConfig, fetchWithTimeout } from '../config.ts';

export interface HazardEntryData {
  id: string;
  category: string;
  severity: string;
  desc: string;
  standard: string;
}

export class HazardsService {
  async getHazards(): Promise<HazardEntryData[]> {
    try {
      const response = await fetchWithTimeout(`${FastApiConfig.baseUrl}${FastApiConfig.endpoints.hazards}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }, 4000);

      if (!response.ok) {
        throw new Error('Failed to fetch hazards from backend');
      }

      const data: HazardEntryData[] = await response.json();
      return data.map((item) => ({
        id: item.id,
        category: item.category,
        severity: item.severity,
        desc: item.desc,
        standard: item.standard,
      }));
    } catch {
      return [
        { id: 'h1', category: 'Fall from Height', severity: 'Critical', desc: 'Working on unguardrailed scaffolding or platforms above 2 meters.', standard: 'IS 4912 / OSHA 1926.501' },
        { id: 'h2', category: 'Electrical Shock', severity: 'Critical', desc: 'Exposed live wires or damaged portable tool cables.', standard: 'IS 5216 / OSHA 1926.416' },
        { id: 'h3', category: 'Excavation Cave-in', severity: 'Critical', desc: 'Unshored trenches deeper than 1.5 meters.', standard: 'IS 3764 / OSHA 1926.651' },
        { id: 'h4', category: 'Falling Objects', severity: 'Medium', desc: 'Unsecured bricks, tools, or materials on elevated platforms.', standard: 'IS 12254 / OSHA 1926.502' },
      ];
    }
  }
}
