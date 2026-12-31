/* R4 sweep — capture every /build route at 1672x941 with automatic geometry
   diagnostics (horizontal overflow, clipped text, sub-11px type, panel gaps).
   Usage: node _r4-sweep.mjs <outLabel> [size] [routeFilter] */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const label = process.argv[2] || 'r4-sweep';
const size = process.argv[3] || '1672x941';
const filter = process.argv[4] || '';
const [w, h] = size.split('x').map(Number);
const base = process.env.KX_BASE || 'http://127.0.0.1:3342';
const out = fileURLToPath(new URL(`./${label}/`, import.meta.url));
mkdirSync(out, { recursive: true });

const ROUTES = [
  '/build', '/build/agents', '/build/agents/studio', '/build/agents/workflows',
  '/build/ai', '/build/ai/arena', '/build/ai/control', '/build/ai/models', '/build/ai/router',
  '/build/ai/senshial', '/build/ai/usage', '/build/apps', '/build/deployments', '/build/docs',
  '/build/engineering', '/build/free-ai-universe', '/build/hub', '/build/market',
  '/build/market/catalog', '/build/market/library', '/build/market/remix', '/build/market/skills',
  '/build/market/studio', '/build/pipeline', '/build/platform', '/build/powershell',
  '/build/proof-lab', '/build/proof-lab/new', '/build/proof-lab/runs', '/build/providers',
  '/build/services', '/build/settings', '/build/terminal',
].filter((r) => !filter || r.includes(filter));

const browser = await chromium.launch({ channel: process.env.KX_CHANNEL || undefined }).catch(async () => {
  for (const ch of ['msedge', 'chrome']) { const b = await chromium.launch({ channel: ch }).catch(() => null); if (b) return b; }
  return chromium.launch();
});
const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
await context.addInitScript(() => {
  try {
    sessionStorage.setItem('knoux-splash-seen', '1');
    sessionStorage.setItem('knoux-build-boot', '1');
    localStorage.setItem('knoux_seen', '1');
    localStorage.setItem('knoux-intro-seen', '1');
  } catch {}
});

const results = [];
for (const route of ROUTES) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  const t0 = Date.now();
  try {
    await page.goto(base + route, { waitUntil: 'load', timeout: 120000 });
  } catch { errors.push('goto-timeout'); }
  /* Give the route its real data + transitions; reduced motion skips warp. */
  await page.waitForTimeout(route === '/build/engineering' || route === '/build/free-ai-universe' ? 12000 : 5000);
  /* Dismiss any intro / boot overlay still covering the viewport. */
  await page.evaluate(() => {
    const host = document.querySelector('.kx-host, #knoux-intro');
    if (host) host.remove();
    const boot = document.querySelector('[data-build-boot], .build-boot');
    if (boot) boot.remove();
  }).catch(() => {});
  const name = route.replace(/^\/build\/?/, '').replace(/\//g, '_') || 'hub';
  await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' }).catch(() => {});

  const audit = await page.evaluate(() => {
    const doc = document.documentElement;
    const main = document.querySelector('.r3-main');
    const mainRect = main?.getBoundingClientRect();
    const vw = innerWidth;
    const out = {
      hScroll: Math.max(0, doc.scrollWidth - doc.clientWidth),
      vScroll: Math.max(0, doc.scrollHeight - doc.clientHeight),
      clippedX: [],           // elements extending outside the main region horizontally
      tinyText: 0,            // visible text smaller than 11px
      overlapPairs: 0,        // sibling panels overlapping vertically
      mainOverflowY: main ? Math.max(0, main.scrollHeight - main.clientHeight) : 0,
      cards: 0,
    };
    if (!mainRect) return out;
    const all = main.querySelectorAll('*');
    for (const el of all) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      /* visible text node directly inside this element */
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
      if (hasText) {
        const px = parseFloat(cs.fontSize);
        if (px < 11) out.tinyText += 1;
      }
      /* clipped horizontally by the main region (outside the RTL/LTR frame) */
      if (r.left < mainRect.left - 2 || r.right > mainRect.right + 2) {
        if (!el.closest('[data-audit-allow-clip]') && !el.closest('.r3-smoke')) {
          if (out.clippedX.length < 12) out.clippedX.push({ tag: el.tagName, cls: (el.className + '').toString().slice(0, 60), left: Math.round(r.left), right: Math.round(r.right) });
        }
      }
      /* element overflowing its own box with hidden clipping and real content */
      if (cs.overflowX === 'hidden' && el.scrollWidth > el.clientWidth + 4 && hasText && !el.closest('[data-audit-allow-clip]')) {
        if (out.clippedX.length < 12) out.clippedX.push({ tag: el.tagName, cls: (el.className + '').toString().slice(0, 60), scroll: el.scrollWidth, client: el.clientWidth });
      }
      if (el.matches('section, article, .r3-panel, [class*="Card"], [class*="card"]')) out.cards += 1;
    }
    return out;
  }).catch(() => ({ error: true }));

  results.push({ route, ms: Date.now() - t0, errors: errors.slice(0, 3), ...audit });
  console.log(route, JSON.stringify({ clipped: audit.clippedX?.length ?? 0, tiny: audit.tinyText, mainOverflowY: audit.mainOverflowY, hScroll: audit.hScroll, ms: Date.now() - t0 }));
  await page.close();
}
writeFileSync(`${out}/_results.json`, JSON.stringify(results, null, 1));
console.log('saved', out);
await browser.close();
