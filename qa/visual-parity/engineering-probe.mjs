import { chromium } from 'playwright';

const base = process.argv[2] || 'http://localhost:3000';
const route = process.argv[3] || '/build/engineering';
const width = Number(process.argv[4] || 1920);
const height = Number(process.argv[5] || 1080);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(1800);

const data = await page.evaluate(() => {
  const sel = [
    '.dev-cinematic',
    '.dev-shell__stage',
    'main.dev-shell__content',
    '.knoux-stage',
    '.knoux-stage__atmosphere',
    '.knoux-stage__sky',
    '.knoux-stage__title',
    '.knoux-stage__hud',
    '.dev-engineering-banner',
  ];
  const out = {};
  for (const s of sel) {
    const el = document.querySelector(s);
    if (!el) { out[s] = null; continue; }
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out[s] = {
      x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
      pad: cs.padding, margin: cs.margin, maxWidth: cs.maxWidth, display: cs.display,
      bg: cs.backgroundColor, bgImage: cs.backgroundImage.slice(0, 90), overflow: cs.overflow,
    };
  }
  const workspace = document.querySelector('[class*="workspace"]');
  if (workspace) {
    const r = workspace.getBoundingClientRect();
    out.workspace = { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cls: workspace.className };
    const kids = [...workspace.children].map((el) => {
      const b = el.getBoundingClientRect();
      return { cls: el.className, tag: el.tagName, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    });
    out.workspaceKids = kids;
  }
  const grid = document.querySelector('[class*="__grid"], [class*="arena"]');
  if (grid) {
    const b = grid.getBoundingClientRect();
    out.grid = { cls: grid.className, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), cols: getComputedStyle(grid).gridTemplateColumns };
  }
  return out;
});

console.log(JSON.stringify(data, null, 1));
await browser.close();