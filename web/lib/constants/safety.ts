/** Supported construction professions for role-tailored safety guidance. */
export const PROFESSIONS = [
  { id: 'worker', label: 'General Worker' },
  { id: 'supervisor', label: 'Site Supervisor' },
  { id: 'safety_officer', label: 'Safety Officer' },
  { id: 'electrician', label: 'Electrician' },
  { id: 'scaffolder', label: 'Scaffolder / Height Worker' },
  { id: 'rigger', label: 'Rigger / Crane Operator' },
  { id: 'welder', label: 'Welder / Fabricator' },
  { id: 'mason', label: 'Mason / Concrete Worker' },
] as const;

export type ProfessionId = (typeof PROFESSIONS)[number]['id'];

/** Supported text & Web Speech API voice dictation languages. */
export const DICTATION_LANGUAGES = [
  { id: 'hinglish', code: 'hi-IN', label: 'Hinglish (Hindi + English)' },
  { id: 'hi-IN', code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  { id: 'en-IN', code: 'en-IN', label: 'English (India)' },
  { id: 'mr-IN', code: 'mr-IN', label: 'मराठी (Marathi)' },
  { id: 'gu-IN', code: 'gu-IN', label: 'ગુજરાતી (Gujarati)' },
  { id: 'ta-IN', code: 'ta-IN', label: 'தமிழ் (Tamil)' },
  { id: 'te-IN', code: 'te-IN', label: 'తెలుగు (Telugu)' },
  { id: 'bn-IN', code: 'bn-IN', label: 'বাংলা (Bengali)' },
  { id: 'kn-IN', code: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)' },
] as const;

export type DictationLangId = (typeof DICTATION_LANGUAGES)[number]['id'];

export type DashboardTab =
  | 'assistant'
  | 'assessment'
  | 'hazards'
  | 'checklists'
  | 'knowledge'
  | 'supervisor'
  | 'settings';
