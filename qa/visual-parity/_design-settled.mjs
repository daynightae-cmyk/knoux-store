/* Capture /build/engineering only after the real workspace state resolves
   (project name read from the adapter, not UNREAD) or a hard timeout.
   Usage: node _design-settled.mjs <outLabel> <size> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const label = process.argv[2] || 'settled';
const size = process.argv[3] || '1672x941';
const [w, h] = size.split('x').map(Number);
const base = process.env.KX_BASE || 'http://127.0.0.1:3342';
const out = fileURLToPath(new URL(`./${label}/`, import.meta.url));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: process.env.KX_CHANNEL || undefined }).catch(async () => {
  for (const ch of ['msedge', 'chrome']) {
    const b = await chromium.launch({ channel: ch }).catch(() => null);
    if (b) return b;
  }
  return chromium.launch();
});
const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
await context.addInitScript(() => {
  try { localStorage.setItem('knoux_seen', '1'); } catch { /* storage blocked */ }
});
const page = await context.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
page.on('pageerror', (e) => errors.push('CRASH: ' + e.message.slice(0, 200)));
const t0 = Date.now();
await page.goto(base + '/build/engineering', { waitUntil: 'load', timeout: 120000 });

/* Wait for REAL facts: project name resolves (not UNREAD) and the runtime
   status is measured — never accept a skeleton as the final composition. */
let facts = null;
try {
  await page.waitForFunction(() => {
    const strip = document.querySelector('[class*="factStrip"]');
    if (!strip) return false;
    const text = strip.innerText;
    const projectRead = /UNREAD/.test(text) === false;
    const statusKnown = /NO RUNTIME REPORTED/.test(text) === false;
    const masthead = document.querySelector('[class*="masthead"]')?.innerText ?? '';
    const gitRead = /GIT UNREAD/.test(masthead) === false;
    return projectRead && gitRead && statusKnown;
  }, null, { timeout: 120000, polling: 1000 });
  /* The canvas is the composition's subject: wait for the real same-origin
     document to report ready, not merely for the facts row. */
  await page.waitForFunction(() => !!document.querySelector('[data-preview-ready]'), null, { timeout: 120000, polling: 1000 }).catch(() => null);
  facts = await page.evaluate(() => ({
    factStrip: document.querySelector('[class*="factStrip"]')?.innerText ?? '',
    address: document.querySelector('[class*="address"]')?.innerText?.slice(0, 80) ?? '',
    previewReady: !!document.querySelector('[data-preview-ready]'),
  }));
} catch {
  facts = { timeout: true, factStrip: await page.evaluate(() => document.querySelector('[class*="factStrip"]')?.innerText ?? 'NO STRIP') };
}
await page.waitForTimeout(4000);
const metrics = await page.evaluate(() => {
  const split = document.querySelector('[class*="previewSplit"]');
  const body = document.querySelector('[class*="previewBody"]');
  const side = document.querySelector('[class*="previewSide"]');
  const rect = (el) => el ? (({ x, y, width, height }) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(width), h: Math.round(height) }))(el.getBoundingClientRect()) : null;
  const doc = document.documentElement;
  return {
    splitCols: split ? getComputedStyle(split).gridTemplateColumns : null,
    bodyRect: rect(body),
    sideRect: rect(side),
    hScroll: Math.max(0, doc.scrollWidth - doc.clientWidth),
    vScroll: Math.max(0, doc.scrollHeight - doc.clientHeight),
  };
});
await page.screenshot({ path: `${out}/engineering@${size}.png`, animations: 'disabled' });
console.log(JSON.stringify({ waitedMs: Date.now() - t0, facts, metrics, errors: errors.slice(0, 5) }, null, 1));
await browser.close();
