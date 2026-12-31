/* Design evidence capture for /build/engineering (reference: owner pasted-image-1.png).
   Returning-visitor state (knoux_seen preset) so the intro film never masks the layout.
   Usage: node _design-shots.mjs <outLabel> [sizes] [route] */
import { chromium } from 'playwright';

const label = process.argv[2] || 'design';
const sizes = (process.argv[3] || '1920x1080,1366x768,390x844').split(',');
const route = process.argv[4] || '/build/engineering';
const base = process.env.KX_BASE || 'http://127.0.0.1:3342';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const out = fileURLToPath(new URL(`./${label}/`, import.meta.url));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: process.env.KX_CHANNEL || undefined }).catch(async () => {
  for (const ch of ['msedge', 'chrome']) {
    const b = await chromium.launch({ channel: ch }).catch(() => null);
    if (b) return b;
  }
  return chromium.launch();
});

for (const size of sizes) {
  const [w, h] = size.split('x').map(Number);
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await context.addInitScript(() => {
    try { localStorage.setItem('knoux_seen', '1'); } catch { /* storage blocked */ }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push('CRASH: ' + e.message.slice(0, 200)));
  await page.goto(base + route, { waitUntil: 'load', timeout: 120000 });
  /* Wait for the workspace facts + preview document to settle (the preview
     iframe boots the app itself, which is slow in dev), else we capture a
     transient skeleton instead of the real composition. */
  let settled = true;
  try {
    await page.waitForFunction(() => {
      const host = document.querySelector('.kx-host, #knoux-intro');
      if (host) {
        const [x, y] = [innerWidth / 2, innerHeight / 2];
        if (document.elementFromPoint(x, y)?.closest('.kx-host')) return false;
      }
      return !!document.querySelector('[data-preview-ready]') || !!document.querySelector('[class*="noRuntime"]');
    }, null, { timeout: 60000, polling: 500 });
  } catch { settled = false; }
  await page.waitForTimeout(2500);
  const metrics = await page.evaluate((settledFlag) => {
    const host = document.querySelector('.kx-host, #knoux-intro');
    const doc = document.documentElement;
    let introCovering = false;
    if (host) {
      const [x, y] = [innerWidth / 2, innerHeight / 2];
      introCovering = !!document.elementFromPoint(x, y)?.closest('.kx-host');
    }
    return {
      title: document.title,
      settled: settledFlag,
      introPresent: !!host,
      introCovering,
      hScroll: Math.max(0, doc.scrollWidth - doc.clientWidth),
      vScroll: Math.max(0, doc.scrollHeight - doc.clientHeight),
      hasPreviewSplit: !!document.querySelector('[class*="previewSplit"]'),
      hasFactStrip: !!document.querySelector('[class*="factStrip"]'),
      hasSideColumn: !!document.querySelector('[class*="previewSide"]'),
    };
  }, settled);
  await page.screenshot({ path: `${out}/${route.replace(/\W+/g, '_')}@${size}.png`, animations: 'disabled' });
  console.log(size, JSON.stringify(metrics), 'errors:', errors.slice(0, 5).join(' | ') || 'none');
  await context.close();
}
await browser.close();
console.log('saved to', out);