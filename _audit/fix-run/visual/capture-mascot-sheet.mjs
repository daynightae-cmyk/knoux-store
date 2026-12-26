/**
 * Captures the Living Sentinel in every pose from the live preview and builds
 * the mode sheet next to the owner's reference images.
 *
 * Poses are driven by setting data-pose / data-anger on the real rendered SVG —
 * the exact attributes the state machine writes — so the sheet shows the real
 * component and the real stylesheet, not a copy.
 */
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.KX_BASE ?? 'http://127.0.0.1:3337';
const OUT = join(process.cwd(), '_audit', 'fix-run', 'visual');
const POSES = [
  ['dormant', 0],
  ['idle', 0],
  ['writing', 0],
  ['waiting', 0],
  ['success', 0],
  ['error', 1],
  ['error', 2],
  ['error', 3],
  ['cancelled', 0],
  ['flying', 0],
];

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1670, height: 941 }, deviceScaleFactor: 1 });
await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForSelector('[data-kx-mascot] svg', { timeout: 120000 });
await page.waitForTimeout(800);

const shots = [];
for (const [pose, anger] of POSES) {
  await page.evaluate(
    ([p, a]) => {
      let host = document.getElementById('kx-shot-host');
      if (!host) {
        host = document.createElement('div');
        host.id = 'kx-shot-host';
        host.style.cssText =
          'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:600px;height:760px;z-index:2147483647;background:var(--knoux-1);display:grid;place-items:center';
        document.body.appendChild(host);
      }
      const src = document.querySelector('[data-kx-mascot] svg');
      if (!src) return;
      const clone = src.cloneNode(true);
      clone.setAttribute('data-pose', p);
      clone.setAttribute('data-anger', String(a));
      clone.setAttribute('width', '600');
      clone.setAttribute('height', '760');
      clone.style.width = '600px';
      clone.style.height = '760px';
      host.replaceChildren(clone);
    },
    [pose, anger],
  );
  await page.waitForTimeout(260);
  const label = anger > 0 ? `${pose}-anger${anger}` : pose;
  const file = join(OUT, `mascot-${label}.png`);
  await page.locator('#kx-shot-host').screenshot({ path: file });
  shots.push({ label, file });
}

await page.evaluate(() => document.getElementById('kx-shot-host')?.remove());
await browser.close();

const dataUrl = (file) => `data:image/png;base64,${readFileSync(file).toString('base64')}`;
const tiles = shots
  .map(
    (s) => `<figure class="tile"><img src="${dataUrl(s.file)}" alt="${s.label}"/><figcaption>${s.label}</figcaption></figure>`,
  )
  .join('');

const refs = [
  ['01-cyber-sentinel-neon-briefcase.png', 'ref 01 · dormant'],
  ['05-raging-neon-cyberpunk-briefcase.png', 'ref 05 · error'],
  ['06-neon-robot-briefcase-response.png', 'ref 06 · waiting'],
  ['08-cyberpunk-gold-violet-shield-sheath.png', 'ref 08 · writing'],
  ['02-cyberpunk-robot-mascot-briefcase.png', 'ref 02 · success'],
];
const refDir = join(process.cwd(), '_audit', 'mascot-ref');
const refTiles = refs
  .filter(([name]) => existsSync(join(refDir, name)))
  .map(
    ([name, caption]) =>
      `<figure class="tile ref"><img src="${dataUrl(join(refDir, name))}" alt="${caption}"/><figcaption>${caption}</figcaption></figure>`,
  )
  .join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  body{margin:0;background:var(--knoux-1);color:var(--text-1);font-family:Arial,sans-serif}
  :root{--knoux-1:rgb(8 6 17);--text-1:rgb(244 240 255);--knoux-9:rgb(229 166 59);--knoux-8:rgb(206 179 250)}
  h1{font-size:22px;padding:20px 24px 0;margin:0;color:var(--knoux-9)}
  .grid{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;padding:18px 24px 28px}
  .tile{margin:0;background:rgb(8 6 17);border:1px solid rgb(40 27 73);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;align-items:center}
  .tile img{width:100%;height:300px;object-fit:contain;display:block}
  .tile.ref img{height:300px;opacity:.92}
  figcaption{font-size:13px;color:var(--knoux-8);letter-spacing:.04em}
  .ref figcaption{color:var(--knoux-9)}
</style></head><body>
  <h1>KNOuX Living Sentinel — mode sheet (600×760 source viewBox)</h1>
  <div class="grid">${tiles}</div>
  <h1>Owner references (look-only, never shipped)</h1>
  <div class="grid">${refTiles}</div>
</body></html>`;

writeFileSync(join(OUT, 'mascot-sheet.html'), html, 'utf8');

const sheetBrowser = await chromium.launch();
const sheet = await sheetBrowser.newPage({ viewport: { width: 1670, height: 1200 }, deviceScaleFactor: 1 });
await sheet.setContent(html, { waitUntil: 'load' });
await sheet.waitForTimeout(600);
await sheet.screenshot({ path: join(OUT, 'mascot-sheet.png'), fullPage: true });
await sheetBrowser.close();

console.log(JSON.stringify({ captured: shots.map((s) => s.label), sheet: join(OUT, 'mascot-sheet.png') }, null, 2));
