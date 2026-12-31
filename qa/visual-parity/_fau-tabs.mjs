import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = 'http://127.0.0.1:3342';
const outDir = process.argv[2] || 'qa/visual-parity/fau-tabs';
const sizes = (process.argv[3] || '1672x941,1366x768,390x844').split(',').map((s) => s.split('x').map(Number));
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge' });
const report = {};

for (const [width, height] of sizes) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"]', { timeout: 60000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] nav[class*="tabs"] button', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const tabs = await page.$$eval('section[class*="universe"] nav[class*="tabs"] button', (els) => els.map((el) => ({ label: el.textContent.trim(), active: el.getAttribute('aria-current') === 'page' })));
  const key = `${width}x${height}`;
  report[key] = { tabs: [], shots: [] };
  for (let i = 0; i < tabs.length; i += 1) {
    await page.$$eval('section[class*="universe"] nav[class*="tabs"] button', (els, index) => els[index]?.click(), i);
    await page.waitForTimeout(i === 0 ? 600 : 1600);
    if (i === 0) {
      await page.waitForSelector('section[class*="universe"] [class*="mapTools"]', { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(900);
    }
    const label = tabs[i].label.replace(/\s+/g, '-').toLowerCase();
    const file = `${outDir}/${key}-${i + 1}-${label}.png`;
    await page.screenshot({ path: file });
    const data = await page.evaluate(() => {
      const uni = document.querySelector('section[class*="universe"]');
      if (!uni) return null;
      const warp = document.querySelector('.r3-warp');
      const main = document.querySelector('.r3-main');
      const body = document.body;
      const name = (el) => el ? (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).map((c) => c.replace(/^.*__/, '')).join('.') : null;
      const wr = warp.getBoundingClientRect();
      const mr = main.getBoundingClientRect();
      const clipped = [];
      const scrollers = [];
      const tiny = [];
      const all = [...uni.querySelectorAll('*')];
      for (const el of all) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
        const r = el.getBoundingClientRect();
        if (r.width < 6 || r.height < 6) continue;
        const isOwnScroll = el === uni || el.classList.contains('r3-warp');
        if (!isOwnScroll && (r.bottom > wr.bottom + 1 || r.top < wr.top - 1 || r.right > wr.right + 1 || r.left < wr.left - 1)) {
          if (clipped.length < 24) clipped.push({ n: name(el), tag: el.tagName, t: el.textContent.trim().slice(0, 30), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) });
        }
        if (el.scrollHeight - el.clientHeight > 2 && cs.overflowY !== 'visible' && cs.overflowY !== 'clip' && el !== document.documentElement && el !== body) {
          scrollers.push({ n: name(el), tag: el.tagName, sh: el.scrollHeight, ch: el.clientHeight, ovY: cs.overflowY });
        }
        if (el.childElementCount === 0 && el.textContent.trim().length > 0) {
          const fs = parseFloat(cs.fontSize);
          if (fs < 11.5 && tiny.length < 16) tiny.push({ n: name(el), tag: el.tagName, fs, t: el.textContent.trim().slice(0, 24) });
        }
      }
      const horiz = all.filter((el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return r.width > 6 && r.right > innerWidth + 1 && cs.position !== 'fixed' && !el.closest('.r3-sidebar'); }).slice(0, 8).map((el) => ({ n: name(el), right: Math.round(el.getBoundingClientRect().right) }));
      return {
        view: uni.getAttribute('data-view'),
        doc: { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight },
        body: { sw: body.scrollWidth, cw: body.clientWidth },
        warp: { h: Math.round(wr.height), sh: warp.scrollHeight, ch: warp.clientHeight, ovY: getComputedStyle(warp).overflowY, top: Math.round(wr.top), bottom: Math.round(wr.bottom), left: Math.round(wr.left), right: Math.round(wr.right) },
        main: { w: Math.round(mr.width), h: Math.round(mr.height) },
        uni: { h: Math.round(uni.getBoundingClientRect().height), sh: uni.scrollHeight, ch: uni.clientHeight, sw: uni.scrollWidth, cw: uni.clientWidth },
        clipped,
        scrollers,
        tiny,
        horiz,
      };
    });
    report[key].tabs.push(tabs[i]);
    report[key].shots.push({ file, ...data });
  }
  await ctx.close();
}
writeFileSync(`${outDir}/_report.json`, JSON.stringify(report, null, 1));
console.log('done', outDir);
await browser.close();
