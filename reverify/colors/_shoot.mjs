/** 0.1 colour-system before/after screenshots (real-GPU Chromium, CDP). */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { LAUNCH, attachLogs } from '../splash/_lib.mjs';

const TAG = process.argv[2] ?? 'before';
const OUT = path.resolve(`reverify/colors/${TAG}`);
const BASE = 'http://127.0.0.1:3342';
const ROUTES = [
  ['home', '/?splash=off'],
  ['build-studio', '/build'],
  ['build-providers', '/build/providers'],
  ['build-free-ai', '/build/free-ai-universe'],
  ['wordpress', '/wordpress'],
  ['solutions', '/solutions'],
];

const dir = await mkdir(OUT, { recursive: true });
const browser = await chromium.launch(LAUNCH);
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
/* Returning visitor: the intro writes knoux_seen='1' only on finish('finished').
   Pre-seeding it makes every route render its real content instead of the film. */
await page.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch {} });
const logs = [];
attachLogs(page, logs);
const cdp = await ctx.newCDPSession(page);

for (const [name, route] of ROUTES) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2600);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  await writeFile(path.join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
  console.log(`shot ${name} <- ${route}`);
}

await writeFile(path.join(OUT, '_meta.json'), JSON.stringify({
  tag: TAG, routes: ROUTES.map(([n, r]) => ({ n, r })),
  viewport: '1672x941', gpu: true, takenAt: new Date().toISOString(),
  consoleIssues: logs.slice(0, 20),
}, null, 2));
await browser.close();
console.log(`DONE ${TAG} -> ${OUT}`);
