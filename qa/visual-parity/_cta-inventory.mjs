// Inventory visible actions per Build destination: buttons, links, their text/size/position.
// Usage: node qa/visual-parity/_cta-inventory.mjs
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const ROUTES = [
  ['d02-engineering', '/build/engineering'],
  ['d03-pipeline', '/build/pipeline'],
  ['d04-apps', '/build/apps'],
  ['d05-services', '/build/services'],
  ['d06-deployments', '/build/deployments'],
  ['d07-docs', '/build/docs'],
  ['d08-terminal', '/build/terminal'],
  ['d09-powershell', '/build/powershell'],
  ['d10-providers', '/build/providers'],
  ['d11-free-ai-universe', '/build/free-ai-universe'],
  ['d12-models', '/build/ai/models'],
  ['d13-model-routing', '/build/ai/router'],
  ['d14-proof-lab', '/build/proof-lab'],
  ['d15-settings', '/build/settings'],
  ['d16-market', '/build/market'],
  ['d17-agents', '/build/agents'],
];
mkdirSync('qa/visual-parity/r4-cta', { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce', locale: 'en-US' });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('knoux.sentinel.language', 'en');
    sessionStorage.setItem('knoux-splash-seen', '1');
    sessionStorage.setItem('knoux-build-boot', '1');
  } catch {}
});
const report = {};
for (const [name, path] of ROUTES) {
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:3337' + path, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForFunction(() => !document.querySelector('.r3-main-loading'), { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2000);
  const actions = await page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05;
    };
    const items = [];
    for (const el of document.querySelectorAll('main button, main a[href], main [role="button"], main [role="tab"], main input[type="submit"]')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      const text = (el.textContent || el.getAttribute('aria-label') || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 70);
      if (!text) continue;
      items.push({
        tag: el.tagName.toLowerCase(),
        text,
        disabled: el.disabled || el.getAttribute('aria-disabled') === 'true',
        primaryAttr: el.hasAttribute('data-primary-cta'),
        w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y),
        cls: typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '',
      });
    }
    return items;
  });
  // Heuristic ranking: top-of-page, reasonably large, not a nav/tab, real verb.
  report[name] = actions;
  console.log(`\n=== ${name} (${actions.length} actions) ===`);
  for (const a of actions.slice(0, 18)) console.log(`  ${a.tag}${a.primaryAttr ? '[CTA]' : ''} ${a.w}x${a.h} @${a.x},${a.y} ${a.disabled ? 'DISABLED ' : ''}${JSON.stringify(a.text)}`);
  await page.close();
}
writeFileSync('qa/visual-parity/r4-cta/inventory.json', JSON.stringify(report, null, 2));
await browser.close();