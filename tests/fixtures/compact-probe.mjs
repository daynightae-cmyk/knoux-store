import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 768, height: 1024 } });
await page.addInitScript(() => { try { localStorage.setItem('knoux.build.preview.guide.v1', 'seen'); } catch {} });
await page.goto('http://127.0.0.1:3400/build#workspace', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(5000);
console.log(JSON.stringify(await page.evaluate(() => {
  const ws = document.querySelector('[data-engineering-workspace]');
  const layout = ws?.querySelector(':scope > div[data-expanded]');
  const right = layout?.querySelector(':scope > div');
  const wb = layout?.querySelector('[class*="workbench"]');
  const preview = layout?.querySelector(':scope > section');
  const cs = (el) => el ? getComputedStyle(el) : null;
  return {
    panel: layout?.getAttribute('data-compact-panel'),
    expanded: layout?.getAttribute('data-expanded'),
    rightDisplay: cs(right)?.display,
    workbenchDisplay: cs(wb)?.display,
    previewDisplay: cs(preview)?.display,
    layoutRows: [...layout.children].map((c) => ({ cls: String(c.className).slice(0, 40), display: getComputedStyle(c).display, y: Math.round(c.getBoundingClientRect().y), h: Math.round(c.getBoundingClientRect().height) })),
    docScroll: document.scrollingElement.scrollHeight,
    bodyOverflowX: getComputedStyle(document.body).overflowX,
    winW: innerWidth,
  };
}), null, 1));
await browser.close();
