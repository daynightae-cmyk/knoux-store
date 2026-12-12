import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = process.argv[2] ?? 'http://localhost:3000';
const outDir = process.argv[3] ?? 'K:/Knoux Projects/KNOuX Store/refwork/providers-stage';
const viewport = { width: Number(process.argv[4] ?? 1672), height: Number(process.argv[5] ?? 941) };

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
const page = await context.newPage();
const problems = [];
page.on('pageerror', error => problems.push({ kind: 'pageerror', message: error.message }));
page.on('console', message => { if (message.type() === 'error') problems.push({ kind: 'console', message: message.text() }); });

await page.goto(base + '/build/providers', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(1200);
await page.addStyleTag({ content: '*,*::before,*::after{caret-color:transparent!important;animation-play-state:paused!important;transition:none!important}' });

await page.getByRole('button', { name: 'Add Provider' }).first().click();
await page.locator('[data-provider-view="catalog"]').waitFor({ state: 'visible', timeout: 15000 });
await page.waitForTimeout(600);
await page.screenshot({ path: join(outDir, `catalog-${viewport.width}x${viewport.height}.png`) });
const catalogInfo = await page.evaluate(() => ({
  entries: document.querySelectorAll('nav[aria-label="Provider catalog"] button').length,
  firstNames: Array.from(document.querySelectorAll('nav[aria-label="Provider catalog"] button strong')).slice(0, 6).map(el => el.textContent),
  lastNames: Array.from(document.querySelectorAll('nav[aria-label="Provider catalog"] button strong')).slice(-4).map(el => el.textContent),
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  overflowY: document.documentElement.scrollHeight - document.documentElement.clientHeight,
}));

await page.getByRole('button', { name: /^Open OpenAI/ }).click();
await page.locator('[data-provider-view="profile"]').waitFor({ state: 'visible', timeout: 15000 });
await page.waitForTimeout(600);
await page.screenshot({ path: join(outDir, `profile-${viewport.width}x${viewport.height}.png`) });
const profileInfo = await page.evaluate(() => ({
  h1: document.querySelector('h1')?.textContent ?? null,
  sections: Array.from(document.querySelectorAll('nav[aria-label$="profile sections"] button')).map(el => el.textContent),
  actions: Array.from(document.querySelectorAll('[class$="__profileActions"] button')).map(el => el.textContent),
  facts: Array.from(document.querySelectorAll('[class$="__facts"] dt')).map(el => el.textContent),
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  overflowY: document.documentElement.scrollHeight - document.documentElement.clientHeight,
}));

console.log(JSON.stringify({ catalogInfo, profileInfo, problems }, null, 2));
await browser.close();
