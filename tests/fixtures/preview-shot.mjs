import { chromium } from '@playwright/test';
// Usage: node tests/fixtures/preview-shot.mjs <url> <out.png> [width] [height] [waitMs] [selector] [flags]
// Flags: --text (body text), --full (full page), --tour (keep the first-run tour),
//        --lang=ar|ur|en (site language / RTL), --click=<selector> (click once before capture).
// Retries (reload) up to 3 times if the marker selector is still missing (transient ERR_NETWORK_CHANGED on this host).
let [, , url, out, w = '1672', h = '941', waitMs = '9000', ...rest] = process.argv;
const flags = new Set(rest.filter((a) => a.startsWith('--')));
const options = rest.filter((a) => a.startsWith('--') && a.includes('='));
let selector = rest.find((a) => !a.startsWith('--'));
const wantText = flags.has('--text');
const fullPage = flags.has('--full');
const keepTour = flags.has('--tour');
const lang = options.find((a) => a.startsWith('--lang='))?.split('=')[1] ?? '';
const click = options.find((a) => a.startsWith('--click='))?.slice('--click='.length) ?? '';
if (!selector) selector = '#build-workspace';

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('[pageerror]', String(e).slice(0, 200)));
// The first-run tour is a real product behaviour; capture helpers mark it seen
// unless the run is explicitly about onboarding evidence.
await page.addInitScript(({ seen, language }) => {
  try {
    if (seen) localStorage.setItem('knoux.build.preview.guide.v1', 'seen');
    if (language) localStorage.setItem('knoux.sentinel.language', language);
  } catch { /* private mode */ }
}, { seen: !keepTour, language: lang });
const marker = selector.startsWith('#') || selector.startsWith('.') ? selector : null;

let ok = false;
for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(Number(waitMs));
  if (marker) {
    try { await page.waitForSelector(marker, { timeout: 6000 }); ok = true; } catch { console.error(`[retry] marker ${marker} missing on attempt ${attempt}`); }
  } else {
    ok = true;
  }
}
if (keepTour) {
  try { await page.click('button[data-invite="true"]', { timeout: 5000 }); await page.waitForTimeout(600); } catch (error) { console.error('[tour]', String(error).slice(0, 160)); }
}
if (click) {
  try { await page.click(click, { timeout: 5000 }); await page.waitForTimeout(600); } catch (error) { console.error('[click]', String(error).slice(0, 160)); }
}
await page.screenshot({ path: out, fullPage });
const dims = await page.evaluate(() => ({ iw: innerWidth, ih: innerHeight, dir: document.documentElement.dir, ready: document.readyState, title: document.title }));
console.log(JSON.stringify({ out, markerOk: ok, ...dims }));
if (wantText) {
  const text = await page.evaluate(() => document.body.innerText.replace(/\n{3,}/g, '\n').slice(0, 1500));
  console.log('---BODY---\n' + text);
}
await browser.close();
process.exit(ok ? 0 : 2);
