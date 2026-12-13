import sharp from 'sharp';
import { mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';

const root = 'K:/Knoux Projects/KNOuX Store';
const app = `${root}/.worktrees/market-agents-integration`;
const out = `${app}/public/images/market-agents`;

const jobs = [
  { src: `${root}/market-hero.png`, dest: `${out}/hero/market-hero.webp`, width: 2048, quality: 82 },
  { src: `${root}/agents-hero.png`, dest: `${out}/hero/agents-hero.webp`, width: 2048, quality: 82 },
  { src: `${root}/category-ui-kits.png`, dest: `${out}/categories/ui-kits.webp`, width: 800, quality: 84 },
];

for (const job of jobs) {
  if (!existsSync(job.src)) { console.log('MISSING', job.src); continue; }
  mkdirSync(dirname(job.dest), { recursive: true });
  const info = await sharp(job.src).resize({ width: job.width, withoutEnlargement: true }).webp({ quality: job.quality, effort: 5 }).toFile(job.dest);
  console.log(`${job.dest.split('/market-agents/')[1]} ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}KB`);
}