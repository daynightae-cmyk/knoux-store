import { chromium } from 'playwright';

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
await p.goto('http://localhost:3400/build/market', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(3000);
const r = await p.evaluate(() => {
  const g = (s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const b = e.getBoundingClientRect();
    return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)];
  };
  return {
    top: g('.dev-shell__top'),
    rail: g('#dev-sidebar'),
    foot: g('footer.dev-status-rail'),
    mast: g('[class*="masthead"]'),
    stage: g('.knoux-stage'),
    content: g('.dev-shell__content'),
    hud: g('.knoux-stage__hud'),
    route: g('[class*="route"]'),
  };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
