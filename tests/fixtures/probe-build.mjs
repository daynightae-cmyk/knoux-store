import { chromium } from '@playwright/test';
const url = process.argv[2] || 'http://127.0.0.1:3400/build#workspace';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
const page = await ctx.newPage();
const fails = [];
page.on('requestfailed', (r) => fails.push(r.url().slice(0, 120) + ' :: ' + (r.failure()?.errorText || '')));
page.on('pageerror', (e) => console.error('[pageerror]', String(e).slice(0, 300)));
await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(14000);
const info = await page.evaluate(() => {
  const content = document.querySelector('#main-content, .dev-shell__content');
  const region = document.querySelector('#build-workspace');
  return {
    contentLen: content ? content.innerHTML.length : -1,
    contentText: content ? content.innerText.slice(0, 250) : null,
    hasRegion: !!region,
    bodyHasPreview: document.body.innerText.includes('Project preview'),
    bodyHasStudio: document.body.innerText.includes('PREVIEW STUDIO'),
    bodyHasGen: document.body.innerText.includes('Generation Process'),
    htmlLen: document.documentElement.outerHTML.length,
  };
});
console.log(JSON.stringify(info, null, 2));
console.log('FAILED REQUESTS:', fails.length);
fails.slice(0, 12).forEach(f => console.log('  ', f));
await browser.close();
