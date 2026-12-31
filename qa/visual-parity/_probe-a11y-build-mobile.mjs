import { chromium, devices } from 'playwright';
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce', storageState: { cookies: [], origins: [{ origin: 'http://127.0.0.1:3311', localStorage: [{ name: 'knoux.sentinel.language', value: 'en' }, { name: 'knoux_seen', value: '1' }] }] } });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3311/build', { waitUntil: 'domcontentloaded' });
await page.keyboard.press('Tab');
for (let step = 0; step < 14; step += 1) {
  const info = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const s = getComputedStyle(el);
    const chain = [];
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const ns = getComputedStyle(n);
      chain.push(`${n.tagName.toLowerCase()}.${(typeof n.className === 'string' ? n.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.')}${n.hasAttribute('data-region') ? '[dr=' + n.getAttribute('data-region') + ']' : ''} outline=${ns.outlineStyle}/${ns.outlineWidth} shadow=${ns.boxShadow !== 'none' ? 'yes' : 'no'} boundary=${/^(SECTION|ARTICLE|DIALOG|FORM|MAIN|LI)$/.test(n.tagName) || n.hasAttribute('data-region')}`);
      if (/^(SECTION|ARTICLE|DIALOG|FORM|MAIN|LI)$/.test(n.tagName) || n.hasAttribute('data-region')) break;
    }
    const b = el.getBoundingClientRect();
    return { marker: `${el.tagName.toLowerCase()}.${(typeof el.className === 'string' ? el.className : '').trim()}`, id: el.id, name: el.getAttribute('name'), type: el.getAttribute('type'), ph: el.getAttribute('placeholder')?.slice(0, 30), aria: el.getAttribute('aria-label')?.slice(0, 30), rect: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)], outline: `${s.outlineStyle}/${s.outlineWidth}`, shadow: s.boxShadow !== 'none', chain };
  });
  console.log('step', step, JSON.stringify(info));
  await page.keyboard.press('Tab');
}
await ctx.close(); await browser.close();
