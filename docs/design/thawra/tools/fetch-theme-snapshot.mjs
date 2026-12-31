// Fetches one real WordPress.org theme snapshot (metadata only) for the Themes street prototype.
// Query shape mirrors src/lib/wordpress/wordpress-org.ts (themeUrl):
// query_themes, page 1, per_page 12, the same field list, plus browse=popular so the
// street holds a real spread of last_updated dates (the dim-shop rule needs real age).
// Output: data/themes.json. Publisher screenshots are NOT downloaded by this script:
// every record keeps its official screenshotUrl, and localScreenshot points at the
// already-committed file under assets/shops/ when the slug is present there.
//
// Run: node docs/design/thawra/tools/fetch-theme-snapshot.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pageDir = path.resolve(here, '..', '01_themes_street');
const dataFile = path.join(pageDir, 'data', 'themes.json');
const shopsDir = path.join(pageDir, 'assets', 'shops');
fs.mkdirSync(shopsDir, { recursive: true });

const ENDPOINT = 'https://api.wordpress.org/themes/info/1.2/';
const FIELDS = [
  'description', 'requires', 'screenshot_url', 'preview_url', 'rating',
  'downloaded', 'last_updated', 'homepage', 'tags', 'requires_php', 'version', 'author',
];
const PER_PAGE = 12;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

const url = new URL(ENDPOINT);
url.searchParams.set('action', 'query_themes');
url.searchParams.set('request[page]', '1');
url.searchParams.set('request[per_page]', String(PER_PAGE));
url.searchParams.set('request[browse]', 'popular');
for (const field of FIELDS) url.searchParams.set(`request[fields][${field}]`, '1');

const fetchedAt = new Date().toISOString();
const response = await fetch(url, { headers: { accept: 'application/json' } });
if (!response.ok) throw new Error(`WordPress.org themes API HTTP ${response.status}`);
const payload = await response.json();
if (!payload || !Array.isArray(payload.themes) || payload.themes.length === 0) {
  throw new Error('WordPress.org themes API returned no themes');
}

// Single-pass entity decode: never re-scan substituted output, so "&amp;lt;" stays literal.
const NAMED_ENTITIES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', '#039': "'" };
const decodeHtml = (value) => String(value ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body) => {
  const lower = body.toLowerCase();
  if (lower.startsWith('#x')) return String.fromCodePoint(parseInt(lower.slice(2), 16) || 63);
  if (lower.startsWith('#')) return String.fromCodePoint(Number(lower.slice(1)) || 63);
  return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, lower) ? NAMED_ENTITIES[lower] : match;
});

const toExcerpt = (value) => decodeHtml(value).replace(/\s+/g, ' ').trim().slice(0, 180);

function existingScreenshot(slug) {
  for (const ext of ['jpg', 'png', 'webp', 'gif']) {
    const candidate = path.join(shopsDir, `${slug}.${ext}`);
    if (fs.existsSync(candidate)) {
      return { file: `assets/shops/${slug}.${ext}`, bytes: fs.statSync(candidate).size };
    }
  }
  return null;
}

const items = [];
for (const record of payload.themes) {
  const slug = String(record.slug || '').trim();
  const name = decodeHtml(record.name || '').trim();
  if (!SLUG_RE.test(slug) || !name) continue;

  const rawShot = String(record.screenshot_url || '').trim();
  const shotUrl = rawShot.startsWith('//') ? `https:${rawShot}` : rawShot;
  const shot = existingScreenshot(slug);

  const authorName = record.author && typeof record.author === 'object'
    ? String(record.author.display_name || record.author.author || '')
    : String(record.author || '');

  items.push({
    rank: items.length + 1,
    name,
    slug,
    author: authorName,
    version: String(record.version || ''),
    requiresWp: String(record.requires || ''),
    requiresPhp: String(record.requires_php || ''),
    lastUpdated: String(record.last_updated || ''),
    downloaded: Number(record.downloaded || 0),
    rating: Number(record.rating || 0),
    ratingCount: Number(record.num_ratings || 0),
    short: toExcerpt(record.description || ''),
    screenshotUrl: shotUrl || null,
    localScreenshot: shot ? shot.file : null,
    screenshotBytes: shot ? shot.bytes : 0,
    previewUrl: String(record.preview_url || ''),
    sourceUrl: `https://wordpress.org/themes/${encodeURIComponent(slug)}/`,
  });
}

const snapshot = {
  kind: 'themes',
  source: 'wordpress.org',
  endpoint: url.toString(),
  fetchedAt,
  perPage: PER_PAGE,
  total: Number(payload.info?.results ?? 0),
  pages: Number(payload.info?.pages ?? 0),
  page: Number(payload.info?.page ?? 1),
  query: 'query_themes · browse=popular · 12 fields (same field list as product themeUrl)',
  firstParty: 0,
  items,
};
fs.mkdirSync(path.dirname(dataFile), { recursive: true });
fs.writeFileSync(dataFile, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');

console.log(`fetchedAt=${fetchedAt} total=${snapshot.total} pages=${snapshot.pages} items=${items.length}`);
for (const item of items) {
  console.log([
    item.rank, item.slug, `"${item.name}"`, `v${item.version}`, `wp>=${item.requiresWp}`,
    `updated=${item.lastUpdated}`, `dl=${item.downloaded}`, `shot=${item.localScreenshot || 'MISSING'}`,
  ].join(' | '));
}
