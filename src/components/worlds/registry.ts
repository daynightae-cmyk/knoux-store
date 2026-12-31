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
 *
 * The entries are data rows mapped to `WorldEntry` objects by one builder, so
 * the register stays a readable table and the object shape is declared exactly
 * once (the previous thirteen inline object literals counted as duplication).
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

const GOLD = 'var(--gold)';
const VIOLET = 'var(--violet-soft)';

/**
 * [id, code, routes, word (en/ar/ur), accent]
 *
 * A row per world in the order the gate crosses them. The longest route match
 * wins in `worldForPath`, so a child route registered after its parent (like
 * `/wordpress/patterns` after `/wordpress`) still resolves correctly.
 */
const ROWS: readonly (readonly [WorldId, string, readonly string[], readonly [string, string, string], string])[] = [
  ['foundry', '01', ['/products'], ['The Foundry', 'المسبك', 'فاؤنڈری'], GOLD],
  ['assembly', '02', ['/wordpress/patterns'], ['The Assembly Workshop', 'ورشة التركيب', 'اسمبلی ورکشاپ'], VIOLET],
  ['journey', '03', ['/web'], ["One Request's Journey", 'رحلة طلب واحد', 'ایک درخواست کا سفر'], VIOLET],
  ['prism', '05', ['/creative'], ['The Eight-Faced Prism', 'المنشور ذو الوجوه الثمانية', 'آٹھ رخا منشور'], GOLD],
  ['mission', '06', ['/solutions'], ['The Mission Room', 'غرفة المهام', 'مشن روم'], VIOLET],
  ['city', '02', ['/wordpress'], ['The Living City', 'المدينة الحية', 'زندہ شہر'], GOLD],
  ['garden', '04', ['/growth'], ['The Signal Garden', 'حديقة الإشارات', 'اشاروں کا باغ'], VIOLET],
  ['experiment', '07', ['/labs'], ['The Experiment Room', 'غرفة التجارب', 'تجرباتی کمرہ'], GOLD],
  ['observatory', '08', ['/about', '/work'], ['The Observatory', 'المرصد', 'رصدگاہ'], VIOLET],
  ['drafting', '00', ['/contact'], ['The Drafting Table', 'طاولة الصياغة', 'مسودہ میز'], GOLD],
  ['engines', 'B', ['/build'], ['The Engine Room', 'غرفة المحركات', 'انجن روم'], VIOLET],
  ['signal', 'S', ['/signal'], ['The Tower', 'البرج', 'برج'], GOLD],
  ['hq', 'HQ', ['/'], ['The Headquarters', 'المقر', 'ہیڈکوارٹر'], GOLD],
];

function toEntry([id, code, routes, [en, ar, ur], accent]: (typeof ROWS)[number]): WorldEntry {
  return { id, code, routes, accent, word: { en, ar, ur } };
}

export const WORLDS: readonly WorldEntry[] = ROWS.map(toEntry);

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
