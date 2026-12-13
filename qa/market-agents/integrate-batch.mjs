import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';

const root = 'K:/Knoux Projects/KNOuX Store';
const app = `${root}/.worktrees/market-agents-integration`;
const manifestPath = `${app}/public/images/market-agents/manifest.json`;

const jobs = [
  { id: 'category-portfolios', src: `${root}/cat-portfolios.png`, dest: `${app}/public/images/market-agents/categories/portfolios.webp`, purpose: 'Category artwork for Portfolios', alt: 'Three floating translucent editorial panels lit by cold cyan and one gold edge' },
  { id: 'category-websites', src: `${root}/cat-websites.png`, dest: `${app}/public/images/market-agents/categories/websites.webp`, purpose: 'Category artwork for Websites and Landing Pages', alt: 'Layered translucent glass planes composing an abstract landing page' },
  { id: 'category-dashboards', src: `${root}/cat-dashboards.png`, dest: `${app}/public/images/market-agents/categories/dashboards.webp`, purpose: 'Category artwork for Dashboards and Admin Interfaces', alt: 'Stacked dark glass panels with empty glowing chart geometry' },
];

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
manifest.assets = manifest.assets.filter((asset) => !jobs.some((job) => job.id === asset.id));

for (const job of jobs) {
  if (!existsSync(job.src)) { console.log('MISSING SOURCE', job.src); continue; }
  mkdirSync(dirname(job.dest), { recursive: true });
  const info = await sharp(job.src).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 84, effort: 5 }).toFile(job.dest);
  const buffer = readFileSync(job.dest);
  manifest.assets.push({
    id: job.id,
    path: job.dest.slice((app + '/public').length),
    purpose: job.purpose,
    format: 'webp',
    usage: 'category',
    alt: job.alt,
    width: info.width,
    height: info.height,
    bytes: info.size,
    sha256: createHash('sha256').update(buffer).digest('hex'),
    source: job.src.slice(root.length + 1),
    provenance: 'generated · banana-image-2 · KNOUX Market + Agents art direction',
  });
  console.log(`${job.id} ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}KB`);
}

manifest.generatedAt = new Date().toISOString();
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

// Regenerate the typed view the app imports.
const typed = '// GENERATED from public/images/market-agents/manifest.json - do not edit by hand.\n' +
  "import type { AssetManifest } from './types';\n\n" +
  `export const assetManifest = ${JSON.stringify(manifest, null, 2)} as unknown as AssetManifest;\n`;
writeFileSync(`${app}/src/lib/market-agents/assets.generated.ts`, typed, 'utf8');
console.log('manifest assets', manifest.assets.length);