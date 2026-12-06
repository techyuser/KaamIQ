import { FastApiConfig, fetchWithTimeout } from '../config.ts';

export interface KnowledgeEntryData {
  id: string;
  category: string;
  title: string;
  titleHi: string;
  content: string;
  contentHi: string;
  standards: string;
}

export class KnowledgeService {
  async getKnowledge(): Promise<KnowledgeEntryData[]> {
    try {
      const response = await fetchWithTimeout(`${FastApiConfig.baseUrl}${FastApiConfig.endpoints.knowledge}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }, 4000);

      if (!response.ok) {
        throw new Error('Failed to fetch knowledge base from backend');
      }

      const data: KnowledgeEntryData[] = await response.json();
      return data.map((item) => ({
        id: item.id,
        category: item.category,
        title: item.title,
        titleHi: item.titleHi,
        content: item.content,
        contentHi: item.contentHi,
        standards: item.standards,
      }));
    } catch {
      // Offline fallback with bilingual entries
      return [
        {
          id: 'kb-1',
          category: 'Fall Protection',
          title: 'Working at Heights & Scaffolding Safety',
          titleHi: 'ऊंचाई पर काम करना और मचान सुरक्षा',
          content: 'Mandatory use of full-body harnesses for work above 2 meters. Scaffolding must be inspected daily by a certified supervisor and tagged with Green (Safe) or Red (Unsafe) tags.',
          contentHi: '2 मीटर से ऊपर के काम के लिए फुल-बॉडी हार्ネス का उपयोग अनिवार्य। मचान की दैनिक जांच प्रमाणित पर्यवेक्षक द्वारा की जानी चाहिए।',
          standards: 'IS 4912:1978 / OSHA 1926.501'
        },
        {
          id: 'kb-2',
          category: 'Electrical Safety',
          title: 'Lockout/Tagout (LOTO) & Live Wire Handling',
          titleHi: 'लॉकआउट/टैगआउट और लाइव वायर हैंडलिंग',
          content: 'Always isolate electrical panels before maintenance. Use insulated tools tested to 1000V. Never work on wet concrete with uninsulated equipment.',
          contentHi: 'रखरखाव से पहले हमेशा बिजली के पैनल को अलग करें। 1000V पर परीक्षण किए गए इंसुलेटेड उपकरणों का उपयोग करें।',
          standards: 'IS 5216 / OSHA 1926.416'
        },
        {
          id: 'kb-3',
          category: 'Personal Protective Equipment',
          title: 'Mandatory PPE for Construction Sites',
          titleHi: 'निर्माण स्थलों के लिए अनिवार्य पीपीई',
          content: 'Every worker must wear IS/CE certified safety helmets, high-visibility reflective vests, steel-toe safety boots, and impact-resistant eye protection.',
          contentHi: 'प्रत्येक कार्यकर्ता को आईएस/सीई प्रमाणित सुरक्षा हेलमेट, हाई-विजिबिलिटी वेस्ट, स्टील-टो बूट पहनने चाहिए।',
          standards: 'IS 2925 / IS 15298'
        },
        {
          id: 'kb-4',
          category: 'Excavation & Trenching',
          title: 'Trench Shoring & Soil Stability',
          titleHi: 'खाई की सुरक्षा और मिट्टी की स्थिरता',
          content: 'Excavations deeper than 1.5 meters require shoring, sloping, or trench boxing to prevent cave-ins. Keep excavated soil at least 1 meter away from edge.',
          contentHi: '1.5 मीटर से अधिक गहरी खुदाई के लिए किनारों को सहारा देना आवश्यक है। खोदी गई मिट्टी को किनारे से कम से कम 1 मीटर दूर रखें।',
          standards: 'IS 3764 / OSHA 1926.651'
        }
      ];
    }
  }
}
