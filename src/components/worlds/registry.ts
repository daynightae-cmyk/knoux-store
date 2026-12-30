import type { SiteLanguage } from '@/lib/i18n/languages';

/**
 * The worlds register (KNOuX Worlds brief, 30 December 2026).
 *
 * Every public division is a world with a word of its own. The register is the
 * single list that the crossing gate reads so the word and the accent that
 * arrive with a route can never drift from the world the route actually is.
 *
 * Accents are CSS custom properties, never literal colours: the gate inherits
 * the palette rather than repeating it.
 */
export type WorldId =
  | 'foundry'
  | 'assembly'
  | 'journey'
  | 'prism'
  | 'mission'
  | 'city'
  | 'garden'
  | 'experiment'
  | 'observatory'
  | 'drafting'
  | 'engines'
  | 'hq'
  | 'signal';

export type WorldEntry = {
  id: WorldId;
  code: string;
  /** Route prefixes, most specific first. The longest match wins. */
  routes: readonly string[];
  word: Record<SiteLanguage, string>;
  /** A CSS custom property reference from the site palette. */
  accent: string;
};

export const WORLDS: readonly WorldEntry[] = [
  {
    id: 'foundry',
    code: '01',
    routes: ['/products'],
    accent: 'var(--gold)',
    word: { en: 'The Foundry', ar: 'المسبك', ur: 'فاؤنڈری' },
  },
  {
    id: 'assembly',
    code: '02',
    routes: ['/wordpress/patterns'],
    accent: 'var(--violet-soft)',
    word: { en: 'The Assembly Workshop', ar: 'ورشة التركيب', ur: 'اسمبلی ورکشاپ' },
  },
  {
    id: 'journey',
    code: '03',
    routes: ['/web'],
    accent: 'var(--violet-soft)',
    word: { en: "One Request's Journey", ar: 'رحلة طلب واحد', ur: 'ایک درخواست کا سفر' },
  },
  {
    id: 'prism',
    code: '05',
    routes: ['/creative'],
    accent: 'var(--gold)',
    word: { en: 'The Eight-Faced Prism', ar: 'المنشور ذو الوجوه الثمانية', ur: 'آٹھ رخا منشور' },
  },
  {
    id: 'mission',
    code: '06',
    routes: ['/solutions'],
    accent: 'var(--violet-soft)',
    word: { en: 'The Mission Room', ar: 'غرفة المهام', ur: 'مشن روم' },
  },
  {
    id: 'city',
    code: '02',
    routes: ['/wordpress'],
    accent: 'var(--gold)',
    word: { en: 'The Living City', ar: 'المدينة الحية', ur: 'زندہ شہر' },
  },
  {
    id: 'garden',
    code: '04',
    routes: ['/growth'],
    accent: 'var(--violet-soft)',
    word: { en: 'The Signal Garden', ar: 'حديقة الإشارات', ur: 'اشاروں کا باغ' },
  },
  {
    id: 'experiment',
    code: '07',
    routes: ['/labs'],
    accent: 'var(--gold)',
    word: { en: 'The Experiment Room', ar: 'غرفة التجارب', ur: 'تجرباتی کمرہ' },
  },
  {
    id: 'observatory',
    code: '08',
    routes: ['/about', '/work'],
    accent: 'var(--violet-soft)',
    word: { en: 'The Observatory', ar: 'المرصد', ur: 'رصدگاہ' },
  },
  {
    id: 'drafting',
    code: '00',
    routes: ['/contact'],
    accent: 'var(--gold)',
    word: { en: 'The Drafting Table', ar: 'طاولة الصياغة', ur: 'مسودہ میز' },
  },
  {
    id: 'engines',
    code: 'B',
    routes: ['/build'],
    accent: 'var(--violet-soft)',
    word: { en: 'The Engine Room', ar: 'غرفة المحركات', ur: 'انجن روم' },
  },
  {
    id: 'signal',
    code: 'S',
    routes: ['/signal'],
    accent: 'var(--gold)',
    word: { en: 'The Tower', ar: 'البرج', ur: 'برج' },
  },
  {
    id: 'hq',
    code: 'HQ',
    routes: ['/'],
    accent: 'var(--gold)',
    word: { en: 'The Headquarters', ar: 'المقر', ur: 'ہیڈکوارٹر' },
  },
];

/** The world a path belongs to, or null when the path is not a world route. */
export function worldForPath(pathname: string): WorldEntry | null {
  const path = pathname.split(/[?#]/)[0] || '/';
  let best: WorldEntry | null = null;
  let bestLength = -1;
  for (const entry of WORLDS) {
    for (const route of entry.routes) {
      const matches = route === '/' ? path === '/' : path === route || path.startsWith(`${route}/`);
      if (matches && route.length > bestLength) {
        best = entry;
        bestLength = route.length;
      }
    }
  }
  return best;
}
