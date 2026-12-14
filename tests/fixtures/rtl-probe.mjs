import { chromium } from '@playwright/test';

const browser = await chromium.launch();
for (const lang of ['en', 'ar']) {
  const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
  await ctx.addInitScript((l) => {
    try { localStorage.setItem('knoux.build.preview.guide.v1', 'seen'); localStorage.setItem('knoux.sentinel.language', l); } catch { /* noop */ }
  }, lang);
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:3400/build#workspace', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(7000);
  const info = await page.evaluate(() => {
    const frame = document.querySelector('[data-engineering-workspace] iframe[title^="Live preview"]');
    const badge = [...document.querySelectorAll('[class*="runtimeBadge"]')].map((n) => n.textContent);
    const doc = frame?.contentDocument;
    return {
      src: frame?.getAttribute('src'),
      box: frame ? { w: Math.round(frame.getBoundingClientRect().width), h: Math.round(frame.getBoundingClientRect().height) } : null,
      badgeRaw: badge,
      badgeDir: badge.map((_, i) => getComputedStyle(document.querySelectorAll('[class*="runtimeBadge"]')[i]).direction),
      ready: doc?.readyState,
      bodyChildren: doc?.body ? doc.body.children.length : null,
      bodyText: doc?.body ? doc.body.innerText.replace(/\s+/g, ' ').slice(0, 120) : null,
      htmlDir: document.documentElement.dir,
    };
  });
  console.log(lang, JSON.stringify(info, null, 1));
  await ctx.close();
}
await browser.close();
