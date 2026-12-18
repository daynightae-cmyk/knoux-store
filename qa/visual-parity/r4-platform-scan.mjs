/**
 * VISUAL_R4 §0.5.a — full platform scan.
 *
 * Walks every page route discovered from the app router, opens it at two
 * viewports, and records: HTTP status, console errors, failed network
 * requests, dead-looking links (href="#" / empty), buttons with no handler
 * markers, and page-scroll/clipping basics. Read-only: never clicks anything
 * that deletes data, publishes, or spends balance.
 *
 * Usage: node qa/visual-parity/r4-platform-scan.mjs [baseUrl]
 * Output: qa/visual-parity/r4-scan/_results.json + per-route screenshots
 */
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE = (process.argv[2] ?? 'http://localhost:4323').replace(/\/$/, '');
const outDir = resolve('qa/visual-parity/r4-scan');
mkdirSync(outDir, { recursive: true });

const ROUTES = [
  '/', '/about', '/account', '/command', '/command/analytics', '/command/automations',
  '/command/campaigns', '/command/clients', '/command/communities', '/command/connections',
  '/command/creative', '/command/google', '/command/intelligence', '/command/leads',
  '/command/reports', '/command/settings', '/command/social', '/contact', '/creative',
  '/docs/kx-private-vpn', '/engineering', '/forgot-password', '/growth', '/labs',
  '/legal/kx-private-vpn/privacy', '/login', '/products', '/proof-lab', '/register',
  '/signal', '/signal/business', '/signal/claim', '/signal/lookup', '/signal/my-number',
  '/signal/my-number/activity', '/signal/my-number/labels', '/signal/my-number/privacy',
  '/signal/my-number/reputation', '/signal/settings', '/signal/watchlist',
  '/software/kx-private-vpn', '/software/kx-private-vpn/releases', '/solutions',
  '/store', '/store/admin', '/support/kx-private-vpn', '/web', '/wordpress',
  '/wordpress/blocks', '/wordpress/patterns', '/wordpress/plugins', '/wordpress/solutions',
  '/wordpress/starter-sites', '/wordpress/themes', '/work',
  '/build', '/build/agents', '/build/agents/studio', '/build/agents/workflows',
  '/build/ai', '/build/ai/arena', '/build/ai/control', '/build/ai/models',
  '/build/ai/providers', '/build/ai/router', '/build/ai/senshial', '/build/ai/usage',
  '/build/apps', '/build/deployments', '/build/docs', '/build/engineering',
  '/build/free-ai-universe', '/build/market', '/build/market/catalog',
  '/build/market/library', '/build/market/remix', '/build/market/studio',
  '/build/pipeline', '/build/platform', '/build/powershell', '/build/proof-lab',
  '/build/proof-lab/new', '/build/proof-lab/runs', '/build/providers',
  '/build/services', '/build/settings', '/build/terminal',
];

const VIEWPORTS = [
  ['desktop', { width: 1672, height: 941 }],
  ['mobile', { width: 390, height: 844 }],
];

const browser = await chromium.launch();
const results = [];
let idx = 0;

/* Resume support: keep completed (viewport, route) pairs from a previous,
   interrupted run so a restart never re-shoots finished pages.
   The read is attempted directly instead of gated on existsSync: a
   check-then-read pair is a file system race (CodeQL high alert on this
   file), and ENOENT simply means "no previous run". */
const jsonlPath = join(outDir, '_results.jsonl');
const done = new Set();
let previous = '';
try { previous = readFileSync(jsonlPath, 'utf8'); } catch { /* no previous run */ }
for (const line of previous.split('\n')) {
  if (!line.trim()) continue;
  try { const e = JSON.parse(line); done.add(`${e.viewport}|${e.route}`); } catch { /* skip torn line */ }
}
if (done.size) console.log(`RESUME: ${done.size} page-loads already recorded, skipping them.`);

