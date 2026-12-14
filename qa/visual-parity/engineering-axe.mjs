import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base = process.argv[2] || 'http://localhost:3000';
const route = process.argv[3] || '/build/engineering';
const width = Number(process.argv[4] || 1440);
const height = Number(process.argv[5] || 900);

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width, height } });
const page = await context.newPage();
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(1500);
const results = await new AxeBuilder({ page })
  .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
  .analyze();
const blocking = results.violations.filter((v) => ['critical', 'serious'].includes(v.impact ?? 'none'));
console.log('BLOCKING:', blocking.length);
for (const v of blocking) {
  console.log(`- ${v.id} (${v.impact}) x${v.nodes.length}: ${v.help}`);
  for (const n of v.nodes.slice(0, 4)) console.log('   ', n.target.join(' '), '::', (n.failureSummary || '').split('\n').slice(0, 3).join(' | '));
}
await browser.close();