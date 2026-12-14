import { chromium } from '@playwright/test';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1672, height: 941 } });
const page = await context.newPage();

const consoleErrors = [];
const failedRequests = [];
page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push({ text: msg.text(), location: msg.location() }); });
page.on('pageerror', err => consoleErrors.push({ text: err.message, location: {} }));
page.on('requestfailed', req => failedRequests.push({ url: req.url(), failure: req.failure()?.errorText }));

await page.goto('http://127.0.0.1:3450/build', { waitUntil: 'domcontentloaded' });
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
    sidebarClass: sidebar ? sidebar.className : null,
    panelCount: panels.length,
    bodyOverflow: document.body.style.overflow,
    htmlOverflow: document.documentElement.style.overflow,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    scrollHeight: document.documentElement.scrollHeight,
    clientHeight: document.documentElement.clientHeight,
  };
});

await browser.close();

console.log('=== METRICS ===');
console.log(JSON.stringify(metrics, null, 2));
console.log('=== CONSOLE ERRORS ===', consoleErrors.length);
consoleErrors.forEach(e => console.log(JSON.stringify(e)));
console.log('=== FAILED REQUESTS ===', failedRequests.length);
failedRequests.forEach(f => console.log(JSON.stringify(f)));
