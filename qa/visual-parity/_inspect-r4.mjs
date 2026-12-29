// R4 inspection: screenshots + scroll/overflow metrics + R3 component presence probes.
// Usage: node qa/visual-parity/_inspect-r4.mjs [outTag]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const tag = process.argv[2] || 'r4';
const outDir = `qa/visual-parity/${tag}`;
mkdirSync(outDir, { recursive: true });

const VIEWPORTS = [
  { name: 'desktop', width: 1672, height: 941 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

const ROUTES = [
  { name: 'hub', path: '/build' },
  { name: 'engineering', path: '/build/engineering' },
  { name: 'workspace', path: '/build#workspace' },
];

const PROBES = `[data-living-sigil]`;
const browser = await chromium.launch();

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    reducedMotion: 'reduce',
    deviceScaleFactor: 1,
  });
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem('knoux-splash-seen', '1');
      sessionStorage.setItem('knoux-build-boot', '1');
    } catch {}
  });

  for (const route of ROUTES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
    await page.goto('http://127.0.0.1:3337' + route.path, { waitUntil: 'networkidle', timeout: 90000 }).catch((e) => errors.push('goto: ' + e.message.slice(0, 120)));
    await page.waitForTimeout(2500);
    const shot = `${outDir}/${route.name}-${vp.name}.png`;
    await page.screenshot({ path: shot });
    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const overflowing = [];
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const oyv = el.scrollHeight - el.clientHeight;
        const oxv = el.scrollWidth - el.clientWidth;
        const canScrollY = oyv > 2 && ['auto', 'scroll'].includes(cs.overflowY);
        const canScrollX = oxv > 2 && ['auto', 'scroll'].includes(cs.overflowX);
        const clippedY = oyv > 2 && cs.overflowY === 'hidden' && el.clientHeight > 40;
        const clippedX = oxv > 2 && cs.overflowX === 'hidden' && el.clientWidth > 40;
        if (canScrollY || canScrollX || clippedY || clippedX) {
          overflowing.push({
            sel: (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : el.tagName.toLowerCase()) + (el.id ? '#' + el.id : ''),
            dy: oyv, dx: oxv,
            kind: canScrollY ? 'scrollY' : canScrollX ? 'scrollX' : clippedY ? 'clipY' : 'clipX',
          });
        }
        if (overflowing.length > 25) break;
      }
      const q = (s) => document.querySelectorAll(s).length;
      return {
        docScrollY: doc.scrollHeight - window.innerHeight,
        docScrollX: doc.scrollWidth - window.innerWidth,
        bodyScrollY: document.body.scrollHeight - window.innerHeight,
        sigils: q('[data-living-sigil]'),
        sigilContexts: [...document.querySelectorAll('[data-living-sigil]')].map((e) => e.getAttribute('data-context')),
        warp: q('.sigil-warp'),
        conduit: q('[data-region="lumen-conduit"]'),
        flow: q('[data-region="lumen-flow"]'),
        mascot: q('[data-mascot], .knoux-mascot, svg[data-mascot]'),
        sidebar: q('.r3-sidebar, aside'),
        stage: q('.knoux-stage'),
        mainContent: q('#main-content'),
        r3Main: q('.r3-main'),
        overflowCount: overflowing.length,
        overflowing: overflowing.slice(0, 12),
      };
    });
    console.log(`${route.name}@${vp.name}`, JSON.stringify({ ...metrics, errors: errors.slice(0, 3) }));
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log('DONE ->', outDir);