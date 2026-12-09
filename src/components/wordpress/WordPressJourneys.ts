/** Lightweight journey metadata shared by the arrival shell and lazy Studio. */
export const JOURNEYS = [
  { id: 'arrival', code: '01', label: 'Arrival', ar: 'بوابة الوصول' },
  { id: 'domain', code: '02', label: 'Domain Intelligence', ar: 'ذكاء النطاقات' },
  { id: 'theme', code: '03', label: 'Theme Explorer', ar: 'مستكشف القوالب' },
  { id: 'identity', code: '04', label: 'Site Identity', ar: 'هوية الموقع' },
  { id: 'plugins', code: '05', label: 'Plugin Intelligence', ar: 'ذكاء الإضافات' },
  { id: 'canvas', code: '06', label: 'Live Responsive Canvas', ar: 'لوحة الاستجابة الحية' },
  { id: 'composer', code: '07', label: 'Visual Composer', ar: 'المحرر المرئي' },
  { id: 'hosting', code: '08', label: 'Hosting & Infrastructure', ar: 'الاستضافة والبنية التحتية' },
  { id: 'build', code: '09', label: 'Build & Deployment', ar: 'البناء والنشر' },
  { id: 'operations', code: '10', label: 'Operations Command Center', ar: 'مركز عمليات القيادة' },
] as const;

export type StudioJourney = (typeof JOURNEYS)[number]['id'];
export const STUDIO_JOURNEY_COUNT = JOURNEYS.length;
