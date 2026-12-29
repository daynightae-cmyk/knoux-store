// Capture the arrival gate and the section-transition (Sigil Warp) as frame sequences.
// Usage: node qa/visual-parity/_capture-boot-warp.mjs
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const out = 'qa/visual-parity/r4-motion';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

// 1) Arrival gate: fresh tab, no boot-seen flag, motion allowed.
{
  const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, locale: 'en-US' });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('knoux.sentinel.language', 'en'); sessionStorage.setItem('knoux-splash-seen', '1'); sessionStorage.removeItem('knoux-build-boot'); } catch {}
  });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:3337/build', { waitUntil: 'domcontentloaded' });
  for (const [name, at] of [['arrival-0', 120], ['arrival-1', 700], ['arrival-2', 1300], ['arrival-3', 1900], ['arrival-4', 2400]]) {
    await page.waitForTimeout(at - (name === 'arrival-0' ? 0 : 0));
    await page.screenshot({ path: `${out}/${name}.png` });
    const state = await page.evaluate(() => ({
      boot: document.documentElement.dataset.buildBoot ?? null,
      sigil: document.querySelector('[data-living-sigil]')?.getAttribute('data-state') ?? null,
      sigilContext: document.querySelector('[data-living-sigil]')?.getAttribute('data-context') ?? null,
      mascot: document.querySelector('[data-mascot]')?.getAttribute('data-mood') ?? null,
      warpActive: document.querySelector('[data-route-transition]')?.classList.contains('is-active') ?? null,
    }));
    console.log(name, JSON.stringify(state));
  }
  await ctx.close();
}

// 2) Section transition: /build -> /build/engineering with a delayed navigation.
{
  const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, locale: 'en-US' });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('knoux.sentinel.language', 'en'); sessionStorage.setItem('knoux-splash-seen', '1'); sessionStorage.setItem('knoux-build-boot', 'seen'); } catch {}
  });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:3337/build', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.route('**/build/engineering*', async (route) => { await new Promise((r) => setTimeout(r, 900)); await route.continue(); });
  const shots = [];
  const shot = async (name) => {
    const file = `${out}/warp-${name}.png`;
    await page.screenshot({ path: file });
    const st = await page.evaluate(() => {
      const w = document.querySelector('[data-route-transition]');
      const content = document.querySelector('.r3-warp');
      return {
        active: w?.classList.contains('is-active') ?? null,
        warping: content?.classList.contains('is-warping') ?? null,
        anchor: !!document.querySelector('.sigil-warp__anchor [data-living-sigil]'),
        anchorState: document.querySelector('.sigil-warp__anchor [data-living-sigil]')?.getAttribute('data-state') ?? null,
        mascotInAnchor: !!document.querySelector('.sigil-warp__anchor [data-mascot]'),
        mascotMood: document.querySelector('.sigil-warp__anchor [data-mascot]')?.getAttribute('data-mood') ?? null,
      };
    });
    shots.push({ name, ...st });
    console.log('warp', name, JSON.stringify(st));
  };
  const nav = page.locator('.r3-nav-link[href="/build/engineering"]').first();
  await nav.click({ noWaitAfter: true }).catch(() => {});
  for (const [name, delay] of [['a', 40], ['b', 140], ['c', 240], ['d', 360], ['e', 560], ['f', 850]]) {
    await page.waitForTimeout(delay);
    await shot(name).catch(() => {});
  }
  await page.waitForURL(/engineering/, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(500);
  await shot('g-arrived');
  await ctx.close();
}
await browser.close();