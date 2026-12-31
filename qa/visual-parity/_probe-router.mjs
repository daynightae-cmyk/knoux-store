import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'en');
});
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build/ai/router', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
const out = await page.evaluate(() => {
  const stage = document.querySelector('[data-orbital-ring] [class*="orbitalStage"]');
  const nodes = [...document.querySelectorAll('[data-provider-node]')];
  const orbit = nodes.map((n) => { const r = n.getBoundingClientRect(); return { id: n.getAttribute('data-provider-node'), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y), ox: n.style.getPropertyValue('--orbit-x'), oy: n.style.getPropertyValue('--orbit-y') }; });
  const sb = stage.getBoundingClientRect();
  const modeBefore = stage.getAttribute('data-mode');
  stage.setAttribute('data-mode', 'grid');
  const grid = nodes.map((n) => { const r = n.getBoundingClientRect(); return { id: n.getAttribute('data-provider-node'), w: Math.round(r.width), h: Math.round(r.height) }; });
  stage.setAttribute('data-mode', modeBefore);
  return { stage: [Math.round(sb.width), Math.round(sb.height)], mode: modeBefore, orbit, grid };
});
console.log(JSON.stringify(out, null, 1).slice(0, 4000));
await browser.close();
