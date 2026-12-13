// Runs vsp.mjs across all seven approved references and prints one table.
// Usage: node qa/visual-parity/vsp-batch.mjs [base] [outDir]

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] ?? 'http://localhost:3400';
const outDir = process.argv[3] ?? 'K:/Knoux Projects/KNOuX Store/refwork/vsp';
const refRoot = 'K:/Knoux Projects/KNOuX Store/refwork/market-agents-execution-20261212/references';

const targets = [
  { label: 'market-home', ref: 'market/01-market-home.png', route: '/build/market' },
  { label: 'storefront-catalog', ref: 'market/02-storefront-catalog.png', route: '/build/market/catalog' },
  { label: 'my-library', ref: 'market/03-my-library.png', route: '/build/market/library' },
  { label: 'creator-studio', ref: 'market/04-creator-studio.png', route: '/build/market/studio' },
  { label: 'remix-lab', ref: 'market/05-remix-lab.png', route: '/build/market/remix' },
  { label: 'agents-directory', ref: 'agents/06-agents-directory.png', route: '/build/agents' },
  { label: 'agents-studio', ref: 'agents/07-agents-studio-overview.png', route: '/build/agents/studio' },
];

fs.mkdirSync(outDir, { recursive: true });
const rows = [];
for (const t of targets) {
  const refPath = path.join(refRoot, t.ref);
  if (!fs.existsSync(refPath)) { rows.push({ ...t, error: 'reference missing' }); continue; }
  try {
    execFileSync(process.execPath,
      ['qa/visual-parity/vsp.mjs', '--ref', refPath, '--base', base, '--route', t.route, '--out', outDir, '--label', t.label],
      { stdio: 'pipe', timeout: 180000 });
    const r = JSON.parse(fs.readFileSync(path.join(outDir, `${t.label}-vsp.json`), 'utf8'));
    rows.push({ label: t.label, route: t.route, ...r.scores });
  } catch (err) {
    rows.push({ label: t.label, route: t.route, error: String(err.message).slice(0, 120) });
  }
}

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('SURFACE', 20) + pad('BANDS', 8) + pad('MASS', 8) + pad('COLS', 8) + pad('SPACE', 8) + 'VSP');
console.log('-'.repeat(62));
for (const r of rows) {
  if (r.error) { console.log(pad(r.label, 20) + 'ERROR ' + r.error); continue; }
  console.log(pad(r.label, 20) + pad(r.bandAlign, 8) + pad(r.massMatch, 8) + pad(r.columns, 8) + pad(r.space, 8) + r.vsp);
}
fs.writeFileSync(path.join(outDir, 'vsp-summary.json'), JSON.stringify(rows, null, 2));