import logosJson from '@iconify-json/logos/icons.json';
import simpleIconsJson from '@iconify-json/simple-icons/icons.json';

/**
 * Real platform and technology marks (v3 brief §4) — the official vendor
 * icons from the two offline Iconify collections already in the dependency
 * tree. Server-only: pages resolve the small icon bodies they need and hand
 * them down as props, so the collections never reach the client bundle.
 *
 * A name without an official mark returns nothing and the caller renders the
 * plain label — no mark is ever drawn by hand or replaced with an emoji.
 * `logos` is a light-background set: dark marks are rendered on a light chip
 * by the `.kx-brand` surface in globals.css.
 */

type IconBody = { body: string; width?: number; height?: number };

const collections = {
  logos: logosJson.icons as Record<string, IconBody>,
  simple: simpleIconsJson.icons as Record<string, IconBody>,
};

const BRAND_ICONS: Record<string, { collection: keyof typeof collections; icon: string }> = {
  // Growth
  'google-ads': { collection: 'logos', icon: 'google-ads' },
  'google-analytics': { collection: 'logos', icon: 'google-analytics' },
  'google-tag-manager': { collection: 'logos', icon: 'google-tag-manager' },
  'meta-icon': { collection: 'logos', icon: 'meta-icon' },
  facebook: { collection: 'logos', icon: 'facebook' },
  'instagram-icon': { collection: 'logos', icon: 'instagram-icon' },
  'whatsapp-icon': { collection: 'logos', icon: 'whatsapp-icon' },
  'tiktok-icon': { collection: 'logos', icon: 'tiktok-icon' },
  'youtube-icon': { collection: 'logos', icon: 'youtube-icon' },
  'linkedin-icon': { collection: 'logos', icon: 'linkedin-icon' },
  'google-search-console': { collection: 'logos', icon: 'google-search-console' },
  'google-icon': { collection: 'logos', icon: 'google-icon' },
  // Creative
  figma: { collection: 'logos', icon: 'figma' },
  'adobe-photoshop': { collection: 'logos', icon: 'adobe-photoshop' },
  'adobe-illustrator': { collection: 'logos', icon: 'adobe-illustrator' },
  'adobe-after-effects': { collection: 'logos', icon: 'adobe-after-effects' },
  // Web / Engineering
  react: { collection: 'logos', icon: 'react' },
  'nextjs-icon': { collection: 'logos', icon: 'nextjs-icon' },
  'typescript-icon': { collection: 'logos', icon: 'typescript-icon' },
  'nodejs-icon': { collection: 'logos', icon: 'nodejs-icon' },
  vitejs: { collection: 'logos', icon: 'vitejs' },
  postgresql: { collection: 'logos', icon: 'postgresql' },
  'docker-icon': { collection: 'logos', icon: 'docker-icon' },
  'vercel-icon': { collection: 'logos', icon: 'vercel-icon' },
  // Software stack
  electron: { collection: 'logos', icon: 'electron' },
  tauri: { collection: 'logos', icon: 'tauri' },
  rust: { collection: 'logos', icon: 'rust' },
  python: { collection: 'logos', icon: 'python' },
  streamlit: { collection: 'logos', icon: 'streamlit' },
  vitest: { collection: 'logos', icon: 'vitest' },
  playwright: { collection: 'logos', icon: 'playwright' },
  // Simple-icons fallbacks for names the logos set omits
  powershell: { collection: 'simple', icon: 'powershell' },
  nsis: { collection: 'simple', icon: 'nsis' },
};

export type BrandIcon = { name: string; body: string; width: number; height: number };

/** Resolve one official mark by its documented icon name; null when absent. */
export function brandIcon(name: string): BrandIcon | null {
  const mapped = BRAND_ICONS[name];
  if (!mapped) return null;
  const icon = collections[mapped.collection][mapped.icon];
  if (!icon) return null;
  return { name, body: icon.body, width: icon.width ?? 24, height: icon.height ?? 24 };
}

/** Resolve the marks for a list of names, skipping anything without a mark. */
export function brandIcons(names: readonly string[]): BrandIcon[] {
  const out: BrandIcon[] = [];
  const seen = new Set<string>();
  for (const name of names) {
    if (seen.has(name)) continue;
    const icon = brandIcon(name);
    if (!icon) continue;
    seen.add(name);
    out.push(icon);
  }
  return out;
}

/** Which real platforms each growth channel actually works in. */
export const CHANNEL_BRAND_ICONS: Record<string, readonly string[]> = {
  'google-ads': ['google-ads', 'google-analytics', 'google-tag-manager', 'google-icon'],
  'meta-ads': ['meta-icon', 'facebook', 'instagram-icon', 'whatsapp-icon'],
  social: ['instagram-icon', 'tiktok-icon', 'youtube-icon', 'linkedin-icon'],
  content: ['google-search-console', 'google-analytics'],
  seo: ['google-search-console', 'google-analytics', 'google-icon'],
};

/** The real tools each creative discipline works in (v3 §4). */
export const BRAND_ICONS_BY_DISCIPLINE: Record<string, readonly string[]> = {
  'creative-brand-identity': ['figma', 'adobe-illustrator'],
  'creative-ui-ux': ['figma'],
  'creative-editorial': ['figma'],
  'creative-campaign': ['adobe-photoshop', 'adobe-illustrator'],
  'creative-social-content': ['adobe-photoshop'],
  'creative-motion': ['adobe-after-effects'],
  'creative-product-visuals': ['adobe-photoshop', 'adobe-after-effects'],
  'creative-presentation': ['figma'],
};
