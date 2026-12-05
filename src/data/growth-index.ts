/**
 * KNOuX Growth channel index.
 *
 * The five channels KNOuX works in, in the order the institution publishes
 * them, with only the facts a link needs: an identity, a code, a route and a
 * name.
 *
 * It is a module of its own because of who reads it. The full channel record
 * -- the statement, the prerequisites, the outputs, the module list -- is the
 * published description of the practice: tens of kilobytes of prose. The
 * footer appears on every route and needs five names, so it reads the index
 * and the browser never downloads the catalogue to draw a list of links.
 *
 * `data/growth` builds its detailed records from this index, so the link and
 * the page can never disagree about which channels exist or what they are
 * called. There is exactly one source of truth for that, here.
 */

export type GrowthChannelSlug = 'google-ads' | 'meta-ads' | 'social' | 'content' | 'seo';

export type GrowthChannelIndexEntry = {
  id: string;
  code: string;
  slug: GrowthChannelSlug;
  name: string;
  shortName: string;
  index: string;
};

/** Channels KNOuX works in. Anything not listed here is not offered. */
export const growthChannelIndex: readonly GrowthChannelIndexEntry[] = [
  { id: 'growth-google-ads', code: 'GR-01', slug: 'google-ads', name: 'Google Advertising', shortName: 'Google Ads', index: '01' },
  { id: 'growth-meta-ads', code: 'GR-02', slug: 'meta-ads', name: 'Meta Advertising', shortName: 'Meta Ads', index: '02' },
  { id: 'growth-social', code: 'GR-03', slug: 'social', name: 'Social Media', shortName: 'Social', index: '03' },
  { id: 'growth-content', code: 'GR-04', slug: 'content', name: 'Content Systems', shortName: 'Content', index: '04' },
  { id: 'growth-technical-seo', code: 'GR-05', slug: 'seo', name: 'SEO & Discoverability', shortName: 'SEO', index: '05' },
];
