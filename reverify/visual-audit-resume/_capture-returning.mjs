import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, args: ['--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
// Seed returning-visitor flag so the splash is skipped
await page.addInitScript(() => { localStorage.setItem('knoux_seen', '1'); });
await page.goto('http://127.0.0.1:3342/build', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
const png = await page.screenshot({ fullPage: false });
await writeFile('reverify/visual-audit-resume/hub-1440x900-returning.png', png);
console.log('captured hub-1440x900-returning.png');
await browser.close();
