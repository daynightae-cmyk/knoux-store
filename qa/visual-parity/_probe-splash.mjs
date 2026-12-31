import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
await context.addInitScript(() => localStorage.setItem('knoux_seen', '1'));
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
const canvas = await page.locator('#knoux-intro .kx-host canvas.kx-canvas').evaluate((el) => el.getBoundingClientRect().toJSON());
const key = await page.locator('[data-knoux-key="hero"]').evaluate((el) => el.getBoundingClientRect().toJSON());
console.log(JSON.stringify({ canvas, key, centerInKey: canvas.x + canvas.width / 2 >= key.x && canvas.x + canvas.width / 2 <= key.x + key.width, canvasBottom: canvas.bottom, keyBottom: key.bottom }));
await browser.close();
