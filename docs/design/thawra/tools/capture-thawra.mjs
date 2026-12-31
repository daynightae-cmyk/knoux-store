// Captures the evidence for the three ثورة الصفحات prototypes:
//  - four story frames per page (1440x900) from real interactions,
//  - redesigned mobile frames (390x844),
//  - error / empty / reduced-motion states,
//  - DOM audit (console errors, zero-scroll, <12px text, broken images),
//  - shadow test (luminance threshold of the arrival frame).
// Output: docs/design/thawra/<page>/{story,mobile,states,shadow-test.png} + _evidence/audit.json
//
// Run: node docs/design/thawra/tools/capture-thawra.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const base = path.resolve(root, '..', '..', '..');
const require = createRequire(pathToFileURL(path.join(base, 'package.json')));
const { chromium } = require('playwright');

const PAGES = {
  themes: {
    dir: '01_themes_street',
    shadowThreshold: 0.3,
  },
  plugins: {
    dir: '02_plugins_patchbay',
    shadowThreshold: 0.32,
  },
  creativity: {
    dir: '03_creativity_shadow',
    shadowThreshold: 0.4,
  },
};

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const audit = { generatedAt: new Date().toISOString(), pages: {} };

function ensureDirs(pageDir) {
  for (const sub of ['story', 'mobile', 'states']) fs.mkdirSync(path.join(root, pageDir, sub), { recursive: true });
}

async function openPage(browser, url, viewport, contextOptions = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, ...contextOptions });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push('pageerror: ' + String(error)));
  page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  return { context, page, errors };
}

async function shot(page, pageDir, rel) {
  const out = path.join(root, pageDir, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out });
  return path.relative(root, out).replace(/\\/g, '/');
}

async function auditPage(page) {
  return page.evaluate(() => {
    const small = [];
    const off = [];
    for (const el of document.querySelectorAll('body *')) {
      const text = (el.innerText || el.textContent || '').trim();
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0 || r.width < 1 || r.height < 1) continue;
      const px = parseFloat(cs.fontSize);
      if (text && Number.isFinite(px) && px < 12) {
        small.push({ px: Math.round(px * 10) / 10, tag: el.tagName, cls: typeof el.className === 'string' ? el.className.split(' ')[0] : '', text: text.slice(0, 44) });
      }
      if (el.closest('#street, svg, [hidden]') || el.closest('[aria-hidden="true"]')) continue;
      if (r.right > innerWidth + 1.5 || r.left < -1.5) {
        off.push({ tag: el.tagName, cls: typeof el.className === 'string' ? el.className.split(' ')[0] : '', left: +r.left.toFixed(1), right: +r.right.toFixed(1) });
      }
    }
    const imgs = [...document.images].map((img) => ({ ok: img.complete && img.naturalWidth > 0, src: img.getAttribute('src') }));
    return {
      title: document.title,
      viewport: [innerWidth, innerHeight],
      scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      zeroScroll: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight,
      smallTextCount: small.length,
      smallTextSample: small.slice(0, 8),
      escapedCount: off.length,
      escapedSample: off.slice(0, 8),
      images: imgs.filter((i) => i.ok).length + '/' + imgs.length,
      brokenImages: imgs.filter((i) => !i.ok).map((i) => i.src),
    };
  });
}

async function shadowFrom(page, srcPng, outPng, threshold) {
  const dataUrl = 'data:image/png;base64,' + fs.readFileSync(srcPng).toString('base64');
  const result = await page.evaluate(async ({ dataUrl, threshold }) => {
    const img = new Image();
    img.src = dataUrl;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width; canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = frame.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      const v = l > threshold ? 0 : 255;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    ctx.putImageData(frame, 0, 0);
    return canvas.toDataURL('image/png');
  }, { dataUrl, threshold });
  fs.writeFileSync(outPng, Buffer.from(result.split(',')[1], 'base64'));
}

