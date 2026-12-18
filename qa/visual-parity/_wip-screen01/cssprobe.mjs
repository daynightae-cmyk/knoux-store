import { chromium } from '@playwright/test';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1670, height: 941 } });
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build/apps', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);

const report = await page.evaluate(() => {
  const hits = [];
  const walk = (list) => {
    for (const rule of list) {
      if (rule.cssRules) { walk(rule.cssRules); continue; }
      const text = rule.selectorText || '';
      if (!text.includes('toolsDrawer') && !text.includes('registryPane') && !text.includes('__rail')) continue;
      hits.push({ selector: text.slice(0, 120), cssText: rule.cssText.slice(0, 900) });
    }
  };
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    walk(rules);
  }
  const anyBackdrop = [...document.querySelectorAll('*')].filter((e) => getComputedStyle(e).backdropFilter !== 'none').length;
  return { hits, elementsWithBackdropFilter: anyBackdrop };
});

console.log(JSON.stringify(report, null, 2));
await context.close();
await browser.close();
