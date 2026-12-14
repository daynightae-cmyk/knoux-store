// Temporary probe (qa/visual-parity is excluded from every gate).
// Purpose: compare axe results for one route between the running preview build
// (pre-merge) and the merged verification build, so a failure can be attributed.
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base = process.argv[2] ?? 'http://127.0.0.1:3450';
const route = process.argv[3] ?? '/build/engineering';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
await page.goto(base + route, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);

const results = await new AxeBuilder({ page })
  .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
  .analyze();

const blocking = results.violations.filter((v) => ['critical', 'serious'].includes(v.impact ?? ''));
console.log(JSON.stringify({
  base,
  route,
  blocking: blocking.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => ({ target: n.target, html: n.html.slice(0, 160) })),
  })),
}, null, 2));

await browser.close();