/* ------------------------------------------------------------------ themes */
async function captureThemes(browser) {
  const dir = PAGES.themes.dir;
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  // walk by dragging the street, then hover a window (knock tag appears)
  await page.mouse.move(760, 812);
  await page.mouse.down();
  await page.mouse.move(760 - 444 * 3, 812, { steps: 24 });
  await page.mouse.up();
  await page.waitForTimeout(600);
  const target = page.locator('.shop[data-slug="astra"] .window');
  await target.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await target.hover();
  await page.waitForTimeout(500);
  entry.frames.push(await shot(page, dir, 'story/02-touch.png'));

  // knock and enter
  await target.click();
  await page.waitForTimeout(900);
  entry.frames.push(await shot(page, dir, 'story/03-enter.png'));

  // close, walk to the old shop (real oldest last_updated in the snapshot)
  await page.keyboard.press('Escape');
  await page.waitForTimeout(350);
  await page.evaluate(() => document.querySelectorAll('.shop')[11].scrollIntoView({ inline: 'center', block: 'nearest' }));
  await page.waitForTimeout(500);
  await page.locator('.window[data-index="11"]').click();
  await page.waitForTimeout(900);
  entry.frames.push(await shot(page, dir, 'story/04-old-shop.png'));
  entry.interior = await page.evaluate(() => ({
    name: document.getElementById('room-name').textContent,
    updated: document.getElementById('d-updated').textContent,
    age: document.getElementById('d-age').textContent,
    light: document.getElementById('d-light').textContent,
    cta: document.getElementById('room-cta').getAttribute('href'),
  }));
  entry.desktopErrors = d.errors;
  await d.context.close();

  // mobile, designed anew
  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-alley.png'));
  await m.page.locator('.window[data-index="0"]').click();
  await m.page.waitForTimeout(850);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-interior.png'));
  await m.page.keyboard.press('Escape');
  await m.page.waitForTimeout(300);
  await m.page.evaluate(() => { const s = document.querySelectorAll('.shop')[11]; document.getElementById('street').scrollTop = s.offsetTop; });
  await m.page.waitForTimeout(600);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-old-shop.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  // states
  for (const state of ['error', 'empty']) {
    const s = await openPage(browser, url + '?state=' + state, DESKTOP);
    entry.states[state] = await shot(s.page, dir, `states/${state}-1440x900.png`);
    entry.states[state + 'Errors'] = s.errors;
    await s.context.close();
  }

  // reduced motion
  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.window[data-index="0"]').click();
  await r.page.waitForTimeout(500);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionOpened = await r.page.evaluate(() => document.getElementById('interior').hidden === false);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  // shadow test
  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), PAGES.themes.shadowThreshold);
  await scratch.context().close();
  return entry;
}

/* ----------------------------------------------------------------- plugins */
async function capturePlugins(browser) {
  const dir = PAGES.plugins.dir;
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  // start dragging a cable from Elementor to the site hub, pause over the hub
  const sock = await page.locator('.jack[data-slug="elementor"] .socket').boundingBox();
  const hub = await page.locator('#hub').boundingBox();
  await page.mouse.move(sock.x + sock.width / 2, sock.y + sock.height / 2);
  await page.mouse.down();
  await page.mouse.move(sock.x + 70, sock.y + 40, { steps: 6 });
  await page.mouse.move(hub.x + hub.width / 2, hub.y + hub.height / 2, { steps: 18 });
  await page.waitForTimeout(300);
  entry.frames.push(await shot(page, dir, 'story/02-cable.png'));

  // release, connect by keyboard and by click
  await page.mouse.up();
  await page.waitForTimeout(350);
  await page.locator('.jack[data-slug="wordpress-seo"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  await page.locator('.jack[data-slug="woocommerce"]').click();
  await page.waitForTimeout(800);
  entry.frames.push(await shot(page, dir, 'story/03-connected.png'));

  // clear, connect the one legacy-tested plugin and focus it (real readout)
  await page.locator('#clear-all').click();
  await page.waitForTimeout(300);
  await page.locator('.jack[data-slug="elementor"]').click();
  await page.waitForTimeout(200);
  await page.locator('.jack[data-slug="classic-editor"]').click();
  await page.waitForTimeout(200);
  await page.locator('.jack[data-slug="classic-editor"]').focus();
  await page.waitForTimeout(700);
  entry.frames.push(await shot(page, dir, 'story/04-legacy.png'));
  entry.connected = await page.evaluate(() => ({
    count: document.getElementById('hub-count').textContent,
    connected: [...document.querySelectorAll('.jack.connected')].map((j) => j.dataset.slug),
    readout: document.getElementById('readout-main').textContent,
    meta: document.getElementById('readout-meta').textContent,
  }));
  entry.desktopErrors = d.errors;
  await d.context.close();

  // mobile
  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-rack.png'));
  await m.page.locator('.jack[data-slug="elementor"]').click();
  await m.page.waitForTimeout(850);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-connected.png'));
  await m.page.evaluate(() => document.getElementById('stage').scrollTo({ top: 420 }));
  await m.page.waitForTimeout(500);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-rack-scrolled.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  for (const state of ['error', 'empty']) {
    const s = await openPage(browser, url + '?state=' + state, DESKTOP);
    entry.states[state] = await shot(s.page, dir, `states/${state}-1440x900.png`);
    entry.states[state + 'Errors'] = s.errors;
    await s.context.close();
  }

  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.jack[data-slug="elementor"]').click();
  await r.page.waitForTimeout(400);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionConnected = await r.page.evaluate(() => document.getElementById('hub-count').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), PAGES.plugins.shadowThreshold);
  await scratch.context().close();
  return entry;
}

