import { chromium } from '@playwright/test';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1672, height: 941 } });
const page = await context.newPage();

const consoleErrors = [];
const failedRequests = [];
page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push({ text: msg.text() }); });
page.on('pageerror', err => consoleErrors.push({ text: err.message }));
page.on('requestfailed', req => failedRequests.push({ url: req.url(), failure: req.failure()?.errorText }));

try {
  await page.goto('http://127.0.0.1:3000/build', { waitUntil: 'domcontentloaded', timeout: 10000 });
  await page.waitForTimeout(3000);
  
  const metrics = await page.evaluate(() => {
    const active = document.querySelector('.dev-nav-link--active');
    const sidebar = document.getElementById('dev-sidebar');
    const hero = document.querySelector('#dash-hero-title');
    const panels = document.querySelectorAll('.panel');
    return {
      title: document.title,
      h1: hero ? hero.textContent : null,
      activeNav: active ? { text: active.textContent, href: active.getAttribute('href') } : null,
      sidebarVisible: !!sidebar,
      panelCount: panels.length,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
    };
  });
  
  console.log('=== METRICS ===');
  console.log(JSON.stringify(metrics, null, 2));
  await page.screenshot({ path: 'qa/visual-parity/screen01-build-20261214/build__3000-1672x941.png', fullPage: false });
  console.log('Screenshot saved to port 3000 capture');
} catch (e) {
  console.log('ERROR on port 3000:', e.message);
}

console.log('=== CONSOLE ERRORS ===', consoleErrors.length);
consoleErrors.forEach(e => console.log(JSON.stringify(e)));
console.log('=== FAILED REQUESTS ===', failedRequests.length);
failedRequests.forEach(f => console.log(JSON.stringify(f)));

await browser.close();
