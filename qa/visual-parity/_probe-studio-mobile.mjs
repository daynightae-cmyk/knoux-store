import { chromium, devices } from 'playwright';
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce', storageState: { cookies: [], origins: [{ origin: 'http://127.0.0.1:3311', localStorage: [{ name: 'knoux.sentinel.language', value: 'en' }, { name: 'knoux_seen', value: '1' }] }] } });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3311/build');
await page.waitForTimeout(2500);
const views = ['BUILD', 'PREVIEW', 'CODE', 'REGISTRY'];
// Click the PREVIEW workspace tab? Studio is reached through the 'Open Studio' plan-ready action or a direct studio mount: probe via clicking 'PREVIEW' tab
const info = await page.evaluate(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  const studio = document.querySelector('[class*="_studio"]');
  const pane = document.querySelector('[data-region="project-preview"]');
  const tools = document.querySelector('[data-region="studio-tools"]');
  const art = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Artifacts');
  const empty = pane?.querySelector('[class*="_emptyFrame"]');
  return { studio: r(studio), studioScroll: studio ? [studio.scrollHeight, studio.clientHeight] : null, pane: r(pane), paneScroll: pane ? [pane.scrollHeight, pane.clientHeight] : null, empty: r(empty), emptyScroll: empty ? [empty.scrollHeight, empty.clientHeight] : null, tools: r(tools), art: r(art), view: document.querySelector('.r3-views__tab[aria-pressed="true"]')?.textContent };
});
console.log(JSON.stringify(info));
await ctx.close(); await browser.close();