/* -------------------------------------------------------------- creativity */
async function captureCreativity(browser) {
  const dir = PAGES.creativity.dir;
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  // drag the lamp between shadows: hold mid-morph
  const lamp = await page.locator('#lamp').boundingBox();
  const rig = await page.locator('#rig').boundingBox();
  const railX = (t) => rig.x + rig.width * (0.90 - 0.80 * (t / 7));
  await page.mouse.move(lamp.x + lamp.width / 2, lamp.y + lamp.height / 2);
  await page.mouse.down();
  await page.mouse.move(railX(1.6), rig.y + rig.height * 0.4, { steps: 10 });
  await page.mouse.move(railX(2.45), rig.y + rig.height * 0.4, { steps: 10 });
  await page.waitForTimeout(250);
  entry.frames.push(await shot(page, dir, 'story/02-turn.png'));
  await page.mouse.move(railX(3), rig.y + rig.height * 0.4, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(1000);
  entry.frames.push(await shot(page, dir, 'story/03-campaign.png'));

  // jump to Motion by clicking its stop, then to Presentation
  await page.evaluate(() => document.querySelectorAll('#stops .stop')[5].click());
  await page.waitForTimeout(1000);
  entry.frames.push(await shot(page, dir, 'story/04-motion.png'));
  entry.desktopState = await page.evaluate(() => ({
    code: document.getElementById('pl-code').textContent,
    title: document.getElementById('pl-title').textContent,
    en: document.getElementById('pl-en').textContent,
    link: document.getElementById('pl-link').getAttribute('href'),
    valueText: document.getElementById('rail-knob').getAttribute('aria-valuetext'),
  }));
  entry.desktopErrors = d.errors;
  await d.context.close();

  // mobile
  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-wall.png'));
  await m.page.evaluate(() => document.querySelectorAll('#stops .stop')[5].click());
  await m.page.waitForTimeout(1000);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-motion.png'));
  await m.page.evaluate(() => document.querySelectorAll('#stops .stop')[7].click());
  await m.page.waitForTimeout(1000);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-presentation.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  for (const state of ['error']) {
    const s = await openPage(browser, url + '?state=' + state, DESKTOP);
    entry.states[state] = await shot(s.page, dir, `states/${state}-1440x900.png`);
    entry.states[state + 'Errors'] = s.errors;
    await s.context.close();
  }

  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.evaluate(() => document.querySelectorAll('#stops .stop')[3].click());
  await r.page.waitForTimeout(300);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionTitle = await r.page.evaluate(() => document.getElementById('pl-title').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), PAGES.creativity.shadowThreshold);
  await scratch.context().close();
  return entry;
}

/* -------------------------------------------------------------------- run */
const browser = await chromium.launch();
try {
  audit.pages.themes = await captureThemes(browser);
  audit.pages.plugins = await capturePlugins(browser);
  audit.pages.creativity = await captureCreativity(browser);
} finally {
  await browser.close();
}

fs.mkdirSync(path.join(root, '_evidence'), { recursive: true });
fs.writeFileSync(path.join(root, '_evidence', 'audit.json'), JSON.stringify(audit, null, 2) + '\n', 'utf8');

for (const [key, entry] of Object.entries(audit.pages)) {
  const a = entry.desktopAudit, m = entry.mobileAudit;
  console.log(`\n== ${key} ==`);
  console.log(`desktop: scroll ${a.scroll.join('x')} zeroScroll=${a.zeroScroll} | small<12px ${a.smallTextCount} | escaped ${a.escapedCount} | images ${a.images} | errors ${(entry.desktopErrors || []).length}`);
  console.log(`mobile : scroll ${m.scroll.join('x')} zeroScroll=${m.zeroScroll} | small<12px ${m.smallTextCount} | escaped ${m.escapedCount} | images ${m.images} | errors ${(entry.mobileErrors || []).length}`);
  console.log(`frames : ${entry.frames.length} | mobile frames: ${entry.mobile.length}`);
  if (a.smallTextCount) console.log('  small sample:', JSON.stringify(a.smallTextSample));
  if (m.smallTextCount) console.log('  mobile small sample:', JSON.stringify(m.smallTextSample));
  if (a.escapedCount) console.log('  escaped sample:', JSON.stringify(a.escapedSample));
}
