import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:3311';
const route = process.argv[3] ?? '/build/apps';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1670, height: 941 }, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForLoadState('load', { timeout: 60000 }).catch(() => {});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(3200);

const report = await page.evaluate(() => {
  const selectors = [
    '.dev-shell__stage',
    '.dev-drawn-sky',
    '.dev-drawn-limb',
    'main.dev-shell__content',
    '.dev-route',
    '.knoux-stage',
    '.knoux-stage__atmosphere',
    '.knoux-stage__sky',
    '.knoux-stage__nebula',
    '.knoux-stage__stars',
    '.knoux-stage__limb',
    '.knoux-stage__title',
    '.knoux-stage__hud',
    '[class*="__toolsDrawer"]',
    '[class*="__orbitStage"]',
    '[class*="__registryPane"]',
    '[class*="__registryCard"]',
    '[class*="__rail"]',
  ];
  const out = {};
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (!element) { out[selector] = null; continue; }
    const s = getComputedStyle(element);
    const r = element.getBoundingClientRect();
    out[selector] = {
      box: `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`,
      bgColor: s.backgroundColor,
      bgImage: s.backgroundImage === 'none' ? 'none' : s.backgroundImage.slice(0, 150),
      border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`,
      radius: s.borderTopLeftRadius,
      shadow: s.boxShadow === 'none' ? 'none' : s.boxShadow.slice(0, 110),
      backdrop: s.backdropFilter,
      overflow: s.overflow,
      opacity: s.opacity,
      zIndex: s.zIndex,
    };
  }
  return out;
});

for (const [selector, v] of Object.entries(report)) {
  if (!v) { console.log(`\n${selector}: (not found)`); continue; }
  console.log(`\n${selector}  [${v.box}]`);
  console.log(`  bgColor  ${v.bgColor}`);
  console.log(`  bgImage  ${v.bgImage}`);
  console.log(`  border   ${v.border}   radius ${v.radius}`);
  console.log(`  shadow   ${v.shadow}`);
  console.log(`  backdrop ${v.backdrop}   overflow ${v.overflow}   opacity ${v.opacity}   z ${v.zIndex}`);
}

await context.close();
await browser.close();
