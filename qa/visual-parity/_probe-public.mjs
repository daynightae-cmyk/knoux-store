import { chromium } from 'playwright';

const routes = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/work', '/solutions', '/labs'];
const browser = await chromium.launch();
for (const route of routes) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    localStorage.setItem('knoux_seen', '1');
    localStorage.setItem('knoux.sentinel.language', 'ar');
  });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:3311${route}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1800);
  const info = await page.evaluate(() => {
    const name = (el) => el ? (el.getAttribute('class') || el.tagName).slice(0, 50) : null;
    const font = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).fontFamily.slice(0, 80) : null; };
    return {
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.trim().slice(0, 80),
      h1Font: font('h1'),
      bodyFont: getComputedStyle(document.body).fontFamily.slice(0, 70),
      sections: [...document.querySelectorAll('main > section, main > div > section')].slice(0, 12).map((s) => `${name(s)}:${Math.round(s.getBoundingClientRect().height)}`),
      scrollH: document.documentElement.scrollHeight,
    };
  });
  const slug = route === '/' ? 'home' : route.replaceAll('/', '-').replace(/^-/, '');
  console.log(slug, JSON.stringify(info));
  await page.screenshot({ path: `qa/visual-parity/_v3-${slug}.png` });
  await context.close();
}
await browser.close();
