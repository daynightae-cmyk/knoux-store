/**
 * Recomputes bytes/width/height/SHA-256 for every manifest entry that is missing
 * a hash, reading the real webp from disk. Refuses to invent data: if the file
 * does not exist the entry is reported and left untouched.
 */
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const app = 'K:/Knoux Projects/KNOuX Store/.worktrees/market-agents-integration';
const publicRoot = join(app, 'public/images/market-agents');
const manifestPath = join(publicRoot, 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

let repaired = 0;
const missing = [];

for (const asset of manifest.assets) {
  if (asset.sha256) continue;
  const file = join(app, 'public', asset.path.replace(/^\//, ''));
  if (!existsSync(file)) {
    missing.push(asset.id);
    continue;
  }
  const buffer = readFileSync(file);
  const meta = await sharp(buffer).metadata();
  asset.bytes = buffer.length;
  asset.width = meta.width;
  asset.height = meta.height;
  asset.sha256 = createHash('sha256').update(buffer).digest('hex');
  asset.repairNote = 'hash and dimensions recomputed from the stored webp';
  repaired += 1;
  console.log('REPAIRED', asset.id, `${meta.width}x${meta.height}`, asset.sha256.slice(0, 12));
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
console.log(`repaired=${repaired} missingFiles=${missing.length}${missing.length ? ' -> ' + missing.join(',') : ''}`);

const withoutHash = manifest.assets.filter((a) => !a.sha256).map((a) => a.id);
console.log(`entriesWithoutHash=${withoutHash.length}${withoutHash.length ? ' -> ' + withoutHash.join(',') : ''}`);