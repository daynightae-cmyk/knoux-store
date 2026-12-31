/* Probe: what does the browser context actually see from the build APIs? */
import { chromium } from 'playwright';
const base = process.env.KX_BASE || 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: process.env.KX_CHANNEL || undefined }).catch(async () => {
  for (const ch of ['msedge', 'chrome']) { const b = await chromium.launch({ channel: ch }).catch(() => null); if (b) return b; }
  return chromium.launch();
});
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const page = await ctx.newPage();
await page.goto(base + '/build/engineering', { waitUntil: 'domcontentloaded', timeout: 60000 });
const out = await page.evaluate(async () => {
  const urls = ['/api/build/environment', '/api/build/git', '/api/build/project'];
  const rows = [];
  for (const u of urls) {
    const t = Date.now();
    try {
      const r = await fetch(u, { cache: 'no-store' });
      const body = (await r.text()).slice(0, 120);
      rows.push({ u, ms: Date.now() - t, status: r.status, body });
    } catch (e) { rows.push({ u, ms: Date.now() - t, error: String(e) }); }
  }
  return rows;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();