for (const [vpName, viewport] of VIEWPORTS) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  for (const route of ROUTES) {
    if (done.has(`${vpName}|${route}`)) continue;
    idx += 1;
    const entry = { route, viewport: vpName, status: null, consoleErrors: [], failedRequests: [], scroll: null, tinyFonts: 0, deadLinks: [], screenshots: [] };
    const page = await context.newPage();
    page.setDefaultTimeout(45000);
    page.on('console', (m) => { if (m.type() === 'error') entry.consoleErrors.push(m.text().slice(0, 300)); });
    page.on('pageerror', (e) => entry.consoleErrors.push('PAGEERROR: ' + e.message.slice(0, 300)));
    page.on('requestfailed', (r) => {
      const u = r.url();
      if (u.includes('chrome-extension') || u.includes('favicon')) return;
      entry.failedRequests.push({ url: u.slice(0, 200), failure: r.failure()?.errorText ?? '?' });
    });
    const t0 = Date.now();
    try {
      const resp = await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
      entry.status = resp ? resp.status() : 0;
      entry.finalUrl = page.url();
      await page.waitForTimeout(1800);
      const audit = await page.evaluate(() => {
        const sh = document.documentElement.scrollHeight;
        const sw = document.documentElement.scrollWidth;
        let tinyFonts = 0;
        const tinySamples = [];
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect();
          if (r.width < 1 || r.height < 1) continue;
          const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
          if (!hasText) continue;
          const size = parseFloat(getComputedStyle(el).fontSize);
          if (Number.isFinite(size) && size < 12) { tinyFonts++; if (tinySamples.length < 3) tinySamples.push(`${size}px:"${el.textContent.trim().slice(0, 30)}"`); }
        }
        const deadLinks = [];
        for (const a of document.querySelectorAll('a[href="#"], a[href=""], button:not([aria-label]):not([title])')) {
          const txt = (a.textContent || '').trim().slice(0, 40);
          if (a.tagName === 'A' && a.getAttribute('href') === '#') deadLinks.push('a[href="#"]: ' + txt);
          if (deadLinks.length >= 5) break;
        }
        // horizontal overflow culprits
        const overflowers = [];
        if (sw > innerWidth) {
          for (const el of document.querySelectorAll('body *')) {
            const r = el.getBoundingClientRect();
            if (r.right > innerWidth + 2 && r.width > 40) { overflowers.push(`${el.tagName}.${(typeof el.className === 'string' ? el.className : '').split(' ')[0]} right=${Math.round(r.right)}`); if (overflowers.length >= 5) break; }
          }
        }
        return { scroll: { w: sw, h: sh, vw: innerWidth, vh: innerHeight }, tinyFonts, tinySamples, deadLinks, overflowers };
      });
      entry.scroll = audit.scroll;
      entry.tinyFonts = audit.tinyFonts;
      entry.tinySamples = audit.tinySamples;
      entry.deadLinks = audit.deadLinks;
      entry.overflowers = audit.overflowers;
      const shot = join(outDir, `${vpName}${route.replace(/\//g, '_') || '_root'}.png`);
      await page.screenshot({ path: shot, timeout: 20000 }).catch(() => {});
      entry.screenshots.push(shot);
    } catch (e) {
      entry.status = 'NAV-ERROR';
      entry.consoleErrors.push('NAV: ' + e.message.slice(0, 200));
    }
    entry.ms = Date.now() - t0;
    results.push(entry);
    appendFileSync(jsonlPath, JSON.stringify(entry) + '\n');
    const flag = entry.status !== 200 && entry.status !== 'NAV-ERROR' ? ' !!' : (entry.consoleErrors.length ? ' !' : '');
    console.log(`${String(idx).padStart(3)} ${vpName.padEnd(7)} ${route.padEnd(38)} ${String(entry.status).padEnd(9)} err=${entry.consoleErrors.length} req=${entry.failedRequests.length} tiny=${entry.tinyFonts} ${flag}`);
    await page.close();
  }
  await context.close();
}

await browser.close();

const all = readFileSync(jsonlPath, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const bad = all.filter((r) => r.consoleErrors.length || r.failedRequests.length || (r.scroll && (r.scroll.w > r.scroll.vw || r.scroll.h > r.scroll.vh)) || r.tinyFonts > 0 || r.status !== 200);
const payload = { generatedAt: new Date().toISOString(), base: BASE, instrument: 'r4-platform-scan.mjs', total: all.length, flagged: bad.length, results: all };
writeFileSync(join(outDir, '_results.json'), JSON.stringify(payload, null, 2));
console.log(`\nDONE. ${results.length} page-loads, ${bad.length} flagged.`);