/**
 * Owner-curation QA capture.
 *
 * Renders the running app with Playwright and saves screenshots + a JSON
 * receipt (HTTP status, horizontal overflow, h1, console errors, broken
 * images). It never asserts a visual PASS by itself: the images are the
 * evidence a human reads against the reference.
 *
 * Usage: node qa/owner-curation/capture.mjs [baseUrl] [outDir]
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:3111';
const outDir = process.argv[3] ?? 'qa/owner-curation/runtime';
const viewports = [
  { name: '1920', width: 1920, height: 1080 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1024', width: 1024, height: 768 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
  { name: '360', width: 360, height: 800 },
];
const routes = [
  { id: 'build', path: '/build', settle: 9000 },
  { id: 'build-platform', path: '/build/platform', settle: 7000 },
  { id: 'build-workspace', path: '/build#workspace', settle: 9000 },
  { id: 'build-apps', path: '/build/apps', settle: 7000 },
  { id: 'build-providers', path: '/build/providers', settle: 8000 },
  { id: 'build-ai-models', path: '/build/ai/models', settle: 7000 },
  { id: 'build-deployments', path: '/build/deployments', settle: 6000 },
  { id: 'wordpress', path: '/wordpress', settle: 7000 },
  { id: 'wordpress-studio', path: '/wordpress#studio', settle: 8000 },
  { id: 'wordpress-plugins', path: '/wordpress#plugins', settle: 8000 },
  { id: 'growth', path: '/growth', settle: 6000 },
  { id: 'command-campaigns', path: '/command/campaigns', settle: 7000 },
  { id: 'creative', path: '/creative', settle: 6000 },
  { id: 'web', path: '/web', settle: 6000 },
  { id: 'products', path: '/products', settle: 6000 },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const report = { generatedAt: new Date().toISOString(), base, shots: [] };

for (const viewport of viewports) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text().slice(0, 240)); });
  page.on('pageerror', (error) => errors.push(String(error).slice(0, 240)));

  for (const route of routes) {
    errors.length = 0;
    const receipt = { viewport: viewport.name, route: route.path, id: route.id, console: [] };
    try {
      const response = await page.goto(base + route.path, { waitUntil: 'domcontentloaded', timeout: 180000 });
      receipt.status = response?.status() ?? null;
      await page.waitForTimeout(route.settle);
      const dom = await page.evaluate(() => {
        const root = document.documentElement;
        const brokenImages = [...document.images].filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.currentSrc || image.src).slice(0, 6);
        const dialog = document.querySelector('dialog[open]');
        return {
          title: document.title,
          h1: document.querySelector('h1')?.textContent?.trim().slice(0, 120) ?? null,
          scrollWidth: root.scrollWidth,
          clientWidth: root.clientWidth,
          overflow: root.scrollWidth - root.clientWidth,
          bodyScrollTop: document.scrollingElement?.scrollTop ?? 0,
          dialogOpen: dialog ? dialog.id || dialog.getAttribute('aria-label') || 'unnamed' : null,
          brokenImages,
        };
      });
      Object.assign(receipt, dom);
      receipt.console = errors.slice(0, 8);
      const file = `${viewport.name}-${route.id}.png`;
      await page.screenshot({ path: path.join(outDir, file) });
      receipt.screenshot = path.relative(process.cwd(), path.join(outDir, file)).replaceAll('\\', '/');
      console.log(viewport.name.padEnd(5), route.id.padEnd(20), receipt.status, 'overflow=' + receipt.overflow, receipt.dialogOpen ? 'dialog=' + receipt.dialogOpen : '', receipt.h1 ? '' : 'NO-H1');
    } catch (error) {
      receipt.error = error instanceof Error ? error.message.slice(0, 300) : String(error).slice(0, 300);
      console.log(viewport.name.padEnd(5), route.id.padEnd(20), 'FAILED', receipt.error);
    }
    report.shots.push(receipt);
  }
  await context.close();
}

await writeFile(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
await browser.close();
console.log('\nwrote', path.join(outDir, 'report.json'));
