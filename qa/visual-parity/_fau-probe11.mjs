import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
for (const [w,h] of [[1366,768],[1440,900],[1181,800]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] [class*="heroBand"]', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const uni = document.querySelector('section[class*="universe"]');
    const names = [...uni.querySelectorAll('ul[class*="directoryList"] > li > button [class*="directoryName"]')].map((el) => ({ t: el.textContent, need: Math.ceil(el.scrollWidth - el.clientWidth), w: Math.round(el.getBoundingClientRect().width) }));
    const evItems = [...uni.querySelectorAll('[class*="evidenceSection"] > ul[class*="activityList"] > li')].map((li) => { const s = li.querySelector('strong'); const a = li.querySelector('a'); const m = li.querySelector('[class*="activityMeta"]'); return { n: s.textContent, over: Math.ceil(s.scrollWidth - s.clientWidth), sw: Math.round(s.scrollWidth), date: Math.round(a.getBoundingClientRect().width), meta: Math.round(m.getBoundingClientRect().width) }; });
    const probes = [...uni.querySelectorAll('[class*="evidenceProbe"] li')].map((li) => { const s = li.querySelector('strong'); const a = li.querySelector('a'); return { n: s.textContent, sw: Math.round(s.scrollWidth), date: Math.round(a.getBoundingClientRect().width), h: Math.round(li.getBoundingClientRect().height) }; });
    return { names: names.filter((n) => n.need > 0 || n.t.length > 22), maxNameW: Math.max(...names.map((n) => n.w + n.need)), evItems, probes };
  });
  console.log('=== ' + w + 'x' + h + '\n' + JSON.stringify(r));
  await ctx.close();
}
await browser.close();
