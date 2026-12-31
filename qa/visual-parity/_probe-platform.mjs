import { chromium } from 'playwright';

const sizes = [{ width: 1280, height: 720 }, { width: 1440, height: 720 }, { width: 1440, height: 900 }];
const browser = await chromium.launch();
for (const size of sizes) {
  const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    localStorage.setItem('knoux_seen', '1');
    localStorage.setItem('knoux.sentinel.language', 'en');
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:3311/build/platform', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const info = await page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return { sel, missing: true };
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { sel, top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width), display: cs.display, ov: cs.overflow, mh: cs.minHeight, hgt: cs.height };
    };
    return [
      pick('.r3-main'), pick('.r3-warp'), pick('.dev-route'), pick('[class*="page_"]'),
      pick('[data-scene="one-platform"]'), pick('[class*="field_"]'), pick('[class*="createCta"]'),
      pick('[data-build-status-bar]'),
    ];
  });
  console.log(`\n=== ${size.width}x${size.height} ===`);
  for (const i of info) console.log(JSON.stringify(i));
  const geo = await page.evaluate(() => {
    const create = document.querySelector('[class*="createCta"]').getBoundingClientRect();
    const status = document.querySelector('[data-build-status-bar]').getBoundingClientRect();
    const scene = document.querySelector('[data-scene="one-platform"]').getBoundingClientRect();
    return { scrollHeight: document.documentElement.scrollHeight, viewport: window.innerHeight, create: [Math.round(create.top), Math.round(create.bottom)], status: [Math.round(status.top), Math.round(status.bottom)], scene: [Math.round(scene.top), Math.round(scene.bottom)] };
  });
  console.log('GEO', JSON.stringify(geo));
  await page.screenshot({ path: `qa/visual-parity/_probe-platform-${size.width}x${size.height}.png` });
  await context.close();
}
await browser.close();
