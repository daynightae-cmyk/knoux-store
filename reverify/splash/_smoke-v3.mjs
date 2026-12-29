/**
 * Quick live smoke for the V3 intro host in dev (not evidence-grade yet).
 * Usage: node reverify/splash/_smoke-v3.mjs
 */
import { chromium } from '@playwright/test';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3342';
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  viewport: { width: 1672, height: 941 },
  reducedMotion: 'no-preference',
  storageState: { cookies: [], origins: [] },
});
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => logs.push({ type: m.type(), text: m.text().slice(0, 300) }));
page.on('pageerror', (e) => logs.push({ type: 'pageerror', text: String(e).slice(0, 400) }));
page.on('requestfailed', (r) => logs.push({ type: 'requestfailed', text: `${r.url()} ${r.failure()?.errorText}` }));

const t0 = Date.now();
await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
let ready = false;
try {
  await page.waitForFunction(() => window.__knouxIntro && typeof window.__knouxIntro.getState === 'function', undefined, { timeout: 25000 });
  ready = true;
} catch { ready = false; }
console.log('ready', ready, 'after ms', Date.now() - t0);

const snap = async (label) => {
  const s = await page.evaluate(() => {
    const intro = window.__knouxIntro;
    const state = intro ? intro.getState() : null;
    const host = document.querySelector('#knoux-intro');
    const kxHost = host?.querySelector('.kx-host');
    const sr = kxHost?.shadowRoot;
    const q = (sel) => sr?.querySelector(sel) ?? null;
    const vis = (el) => (el ? !el.hidden && getComputedStyle(el).display !== 'none' : null);
    const canv = [...(host?.querySelectorAll('canvas') ?? [])].map((c) => ({ cls: c.className || c.id || 'none', display: getComputedStyle(c).display, w: c.width, h: c.height }));
    return {
      state,
      containerParent: host?.parentElement?.tagName ?? null,
      hostChild: Boolean(kxHost),
      rootOpen: q('.kx-root')?.classList.contains('kx-open') ?? null,
      gateVisible: vis(q('.kx-gate')),
      skipVisible: vis(q('.kx-skip')),
      skipHidden: q('.kx-skip')?.hidden ?? null,
      pauseVisible: vis(q('.kx-pause')),
      enterText: q('.kx-enter')?.textContent ?? null,
      markSvg: Boolean(q('.kx-mark-svg')),
      markLabel: q('.kx-mark-svg')?.getAttribute('aria-label') ?? null,
      whisper: q('.kx-whisper')?.textContent ?? null,
      active: sr?.activeElement?.className ?? document.activeElement?.tagName ?? null,
      seen: (() => { try { return localStorage.getItem('knoux_seen'); } catch { return null; } })(),
      canv,
      rootZ: q('.kx-root') ? getComputedStyle(q('.kx-root')).zIndex : null,
    };
  });
  console.log(label, JSON.stringify(s));
  return s;
};

await page.waitForTimeout(600);
await snap('t+0.6s');
await page.waitForTimeout(1800);
await snap('t+2.4s');
console.log('--- logs ---');
for (const l of logs) console.log(l.type, l.text);
await browser.close();
