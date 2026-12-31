import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForSelector('section[class*="universe"] nav[class*="tabs"] button', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2000);
const tabs = await page.$$eval('section[class*="universe"] nav[class*="tabs"] button', (els) => els.map((el) => el.textContent.trim()));
for (let i = 1; i < tabs.length; i++) {
  await page.$$eval('section[class*="universe"] nav[class*="tabs"] button', (els, index) => els[index]?.click(), i);
  await page.waitForTimeout(1300);
  const tree = await page.evaluate(() => {
    const uni = document.querySelector('section[class*="universe"]');
    const stack = uni.querySelector(':scope > div[class*="stack"], :scope > [class*="stack"]') || uni.querySelector('[class*="stack"]');
    const short = (el) => (el.getAttribute('class') || '').split(/\s+/).map((c) => c.replace(/^.*__\w+__/, '')).filter(Boolean)[0] || el.tagName;
    const out = [];
    const walk = (el, d) => {
      if (d > 4) return;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none') return;
      const kids = [...el.children].filter((c) => c.getBoundingClientRect().width > 4);
      out.push('  '.repeat(d) + short(el) + ' ' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + (el.children.length > 3 && !kids.length ? ' [' + el.children.length + ']' : ''));
      for (const k of kids.slice(0, 8)) walk(k, d + 1);
    };
    walk(stack, 0);
    return { view: uni.getAttribute('data-view'), rows: out.slice(0, 46), sh: stack.scrollHeight, ch: stack.clientHeight };
  });
  console.log('#### ' + i + ' ' + tree.view + ' stack ' + tree.ch + '/' + tree.sh + '\n' + tree.rows.join('\n'));
}
await browser.close();
