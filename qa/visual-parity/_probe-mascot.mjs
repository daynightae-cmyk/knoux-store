import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'ar');
});
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => Boolean(window.__kxMascot), undefined, { timeout: 30000 });
await page.evaluate(() => {
  window.__kxMascot.emit({ type: 'gen.started', runId: 'probe' });
  window.__kxMascot.emit({ type: 'gen.failed', runId: 'probe', failure: { kind: 'typecheck', code: 'TS2322', file: 'src/Hub.tsx', line: 42, message: 'Type mismatch', attempt: 1 } });
});
await page.waitForTimeout(600);
const out = await page.evaluate(() => ({
  rigs: [...document.querySelectorAll('[data-kx-mascot]')].map((el) => {
    const r = el.getBoundingClientRect();
    return {
      cls: String(el.className).slice(0, 40),
      parent: String(el.parentElement?.className ?? '').slice(0, 40),
      rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
      svg: el.querySelector('svg')?.getAttribute('data-pose') ?? null,
      bubbles: [...el.querySelectorAll('[data-part="bubble"]')].map((b) => ({ text: (b.textContent ?? '').trim().slice(0, 70), disp: getComputedStyle(b).display })),
    };
  }),
  allBubbles: [...document.querySelectorAll('[data-part="bubble"]')].map((b) => ({ attrs: [...b.attributes].map((a) => `${a.name}=${a.value}`).join(' ').slice(0, 160), text: (b.textContent ?? '').trim().slice(0, 70) })),
}));
console.log(JSON.stringify(out, null, 1));
await browser.close();
