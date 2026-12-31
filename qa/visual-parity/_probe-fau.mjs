import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'en');
});
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build/free-ai-universe', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
const out = await page.evaluate(() => {
  const svg = document.querySelector('svg[role="group"]');
  const pins = svg ? [...svg.querySelectorAll('[role="button"]')].map((g) => g.getAttribute('aria-label')?.slice(0, 40)) : [];
  const tabs = [...document.querySelectorAll('nav[aria-label="Free AI Universe sections"] button')].map((b) => b.textContent.trim().slice(0, 30));
  return {
    svgLabel: svg?.getAttribute('aria-label')?.slice(0, 60) ?? null,
    pinCount: pins.length,
    pins: pins.slice(0, 4),
    empty: !!document.querySelector('[class*="mapEmpty"]'),
    heading: document.querySelector('h1,h2')?.textContent?.trim().slice(0, 50) ?? null,
    tabs,
  };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
