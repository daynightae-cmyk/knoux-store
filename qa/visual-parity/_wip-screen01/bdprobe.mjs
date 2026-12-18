import { chromium } from '@playwright/test';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1670, height: 941 } });
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build/apps', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);

const report = await page.evaluate(() => {
  const element = document.querySelector('[class*="__toolsDrawer"]');
  const matching = [];
  const walk = (list, media) => {
    for (const rule of list) {
      if (rule.cssRules) {
        walk(rule.cssRules, `${media}${rule.conditionText || rule.media?.mediaText || ''} `);
        continue;
      }
      if (!rule.selectorText) continue;
      try { if (!element.matches(rule.selectorText)) continue; } catch { continue; }
      const bf = rule.style.getPropertyValue('backdrop-filter');
      if (bf) matching.push({ selector: rule.selectorText.slice(0, 100), backdropFilter: bf, media: media || '(none)', important: rule.style.getPropertyPriority('backdrop-filter') });
    }
  };
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    walk(rules, '');
  }
  return {
    computed: getComputedStyle(element).backdropFilter,
    inlineStyle: element.style.backdropFilter || '(none)',
    className: element.className,
    matching,
  };
});

console.log(JSON.stringify(report, null, 2));
await context.close();
await browser.close();
