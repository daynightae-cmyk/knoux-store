// Runs parity-score.mjs across all seven approved Market + Agents references and
// prints one summary table. Used to prove the 90/100 visual-fidelity gate before
// any visual section is merged.
//
// Usage: node qa/visual-parity/parity-batch.mjs [base] [outDir]

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] ?? 'http://localhost:3400';
const outDir = process.argv[3] ?? 'K:/Knoux Projects/KNOuX Store/refwork/parity';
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
  if (!fs.existsSync(refPath)) {
    rows.push({ ...t, error: 'reference missing' });
    continue;
  }
  try {
    execFileSync(
      process.execPath,
      ['qa/visual-parity/parity-score.mjs', '--ref', refPath, '--base', base, '--route', t.route, '--out', outDir, '--label', t.label],
      { stdio: 'pipe', timeout: 180000 },
    );
    const report = JSON.parse(fs.readFileSync(path.join(outDir, `${t.label}-parity.json`), 'utf8'));
    rows.push({ label: t.label, route: t.route, ...report.scores, gate90: report.gate90 });
  } catch (err) {
    rows.push({ label: t.label, route: t.route, error: String(err.message).slice(0, 120) });
  }
}

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('SURFACE', 20) + pad('SSIM', 7) + pad('OCC', 7) + pad('PROJ', 7) + pad('PAL', 7) + pad('EDGE', 7) + pad('SCORE', 8) + 'GATE90');
console.log('-'.repeat(78));
let pass = 0;
for (const r of rows) {
  if (r.error) {
    console.log(pad(r.label, 20) + 'ERROR: ' + r.error);
    continue;
  }
  if (r.gate90) pass++;
  console.log(
    pad(r.label, 20) +
      pad(r.ssim, 7) +
      pad(r.occupancyIoU, 7) +
      pad(r.projection, 7) +
      pad(r.palette, 7) +
      pad(r.edgeOrientation, 7) +
      pad(r.composite, 8) +
      (r.gate90 ? 'PASS' : 'fail'),
  );
}
console.log('-'.repeat(78));
console.log(`PASS ${pass}/${rows.length} at >=90`);
fs.writeFileSync(path.join(outDir, 'parity-summary.json'), JSON.stringify(rows, null, 2));
