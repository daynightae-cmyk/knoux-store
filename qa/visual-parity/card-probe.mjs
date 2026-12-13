import { chromium } from 'playwright';

// Read the computed border colour, glow and accent of the repeated cards on a
// route, so a "looks the same" claim can be checked against real values.

const base = process.argv[2] || 'http://localhost:3400';
const route = process.argv[3] || '/build/market';
const sel = process.argv[4] || 'a[class*="card"]';
const n = Number(process.argv[5] || 6);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForLoadState('load', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(1500);

const out = await page.evaluate(([s, count]) => {
  const els = [...document.querySelectorAll(s)]
    .filter((el) => String(el.className).split(' ').some((c) => /(^|_)card$/.test(c)))
    .slice(0, count);
  return els.map((el) => {
    const cs = getComputedStyle(el);
    return {
      cls: el.className.split(' ').slice(0, 2).join(' '),
      border: cs.borderTopColor,
      shadow: cs.boxShadow.slice(0, 90),
      bg: cs.backgroundImage.slice(0, 40),
    };
  });
}, [sel, n]);

console.log(`route ${route} · ${sel}`);
for (const r of out) console.log(`  cls=${r.cls} | border=${r.border} | shadow=${r.shadow} | bg=${r.bg}`);
await browser.close();