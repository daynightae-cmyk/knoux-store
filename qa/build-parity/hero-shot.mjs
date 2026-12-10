import { chromium } from 'playwright';

const base = process.env.KNOUX_SHOT_URL ?? 'http://127.0.0.1:3311/build';
const out = process.env.KNOUX_SHOT_DIR ?? 'D:/Temp/opencode';

const browser = await chromium.launch();

async function shot(name, width, height, opts = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: opts.reduced ? 'reduce' : 'no-preference',
    hasTouch: !!opts.touch,
    isMobile: !!opts.touch,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(opts.wait ?? 3200);
  if (opts.pointer) {
    await page.mouse.move(opts.pointer.x, opts.pointer.y, { steps: 14 });
    await page.waitForTimeout(900);
  }
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: false });
  if (opts.fullPage) await page.screenshot({ path: `${out}/${name}-full.png`, fullPage: true });
  const metrics = await page.evaluate(() => {
    const scene = document.querySelector('[data-scene="build-hero"]');
    const canvas = scene?.querySelector('canvas');
    const heading = scene?.querySelector('h1');
    const rack = document.querySelector('nav[aria-label="Build destinations"]');
    const status = document.querySelector('[data-build-status-bar]');
    const r = (el) => el ? el.getBoundingClientRect().toJSON() : null;
    const rect = canvas?.getBoundingClientRect();
    return {
      canvas: canvas ? { attrW: canvas.width, attrH: canvas.height, cssW: rect.width, cssH: rect.height, r: r(canvas) } : null,
      heading: heading ? { text: heading.textContent, r: r(heading), visible: !!(heading.offsetWidth || heading.offsetHeight) } : null,
      rack: rack ? { links: rack.querySelectorAll('a').length, r: r(rack) } : null,
      status: status ? r(status) : null,
      scroll: { w: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight },
      anims: scene ? scene.getAnimations({ subtree: true }).length : -1,
      title: document.title,
    };
  });
  console.log(name, JSON.stringify(metrics));
  if (errors.length) console.log(name, 'ERRORS', JSON.stringify(errors.slice(0, 8)));
  await context.close();
}

await shot('v2-desktop', 1440, 900, { pointer: { x: 980, y: 420 } });
await shot('v2-desktop-1280', 1280, 720, { pointer: { x: 900, y: 360 } });
await shot('v2-mobile', 390, 844, { touch: true, fullPage: true });
await shot('v2-reduced', 1440, 900, { reduced: true });
await browser.close();
