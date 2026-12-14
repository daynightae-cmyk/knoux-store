import { chromium } from '@playwright/test';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1670, height: 941 } });
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build/apps', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);

const report = await page.evaluate(async () => {
  const sheets = [];
  for (const sheet of document.styleSheets) {
    let count = null;
    try { count = sheet.cssRules.length; } catch (e) { count = `blocked: ${e.message}`; }
    sheets.push({ href: sheet.href || '(inline)', ownerNode: sheet.ownerNode?.tagName, ruleCount: count });
  }
  const adopted = (document.adoptedStyleSheets || []).length;
  const withBackdrop = [...document.querySelectorAll('*')]
    .filter((e) => getComputedStyle(e).backdropFilter !== 'none')
    .map((e) => `${e.tagName}.${String(e.className).slice(0, 70)}`);
  // Find the raw CSS text that mentions the module class
  let raw = '';
  for (const sheet of document.styleSheets) {
    try {
      const text = [...sheet.cssRules].map((r) => r.cssText).join('\n');
      if (text.includes('toolsDrawer')) raw = text.slice(text.indexOf('toolsDrawer') - 120, text.indexOf('toolsDrawer') + 1200);
    } catch { /* ignore */ }
  }
  return { sheetCount: sheets.length, sheets: sheets.slice(0, 12), adopted, withBackdrop, rawSnippet: raw || '(not found in cssRules)' };
});

console.log(JSON.stringify(report, null, 2));
await context.close();
await browser.close();
