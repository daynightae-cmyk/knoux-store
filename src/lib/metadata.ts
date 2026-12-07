import type { Metadata } from 'next';

const origin = 'https://knoux.store';
const TRAILING_BRAND_PATTERN = /\s*[—–\-|]\s*knoux\s*$/i;

/**
 * Normalize a page title by removing any pre-existing trailing KNOuX brand
 * suffix so the root layout's `'%s — KNOuX'` template appends the brand once.
 */
export function normalizePageTitle(rawTitle: string): string {
  let normalized = rawTitle.trim();
  while (TRAILING_BRAND_PATTERN.test(normalized)) {
    normalized = normalized.replace(TRAILING_BRAND_PATTERN, '').trim();
  }
  return normalized;
}

/**
 * Format a title with the KNOuX brand suffix applied at most once (for social
 * cards and explicit metadata assertions where the layout template does not run).
 */
export function formatBrandedTitle(rawTitle: string): string {
  const base = normalizePageTitle(rawTitle);
  if (!base || /^knoux$/i.test(base)) return 'KNOuX';
  return `${base} — KNOuX`;
}

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const base = normalizePageTitle(title);
  const isBareBrand = !base || /^knoux$/i.test(base);
  const brandedTitle = isBareBrand ? 'KNOuX' : `${base} — KNOuX`;

  return {
    /*
     * The root page shares its route segment with the layout that declares the
     * template, and Next applies a template only to child segments — so `/`
     * would render the bare name with no brand at all. It carries the branded
     * title itself; every deeper route leaves the suffix to the template so the
     * brand is named exactly once either way.
     */
    title: isBareBrand ? { absolute: 'KNOuX' } : path === '/' ? { absolute: brandedTitle } : base,
    description,
    alternates: { canonical: `${origin}${path}` },
    openGraph: {
      title: brandedTitle,
      description,
      url: `${origin}${path}`,
      siteName: 'KNOuX',
      type: 'website',
      images: [{ url: `${origin}/og.jpg`, width: 600, height: 600, alt: 'KNOuX particle mark' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: brandedTitle,
      description,
      images: [`${origin}/og.jpg`],
    },
  };
}
