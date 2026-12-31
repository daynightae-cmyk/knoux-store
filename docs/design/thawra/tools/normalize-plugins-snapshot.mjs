// Normalises the saved WordPress.org plugin-directory snapshot (fetched
// 2026-12-31T12:06:20.184Z, 12 plugins, page 1 of 6,761, total 81,124) into the
// snapshot the Plugins patch-bay prototype reads. The raw response is kept next
// to the normalised file as evidence; publisher icons were downloaded in the
// original fetch run and live in assets/plugins/.
//
// Run: node docs/design/thawra/tools/normalize-plugins-snapshot.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pageDir = path.resolve(here, '..', '02_plugins_patchbay');
const rawFile = path.join(pageDir, 'data', 'plugins.raw.json');
const outFile = path.join(pageDir, 'data', 'plugins.json');
const iconsDir = path.join(pageDir, 'assets', 'plugins');

const raw = JSON.parse(fs.readFileSync(rawFile, 'utf8'));
if (!Array.isArray(raw.plugins) || raw.plugins.length === 0) throw new Error('raw snapshot has no plugins');

const iconFiles = new Map();
for (const file of fs.readdirSync(iconsDir)) {
  const ext = path.extname(file);
  iconFiles.set(file.slice(0, file.length - ext.length), file);
}

// Single-pass entity decode: never re-scan substituted output, so "&amp;lt;" stays literal.
const NAMED_ENTITIES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', '#039': "'" };
const decodeHtml = (value) => String(value ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body) => {
  const lower = body.toLowerCase();
  if (lower.startsWith('#x')) return String.fromCodePoint(parseInt(lower.slice(2), 16) || 63);
  if (lower.startsWith('#')) return String.fromCodePoint(Number(lower.slice(1)) || 63);
  return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, lower) ? NAMED_ENTITIES[lower] : match;
});

// Loop until no tag-like sequence remains, so "<scr<script>ipt>" cannot survive a single pass.
function stripTags(value) {
  let out = String(value ?? '');
  let previous;
  do { previous = out; out = out.replace(/<[^>]*>/g, ''); } while (out !== previous);
  return out.replace(/[<>]/g, '');
}

const items = raw.plugins.slice(0, 12).map((record, index) => {
  const slug = String(record.slug || '').trim();
  const icon = iconFiles.get(slug) || null;
  return {
    rank: Number(record.rank ?? index + 1),
    name: decodeHtml(record.name).replace(/\s+/g, ' ').trim(),
    slug,
    version: String(record.version || ''),
    author: stripTags(decodeHtml(String(record.author || ''))).trim(),
    short: decodeHtml(record.description || '').replace(/\s+/g, ' ').trim(),
    activeInstalls: Number(record.activeInstalls || 0),
    downloaded: Number(record.downloaded || 0),
    rating: Number(record.rating || 0),
    ratingCount: Number(record.ratingCount || 0),
    requires: String(record.requires || ''),
    tested: String(record.tested || ''),
    lastUpdated: String(record.lastUpdated || ''),
    icon: icon ? `assets/plugins/${icon}` : null,
    sourceUrl: String(record.sourceUrl || `https://wordpress.org/plugins/${slug}/`),
  };
});

const missing = items.filter((item) => !item.icon).map((item) => item.slug);
if (missing.length) throw new Error(`missing local publisher icons for: ${missing.join(', ')}`);

const snapshot = {
  kind: 'plugins',
  source: 'wordpress.org',
  endpoint: raw.endpoint || 'https://api.wordpress.org/plugins/info/1.2/',
  fetchedAt: raw.fetchedAt,
  perPage: items.length,
  total: Number(raw.total ?? 0),
  pages: Number(raw.pages ?? 0),
  page: 1,
  query: 'query_plugins · page 1 · 12 plugins · same field list as product pluginUrl',
  firstParty: 0,
  items,
};
fs.writeFileSync(outFile, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');

console.log(`fetchedAt=${snapshot.fetchedAt} total=${snapshot.total} pages=${snapshot.pages} items=${items.length}`);
for (const item of items) {
  console.log([
    item.rank, item.slug, `"${item.name}"`, `v${item.version}`, `installs=${item.activeInstalls}`,
    `tested=${item.tested}`, `requires=${item.requires}`, `rating=${item.rating}`, `icon=${item.icon}`,
  ].join(' | '));
}
