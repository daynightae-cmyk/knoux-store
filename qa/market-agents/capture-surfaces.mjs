import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] || 'http://localhost:3400';
const outDir = process.argv[3] || 'K:/Knoux Projects/KNOuX Store/refwork/market-agents-shots';
const width = Number(process.argv[4] || 1672);
const height = Number(process.argv[5] || 941);
mkdirSync(outDir, { recursive: true });

const routes = [
  ['market-home', '/build/market'],
  ['market-catalog', '/build/market/catalog'],
  ['market-library', '/build/market/library'],
  ['market-studio', '/build/market/studio'],
  ['market-remix', '/build/market/remix'],
  ['agents-directory', '/build/agents'],
  ['agents-studio', '/build/agents/studio'],
  ['agents-workflows', '/build/agents/workflows'],
  ['template-detail', '/build/market/templates/saas-launch'],
  ['agent-profile', '/build/agents/director'],
];

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width, height } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });

for (const [name, route] of routes) {
  const before = errors.length;
  const response = await page.goto(base + route, { waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${outDir}/${name}.png` });
  const metrics = await page.evaluate(() => ({
    docW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    docH: document.documentElement.scrollHeight,
    h1: document.querySelectorAll('h1').length,
  }));
  console.log(`${name} status=${response?.status()} ${JSON.stringify(metrics)} errors=${errors.length - before}`);
}

console.log('ERRORS:', JSON.stringify([...new Set(errors)].slice(0, 10), null, 1));
await browser.close();