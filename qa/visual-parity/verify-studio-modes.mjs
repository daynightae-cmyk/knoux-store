import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4328';
const dir = 'qa/visual-parity/studio-modes';
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
const report = { base: BASE, steps: {} };

await page.goto(`${BASE}/build#workspace`, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.dev-preview-modes', { state: 'visible', timeout: 30000 });
await page.waitForSelector('iframe[title^="Live preview"]', { timeout: 30000 });
await page.waitForTimeout(2500);

// 1. preview pane mounted with a real runtime URL + mode bar
report.steps.mount = await page.evaluate(() => {
  const url = document.querySelector('[data-region="project-preview"] [class*="_url"], [data-region="project-preview"] span[dir="ltr"]');
  const modes = Array.from(document.querySelectorAll('.dev-preview-modes button')).map((b) => b.textContent.trim());
  const live = document.querySelector('[class*="_live"]');
  return { urlText: url?.textContent?.trim() ?? null, modeButtons: modes, liveOn: live?.getAttribute('data-on') !== null };
});
await page.screenshot({ path: `${dir}/01-live-preview.png` });

// 2. LTR -> RTL flip on the real previewed document
const dirProbe = async () => page.evaluate(async () => {
  const f = document.querySelector('iframe[title^="Live preview"]');
  if (!f) return { frame: false };
  try { const d = f.contentDocument; return { frame: true, dir: d?.documentElement?.getAttribute('dir') ?? null, ready: !!d?.body }; }
  catch { return { frame: true, dir: 'BLOCKED', ready: false }; }
});
report.steps.dirBefore = await dirProbe();
const rtlBtn = page.getByRole('button', { name: 'RTL', exact: true });
if (await rtlBtn.count()) { await rtlBtn.first().click(); await page.waitForTimeout(600); }
report.steps.dirAfterRtl = await dirProbe();
if (await rtlBtn.count()) {
  const ltrBtn = page.getByRole('button', { name: 'LTR', exact: true });
  await ltrBtn.first().click(); await page.waitForTimeout(400);
}
report.steps.dirAfterLtr = await dirProbe();
await page.screenshot({ path: `${dir}/02-rtl.png` });

// 3. RESPONSIVE LAB 3-up
const labBtn = page.getByRole('button', { name: 'RESPONSIVE LAB', exact: true });
if (await labBtn.count()) { await labBtn.first().click(); await page.waitForTimeout(2500); }
report.steps.responsiveLab = await page.evaluate(() => {
  const sweep = document.querySelector('.dev-responsive-sweep');
  const frames = Array.from(document.querySelectorAll('.dev-responsive-sweep iframe'));
  return {
    sweepPresent: !!sweep,
    frameCount: frames.length,
    frames: frames.map((f) => ({
      title: f.getAttribute('title'),
      attrW: f.getAttribute('width'),
      attrH: f.getAttribute('height'),
      boxW: Math.round(f.getBoundingClientRect().width),
      boxH: Math.round(f.getBoundingClientRect().height),
      sameOriginLoaded: (() => { try { return !!f.contentDocument?.body; } catch { return false; } })(),
      docScrollH: (() => { try { return f.contentDocument?.documentElement?.scrollHeight; } catch { return null; } })(),
    })),
    syncRouteTag: document.querySelector('.dev-responsive-sweep')?.parentElement?.querySelector('.dev-tag')?.textContent?.trim() ?? null,
  };
});
await page.screenshot({ path: `${dir}/03-responsive-lab.png` });

// 4. each other mode renders its own section
for (const name of ['LIVE PREVIEW', 'ROUTE ATLAS', 'ACCESSIBILITY', 'CONSOLE', 'EVIDENCE']) {
  const btn = page.getByRole('button', { name, exact: true });
  if (await btn.count()) { await btn.first().click(); await page.waitForTimeout(400); }
  const section = await page.evaluate(() => {
    const pressed = Array.from(document.querySelectorAll('.dev-preview-modes button')).find((b) => b.getAttribute('aria-pressed') === 'true');
    const labels = Array.from(document.querySelectorAll('[class*="bo-section"], section[class*="Section"], .bo-section')).map((s) => s.getAttribute('aria-label') || s.textContent?.trim().slice(0, 30));
    return { pressed: pressed?.textContent?.trim() ?? null, labels };
  });
  report.steps[`mode_${name}`] = section;
}
await page.screenshot({ path: `${dir}/04-evidence.png` });

console.log(JSON.stringify(report, null, 2));
await browser.close();
