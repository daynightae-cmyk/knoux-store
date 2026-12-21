import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.BASE_URL ?? 'http://localhost:3202';
const outDir = process.argv[2] ?? 'qa/visual-parity/r2-before';
const routes = process.argv.slice(3);
mkdirSync(outDir, { recursive: true });

const ALL_VIEWPORTS = [
  ['1672x941', { width: 1672, height: 941 }],
  ['1440x900', { width: 1440, height: 900 }],
  ['1366x768', { width: 1366, height: 768 }],
  ['1280x800', { width: 1280, height: 800 }],
  ['1024x768', { width: 1024, height: 768 }],
  ['768x1024', { width: 768, height: 1024 }],
  ['390x844', { width: 390, height: 844 }],
  ['360x800', { width: 360, height: 800 }],
];
const requestedViewports = new Set((process.env.VIEWPORTS ?? '').split(',').filter(Boolean));
const VIEWPORTS = requestedViewports.size
  ? ALL_VIEWPORTS.filter(([name]) => requestedViewports.has(name))
  : ALL_VIEWPORTS;

// Free AI Universe internal tabs -> button text to click
const FAU_TABS = {
  'fau-overview': 'Overview',
  'fau-providers': 'Provider discovery',
  'fau-models': 'Model explorer',
  'fau-connect': 'Connection',
  'fau-agents': 'Coding agents',
};

const browser = await chromium.launch();
const errors = [];
const results = [];

async function shoot(page, name, vp) {
  await page.screenshot({ path: join(outDir, `${name}-${vp}.png`), fullPage: false, timeout: 15000, animations: 'disabled' });
  // overflow check
  const overflow = await page.evaluate(() => ({
    sh: document.documentElement.scrollHeight,
    ih: window.innerHeight,
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));
  results.push({ name, vp, ...overflow, pageScroll: overflow.sh > overflow.ih + 4, xOverflow: overflow.sw > overflow.iw + 4 });
}

for (const route of routes) {
  // route format: name=/path  OR  fau-tab handled specially
  const [name, path] = route.includes('=') ? route.split('=') : [route.replace(/\W+/g, '-'), route];
  for (const [vp, viewport] of VIEWPORTS) {
    console.log('OPEN', name, vp);
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(20000);
      page.setDefaultNavigationTimeout(30000);
      page.on('pageerror', (e) => errors.push(`${name}:${vp}: ${e.message.slice(0, 200)}`));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}:${vp}: ${m.text().slice(0, 200)}`); });
      if (FAU_TABS[name]) {
        await page.goto(`${base}/build/free-ai-universe`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(2000);
        const tabName = FAU_TABS[name];
        const btn = page.getByRole('button', { name: new RegExp(tabName, 'i') }).first();
        if (await btn.count()) { await btn.click(); await page.waitForTimeout(1200); }
      } else {
        await page.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(2000);
      }
      console.log('LOADED', name, vp);
      await shoot(page, name, vp);
      console.log('CAPTURED', name, vp);
    } catch (e) {
      const message = `${name}:${vp}: ${e.message?.slice(0, 200)}`;
      errors.push(message);
      console.log('ERROR', message);
    } finally {
      await context.close();
    }
  }
}
await browser.close();
writeFileSync(join(outDir, '_results.json'), JSON.stringify({ results, errors }, null, 2));
console.log('CAPTURES:', results.length, 'ERRORS:', errors.length);
for (const e of errors.slice(0, 30)) console.log('ERR', e);
const scrollIssues = results.filter((r) => r.pageScroll || r.xOverflow);
console.log('OVERFLOW ISSUES:', scrollIssues.length);
for (const s of scrollIssues.slice(0, 40)) console.log('OVERFLOW', s.name, s.vp, s.pageScroll ? 'pageScroll' : '', s.xOverflow ? 'xOverflow' : '');
