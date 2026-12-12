import { chromium } from 'playwright';

const [url = 'http://localhost:3000/build/engineering', width = '1672', height = '941'] = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } });
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text().slice(0, 160)}`); });
await page.goto(url, { waitUntil: 'networkidle', timeout: 120_000 });
await page.waitForTimeout(1500);

const report = await page.evaluate(() => {
  const box = (selector) => {
    const element = document.querySelector(selector);
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) };
  };
  const clipped = [...document.querySelectorAll('body *')]
    .filter((element) => {
      const style = getComputedStyle(element);
      if (style.overflow === 'visible' || style.display === 'none' || style.visibility === 'hidden') return false;
      return element.scrollHeight - element.clientHeight > 2 && element.getBoundingClientRect().height > 0 && !element.closest('[class*="consoleBody"], [class*="previewBody"], [class*="stream"], [class*="plan"]');
    })
    .slice(0, 12)
    .map((element) => ({ tag: element.tagName, class: String(element.className).slice(0, 60), over: element.scrollHeight - element.clientHeight }));
  return {
    title: box('.knoux-stage__title'),
    h1: box('.knoux-stage__title h1'),
    hud: box('.knoux-stage__hud'),
    stepper: box('[aria-label="Engineering workflow"]'),
    preview: box('[aria-label="Live preview"]'),
    console: box('[aria-label="AI generation and engineering console"]'),
    timeline: box('[aria-label="Verification timeline"]'),
    tabs: box('.dev-engineering-tabs'),
    document: {
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      overflowY: document.documentElement.scrollHeight - document.documentElement.clientHeight,
      h1Count: document.querySelectorAll('#main-content h1').length,
    },
    clipped,
  };
});

console.log(JSON.stringify({ viewport: { width: Number(width), height: Number(height) }, report, errors }, null, 1));
await browser.close();
