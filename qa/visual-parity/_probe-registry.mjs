import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'en');
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://127.0.0.1:3311/build', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const launcher = page.getByRole('button', { name: /KNOuX Assistant/ });
console.log('launcher visible', await launcher.isVisible().catch(() => false));
await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'REGISTRY' }).click();
await page.waitForTimeout(900);
const info = await page.evaluate(() => {
  const main = document.querySelector('#main-content');
  const groups = [...document.querySelectorAll('[role="group"]')].map((g) => g.getAttribute('aria-label'));
  return {
    hash: location.hash,
    h1: main?.querySelector('h1')?.textContent,
    groups,
    hasMachine: !!document.querySelector('.dev-machine__orbit'),
    textSample: main?.innerText.slice(0, 260),
  };
});
console.log(JSON.stringify(info, null, 1));
console.log('errors', JSON.stringify(errors));
await page.screenshot({ path: 'qa/visual-parity/_probe-registry.png' });
await browser.close();
