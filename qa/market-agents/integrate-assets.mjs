/**
 * Integrates already-generated PNG masters into the application: resize to WebP,
 * record real dimensions/bytes/SHA-256, and merge the entries into both the JSON
 * manifest (public) and its typed view (src). Refuses to write an entry whose
 * source file is missing.
 *
 * Usage: node qa/market-agents/integrate-assets.mjs <batch.json>
 * batch.json: [{ "id", "slug", "group", "purpose", "alt", "usage", "source" }]
 */
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'K:/Knoux Projects/KNOuX Store';
const app = join(root, '.worktrees/market-agents-integration');
const publicRoot = join(app, 'public/images/market-agents');
const manifestPath = join(publicRoot, 'manifest.json');

const batchPath = process.argv[2];
if (!batchPath) throw new Error('batch file required');
const batch = JSON.parse(readFileSync(batchPath, 'utf8'));

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
let added = 0;
let skipped = 0;

for (const item of batch) {
  if (!existsSync(item.source)) { console.log('MISSING', item.source); skipped += 1; continue; }
  const dest = join(publicRoot, item.group, `${item.slug}.webp`);
  mkdirSync(dirname(dest), { recursive: true });
  const info = await sharp(item.source).resize({ width: item.width ?? 800, withoutEnlargement: true }).webp({ quality: 84, effort: 5 }).toFile(dest);
  const buffer = readFileSync(dest);
  manifest.assets = manifest.assets.filter((asset) => asset.id !== item.id);
  manifest.assets.push({
    id: item.id,
    path: dest.slice(join(app, 'public').length).replaceAll('\\', '/'),
    purpose: item.purpose,
    format: 'webp',
    usage: item.usage,
    alt: item.alt,
    width: info.width,
    height: info.height,
    bytes: info.size,
    sha256: createHash('sha256').update(buffer).digest('hex'),
    source: item.source.slice(root.length + 1),
    provenance: 'generated · banana-image-2 · KNOUX Market + Agents art direction',
  });
  added += 1;
  console.log(`${item.id} ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}KB`);
}

manifest.generatedAt = new Date().toISOString();
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
writeFileSync(
  join(app, 'src/lib/market-agents/assets.generated.ts'),
  '// GENERATED from public/images/market-agents/manifest.json - do not edit by hand.\n' +
    "import type { AssetManifest } from './types';\n\n" +
    `export const assetManifest = ${JSON.stringify(manifest, null, 2)} as unknown as AssetManifest;\n`,
  'utf8',
);
console.log(`added=${added} skipped=${skipped} total=${manifest.assets.length}`);