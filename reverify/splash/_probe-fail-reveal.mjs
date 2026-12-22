import { chromium } from '@playwright/test';
import { LAUNCH, BASE_URL, makeShot } from './_lib.mjs';
const b = await chromium.launch(LAUNCH);
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route('**/vendor/knoux-identity/knoux-identity.iife.js', (r) => r.abort());
const page = await ctx.newPage();
await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
const shot = await makeShot(ctx, page);
for (const ms of [800, 1600, 2400, 3200]) {
  await page.waitForTimeout(ms);
  const info = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const cs = h1 ? getComputedStyle(h1) : null;
    const hero = document.querySelector('[class*="hero"]');
    const cta = document.querySelector('a[class*="cta"], [class*="cta"]');
    const probe = (el) => el ? { op: getComputedStyle(el).opacity, tf: getComputedStyle(el).transform.slice(0, 40), anim: getComputedStyle(el).animationName, cls: String(el.className).slice(0, 80) } : null;
    return { h1: h1 ? h1.innerText.slice(0, 40) : null, h1p: probe(h1), hero: probe(hero), cta: probe(cta), fonts: document.fonts.status };
  });
  console.log(ms, JSON.stringify(info));
}
await shot('probe-fail-reveal.png');
console.log('file written');
await b.close();
