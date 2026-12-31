import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
for (const [w,h] of [[1672,941],[1440,900],[1366,768],[1280,800],[1024,768],[390,844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"]', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const sidebar = q('#r3-sidebar'); const warp = q('.r3-warp'); const uni = q('section[class*="universe"]');
    return { sidebar: rect(sidebar), sidebarDisplay: sidebar ? getComputedStyle(sidebar).display : null, warp: rect(warp), uni: rect(uni), header: rect(q('.r3-header')), footer: rect(q('.r3-footer')) };
  });
  console.log(w + 'x' + h, JSON.stringify(r));
  await ctx.close();
}
await browser.close();
