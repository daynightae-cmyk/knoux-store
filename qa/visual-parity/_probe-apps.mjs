import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'en');
});
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build/apps', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);

const info = await page.evaluate(() => {
  const out = [];
  const pick = (label, el) => {
    if (!el) { out.push({ label, missing: true }); return; }
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out.push({
      label,
      top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right),
      h: Math.round(r.height), w: Math.round(r.width),
      display: cs.display, pos: cs.position, ov: cs.overflow, vis: cs.visibility, op: cs.opacity,
      rows: cs.gridTemplateRows !== 'none' ? cs.gridTemplateRows : undefined,
      cols: cs.gridTemplateColumns !== 'none' ? cs.gridTemplateColumns : undefined,
      scrollH: el.scrollHeight, clientH: el.clientHeight,
    });
  };
  const q = (s) => document.querySelector(s);
  pick('stage', q('section.knoux-stage'));
  pick('stage content wrapper', q('.knoux-stage > :not(.knoux-stage__atmosphere)'));
  for (const sel of ['.knoux-stage__hud', '.knoux-stage__body']) pick('cand ' + sel, q(sel));
  const stage = q('section.knoux-stage');
  if (stage) {
    let i = 0;
    for (const child of stage.children) {
      if (child.classList.contains('knoux-stage__atmosphere')) continue;
      pick('stage child ' + (i++) + ' .' + String(child.className).split(' ')[0], child);
      for (const gc of child.children) pick('   gc .' + String(gc.className).split(' ')[0].slice(0, 40), gc);
    }
  }
  const hub = q('[class*="hub_"]') || q('[class*="hub"]');
  const hubMain = q('[class*="hubMain"]');
  pick('hub', hub);
  pick('hubMain', hubMain);
  pick('toolsDrawer', q('details[class*="toolsDrawer"]'));
  pick('orbitStage', q('nav[class*="orbitStage"]'));
  pick('registryPane', q('[class*="registryPane"]'));
  pick('toolbar', q('[class*="toolbar_"]'));
  pick('registryCard', q('[class*="registryCard"]'));
  pick('registryHead', q('[class*="registryHead"]'));
  pick('registryScroll', q('[class*="registryScroll"]'));
  pick('productRows', q('[class*="productRows"]'));
  pick('first productRow', q('[data-product-id]'));
  pick('inspector', q('[class*="inspector"]'));
  pick('rail', q('section[class*="rail"]'));
  const st = q('[data-station], a[class*="station"]');
  pick('station', st);
  if (st) {
    const cs = getComputedStyle(st);
    const r = st.getBoundingClientRect();
    out.push({ stationWidth: cs.width, transform: cs.transform, offsetPath: cs.offsetPath, offsetDistance: cs.offsetDistance, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] });
  }
  return out;
});
for (const i of info) console.log(JSON.stringify(i));

// screenshot
await page.screenshot({ path: 'qa/visual-parity/_probe-apps.png' });
await browser.close();
