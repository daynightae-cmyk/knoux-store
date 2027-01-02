// Evidence capture for the third wave of ثورة الصفحات (08–13):
//   08_web_blueprint · 09_growth_greenhouse · 10_labs_chamber
//   11_about_rotunda · 12_work_archive · 13_contact_dispatch
// Outputs per page: 4 story frames (1440x900), 3 mobile frames (390x844),
// states (error/empty), reduced-motion, shadow-test.png
// plus a DOM audit appended to _evidence/audit.json as `wave3`.
// Run: node docs/design/thawra/tools/capture-thawra-wave3.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const base = path.resolve(root, '..', '..', '..');
const require = createRequire(pathToFileURL(path.join(base, 'package.json')));
const { chromium } = require('playwright');

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const SHADOW_THRESHOLD = {
  '08_web_blueprint': 0.34,
  '09_growth_greenhouse': 0.34,
  '10_labs_chamber': 0.32,
  '11_about_rotunda': 0.34,
  '12_work_archive': 0.38,
  '13_contact_dispatch': 0.36,
};

const audit = { generatedAt: new Date().toISOString(), wave3: {} };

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
  await page.waitForTimeout(800);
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
    const small = [], off = [];
    for (const el of document.querySelectorAll('body *')) {
      const text = (el.innerText || el.textContent || '').trim();
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0 || r.width < 1 || r.height < 1) continue;
      const px = parseFloat(cs.fontSize);
      if (text && Number.isFinite(px) && px < 12) small.push({ px: Math.round(px * 10) / 10, tag: el.tagName, cls: typeof el.className === 'string' ? el.className.split(' ')[0] : '', text: text.slice(0, 44) });
      if (el.closest('[aria-hidden="true"],[hidden]')) continue;
      // horizontal scroll rails (category tabs / system list / ledger / wings) intentionally overflow
      if (el.closest('[data-rail]')) continue;
      if (r.right > innerWidth + 1.5 || r.left < -1.5) off.push({ tag: el.tagName, cls: typeof el.className === 'string' ? el.className.split(' ')[0] : '', left: +r.left.toFixed(1), right: +r.right.toFixed(1) });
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

async function captureStatesAndShadow(browser, dir, url, entry) {
  for (const state of ['error', 'empty']) {
    const s = await openPage(browser, url + '?state=' + state, DESKTOP);
    entry.states[state] = await shot(s.page, dir, `states/${state}-1440x900.png`);
    entry.states[state + 'Errors'] = s.errors;
    await s.context.close();
  }
  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), SHADOW_THRESHOLD[dir]);
  await scratch.context().close();
}

/* ------------------------------------------------------------- web (08) */
async function captureWeb(browser) {
  const dir = '08_web_blueprint';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  await page.locator('.sys').nth(2).click();
  await page.waitForTimeout(1300);
  entry.frames.push(await shot(page, dir, 'story/02-system-selected.png'));
  const sys1 = await page.evaluate(() => ({ name: document.getElementById('dh-name').textContent, now: document.getElementById('bar-now').textContent, readout: document.getElementById('bar-readout').textContent }));

  await page.locator('.layer').nth(1).click();
  await page.waitForTimeout(500);
  entry.frames.push(await shot(page, dir, 'story/03-layer-open.png'));
  const layer = await page.evaluate(() => ({ expanded: document.querySelectorAll('.layer[aria-expanded="true"]').length, detail: (document.querySelector('.layer[aria-expanded="true"] .ldetail') || {}).textContent || '' }));

  await page.locator('.cat').nth(1).click();
  await page.waitForTimeout(700);
  await page.locator('.sys').nth(0).click();
  await page.waitForTimeout(1300);
  entry.frames.push(await shot(page, dir, 'story/04-category-filter.png'));
  const sys2 = await page.evaluate(() => ({ name: document.getElementById('dh-name').textContent, count: document.querySelectorAll('.sys').length, pressed: document.querySelectorAll('.layer[aria-expanded="true"]').length }));
  entry.states.web = { selected: sys1, layer, category: sys2 };
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-blueprint.png'));
  await m.page.locator('.sys').nth(1).click();
  await m.page.waitForTimeout(1300);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-system.png'));
  await m.page.locator('.layer').nth(0).click();
  await m.page.waitForTimeout(500);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-layer.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.sys').nth(1).click();
  await r.page.waitForTimeout(400);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionTitle = await r.page.evaluate(() => document.getElementById('dh-name').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  await captureStatesAndShadow(browser, dir, url, entry);
  return entry;
}

/* ---------------------------------------------------------- growth (09) */
async function captureGrowth(browser) {
  const dir = '09_growth_greenhouse';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  await page.locator('.tgt').nth(0).click();
  await page.waitForTimeout(500);
  entry.frames.push(await shot(page, dir, 'story/02-target-marked.png'));
  const target = await page.evaluate(() => ({ marked: document.getElementById('hh-marked').textContent, cols: document.querySelectorAll('.col[data-mark="1"]').length }));

  await page.locator('.col').nth(2).click();
  await page.waitForTimeout(600);
  await page.locator('#water-btn').click();
  await page.waitForTimeout(1400);
  entry.frames.push(await shot(page, dir, 'story/03-watered.png'));
  const watered = await page.evaluate(() => ({ name: document.getElementById('hh-name').textContent, readout: document.getElementById('bar-readout').textContent, leaves: document.querySelectorAll('.col[aria-pressed="true"] .leaf').length }));

  await page.locator('.mod').nth(0).click();
  await page.waitForTimeout(400);
  await page.locator('.band').nth(2).click();
  await page.waitForTimeout(300);
  entry.frames.push(await shot(page, dir, 'story/04-module-band.png'));
  const note = await page.evaluate(() => ({ modsOpen: document.querySelectorAll('.mod[aria-expanded="true"]').length, bandDesc: (document.getElementById('band-desc') || {}).textContent || '' }));
  entry.states.growth = { target, watered, note };
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-greenhouse.png'));
  await m.page.locator('.col').nth(0).click();
  await m.page.waitForTimeout(500);
  await m.page.locator('#water-btn').click();
  await m.page.waitForTimeout(1400);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-watered.png'));
  await m.page.locator('.tgt').nth(1).click();
  await m.page.waitForTimeout(500);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-target.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.col').nth(1).click();
  await r.page.waitForTimeout(300);
  await r.page.locator('#water-btn').click();
  await r.page.waitForTimeout(500);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionTitle = await r.page.evaluate(() => document.getElementById('hh-name').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  await captureStatesAndShadow(browser, dir, url, entry);
  return entry;
}

/* ------------------------------------------------------------ labs (10) */
async function captureLabs(browser) {
  const dir = '10_labs_chamber';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  const initial = await page.evaluate(() => ({ open: document.getElementById('ch-open-count').textContent, name: document.getElementById('ch-name').textContent }));
  await page.locator('.jar').nth(1).click();
  await page.waitForTimeout(1000);
  entry.frames.push(await shot(page, dir, 'story/02-both-jars.png'));
  const both = await page.evaluate(() => ({ open: document.getElementById('ch-open-count').textContent, name: document.getElementById('ch-name').textContent, readout: document.getElementById('bar-readout').textContent }));
  await page.locator('.jar').nth(0).click();
  await page.waitForTimeout(900);
  entry.frames.push(await shot(page, dir, 'story/03-second-stays.png'));
  const stays = await page.evaluate(() => ({ open: document.getElementById('ch-open-count').textContent, name: document.getElementById('ch-name').textContent, readout: document.getElementById('bar-readout').textContent }));
  await page.locator('.jar').nth(0).click();
  await page.waitForTimeout(900);
  entry.frames.push(await shot(page, dir, 'story/04-quill-raised.png'));
  const back = await page.evaluate(() => ({ open: document.getElementById('ch-open-count').textContent, name: document.getElementById('ch-name').textContent }));
  entry.states.labs = { initial, both, stays, back };
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-bench.png'));
  await m.page.locator('.jar').nth(1).click();
  await m.page.waitForTimeout(1000);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-both.png'));
  await m.page.locator('.jar').nth(0).click();
  await m.page.waitForTimeout(900);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-one-stays.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.jar').nth(1).click();
  await r.page.waitForTimeout(400);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionTitle = await r.page.evaluate(() => document.getElementById('ch-name').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  await captureStatesAndShadow(browser, dir, url, entry);
  return entry;
}

/* ----------------------------------------------------------- about (11) */
async function captureAbout(browser) {
  const dir = '11_about_rotunda';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  await page.locator('.wchip').nth(2).click();
  await page.waitForTimeout(900);
  entry.frames.push(await shot(page, dir, 'story/02-wing-selected.png'));
  const wing = await page.evaluate(() => ({ now: document.getElementById('bar-now').textContent, name: document.getElementById('rh-name').textContent, active: document.getElementById('ring').getAttribute('aria-activedescendant') }));

  await page.locator('#next-btn').click();
  await page.waitForTimeout(900);
  entry.frames.push(await shot(page, dir, 'story/03-next-wing.png'));
  const next = await page.evaluate(() => ({ now: document.getElementById('bar-now').textContent, name: document.getElementById('rh-name').textContent }));

  await page.locator('#tab-numbers').click();
  await page.waitForTimeout(500);
  entry.frames.push(await shot(page, dir, 'story/04-honest-numbers.png'));
  const numbers = await page.evaluate(() => ({ rows: document.querySelectorAll('#panel-numbers .crow').length, visible: !document.getElementById('panel-numbers').hidden, readout: document.getElementById('bar-readout').textContent }));
  entry.states.about = { wing, next, numbers };
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-rotunda.png'));
  await m.page.locator('.wchip').nth(1).click();
  await m.page.waitForTimeout(900);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-wing.png'));
  await m.page.locator('#tab-numbers').click();
  await m.page.waitForTimeout(500);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-numbers.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.wchip').nth(1).click();
  await r.page.waitForTimeout(400);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionTitle = await r.page.evaluate(() => document.getElementById('rh-name').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  await captureStatesAndShadow(browser, dir, url, entry);
  return entry;
}

/* ------------------------------------------------------------ work (12) */
async function captureWork(browser) {
  const dir = '12_work_archive';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  await page.locator('.fchip').nth(1).click();
  await page.waitForTimeout(700);
  entry.frames.push(await shot(page, dir, 'story/02-file-selected.png'));
  const selected = await page.evaluate(() => ({ cv: document.getElementById('cv-name').textContent, now: document.getElementById('bar-now').textContent, coverVisible: !document.getElementById('cover').hidden && getComputedStyle(document.getElementById('cover')).visibility !== 'hidden' }));

  await page.locator('#cover-open').click();
  await page.waitForTimeout(1000);
  entry.frames.push(await shot(page, dir, 'story/03-file-open.png'));
  const opened = await page.evaluate(() => { const b = document.getElementById('dossBody'); return { sheets: b.querySelectorAll('.sheet').length, scroll: b.scrollHeight + '/' + b.clientHeight, name: document.getElementById('ah-name').textContent, openBtnHidden: document.getElementById('open-btn').hidden, expanded: document.getElementById('open-btn').getAttribute('aria-expanded') }; });

  await page.locator('#open-btn').click();
  await page.waitForTimeout(700);
  await page.locator('.fchip').nth(4).click();
  await page.waitForTimeout(700);
  await page.locator('#cover-open').click();
  await page.waitForTimeout(1000);
  entry.frames.push(await shot(page, dir, 'story/04-second-file.png'));
  const second = await page.evaluate(() => ({ now: document.getElementById('bar-now').textContent, status: document.getElementById('ah-status').textContent, sheets: document.getElementById('dossBody').querySelectorAll('.sheet').length }));
  entry.states.work = { selected, opened, second };
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-cover.png'));
  await m.page.locator('.fchip').nth(0).click();
  await m.page.waitForTimeout(600);
  await m.page.locator('#cover-open').click();
  await m.page.waitForTimeout(900);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-open.png'));
  await m.page.locator('#open-btn').click();
  await m.page.waitForTimeout(600);
  await m.page.locator('.fchip').nth(3).click();
  await m.page.waitForTimeout(600);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-other-cover.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.fchip').nth(2).click();
  await r.page.waitForTimeout(400);
  await r.page.locator('#cover-open').click();
  await r.page.waitForTimeout(500);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionTitle = await r.page.evaluate(() => document.getElementById('ah-name').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  await captureStatesAndShadow(browser, dir, url, entry);
  return entry;
}

/* --------------------------------------------------------- contact (13) */
async function captureContact(browser) {
  const dir = '13_contact_dispatch';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));
  const arrival = await page.evaluate(() => ({ type: document.getElementById('bar-type').textContent, opts: document.querySelectorAll('#opt-list .opt').length, budget: !document.getElementById('f-budget').hidden, channels: !document.getElementById('fs-channels').hidden }));

  await page.locator('.tchip[data-id="growth"]').click();
  await page.waitForTimeout(500);
  await page.locator('#opt-list .opt').nth(0).click();
  await page.locator('#opt-list .opt').nth(4).click();
  await page.locator('#ch-list .opt').nth(0).click();
  await page.waitForTimeout(400);
  entry.frames.push(await shot(page, dir, 'story/02-growth-picked.png'));
  const picked = await page.evaluate(() => ({ count: document.getElementById('items-count').textContent, bar: document.getElementById('bar-items').textContent, readout: document.getElementById('bar-readout').textContent }));

  await page.locator('.tchip[data-id="web"]').click();
  await page.waitForTimeout(300);
  const reset = await page.evaluate(() => ({ checked: document.querySelectorAll('#opt-list input:checked').length, channelsVisible: !document.getElementById('fs-channels').hidden, bar: document.getElementById('bar-items').textContent }));
  await page.locator('#name').fill('منى عبد الرحمن');
  await page.locator('#email').fill('mona@example.com');
  await page.locator('#organisation').fill('Nile Studio');
  await page.locator('#opt-list .opt').nth(1).click();
  await page.locator('#budgetBand').selectOption('5k-15k');
  await page.locator('#timeline').selectOption('quarter');
  await page.locator('#message').fill('عندنا متجر قديم بطيء ومحتاجين إعادة بناء مع لوحة تقارير للمخزون.');
  await page.waitForTimeout(400);
  entry.frames.push(await shot(page, dir, 'story/03-sheet-filled.png'));

  await page.locator('#submit-btn').click();
  await page.waitForTimeout(1100);
  entry.frames.push(await shot(page, dir, 'story/04-sealed.png'));
  const sealed = await page.evaluate(() => {
    const link = document.getElementById('mailto-link');
    const href = link.getAttribute('href') || '';
    const decoded = decodeURIComponent(href);
    return {
      visible: !document.getElementById('sealed').hidden,
      state: document.getElementById('sheet-state').textContent,
      readout: document.getElementById('bar-readout').textContent,
      startsMailto: href.startsWith('mailto:knouxio@zohomail.com?subject='),
      hasSubject: decoded.includes('KNOuX request'),
      hasMessage: decoded.includes('لوحة تقارير للمخزون'),
      hasBudget: decoded.includes('5,000'),
      rows: document.querySelectorAll('#seal-summary .srow').length,
      honest: /مفيش حاجة اتبعتت/.test(document.getElementById('sealed').innerText),
    };
  });
  entry.states.contact = { arrival, picked, reset, sealed };
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-sheet.png'));
  await m.page.locator('#mtab-office').click();
  await m.page.waitForTimeout(400);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-office.png'));
  await m.page.locator('#mtab-form').click();
  await m.page.waitForTimeout(300);
  await m.page.locator('.tchip[data-id="software"]').click();
  await m.page.waitForTimeout(300);
  await m.page.locator('#name').fill('أحمد');
  await m.page.locator('#email').fill('ahmed@example.com');
  await m.page.locator('#message').fill('عايز أعرف خطوات الوصول لنسخة KNOUX ONE على جهازي.');
  await m.page.locator('#submit-btn').click();
  await m.page.waitForTimeout(1000);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-sealed.png'));
  entry.mobileSealed = await m.page.evaluate(() => !document.getElementById('sealed').hidden);
  entry.mobileErrors = m.errors;
  await m.context.close();

  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  const box = await r.page.locator('#desk').boundingBox();
  await r.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await r.page.mouse.move(box.x + box.width - 24, box.y + 30);
  await r.page.waitForTimeout(300);
  entry.states.reducedMotionTilt = await r.page.evaluate(() => document.getElementById('deskBack').style.transform || '');
  await r.page.locator('#name').fill('اختبار الحركة');
  await r.page.locator('#email').fill('motion@example.com');
  await r.page.locator('#message').fill('اختبار تقليل الحركة — الختمة لازم تشتغل بدون أنيميشن.');
  await r.page.locator('#submit-btn').click();
  await r.page.waitForTimeout(500);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionTitle = await r.page.evaluate(() => document.getElementById('sheet-state').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  await captureStatesAndShadow(browser, dir, url, entry);
  return entry;
}

/* ----------------------------------------------------------------------- run */
const browser = await chromium.launch();
try {
  audit.wave3.web = await captureWeb(browser);
  audit.wave3.growth = await captureGrowth(browser);
  audit.wave3.labs = await captureLabs(browser);
  audit.wave3.about = await captureAbout(browser);
  audit.wave3.work = await captureWork(browser);
  audit.wave3.contact = await captureContact(browser);
} finally {
  await browser.close();
}

fs.mkdirSync(path.join(root, '_evidence'), { recursive: true });
const auditPath = path.join(root, '_evidence', 'audit.json');
let existing = {};
try { existing = JSON.parse(fs.readFileSync(auditPath, 'utf8')); } catch (error) {}
const merged = { ...existing, generatedAt: existing.generatedAt || audit.generatedAt, wave3: audit.wave3 };
fs.writeFileSync(auditPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');

for (const [key, entry] of Object.entries(audit.wave3)) {
  const a = entry.desktopAudit, m = entry.mobileAudit;
  console.log(`\n== ${key} ==`);
  console.log(`desktop: scroll ${a.scroll.join('x')} zeroScroll=${a.zeroScroll} | small<12px ${a.smallTextCount} | escaped ${a.escapedCount} | images ${a.images} | errors ${(entry.desktopErrors || []).length}`);
  console.log(`mobile : scroll ${m.scroll.join('x')} zeroScroll=${m.zeroScroll} | small<12px ${m.smallTextCount} | escaped ${m.escapedCount} | images ${m.images} | errors ${(entry.mobileErrors || []).length}`);
  console.log(`frames : ${entry.frames.length} | mobile frames: ${entry.mobile.length}`);
  if (a.smallTextCount) console.log('  small sample:', JSON.stringify(a.smallTextSample));
  if (m.smallTextCount) console.log('  mobile small sample:', JSON.stringify(m.smallTextSample));
  if (a.escapedCount) console.log('  escaped sample:', JSON.stringify(a.escapedSample));
  if (m.escapedCount) console.log('  mobile escaped sample:', JSON.stringify(m.escapedSample));
  if (a.brokenImages && a.brokenImages.length) console.log('  broken images:', JSON.stringify(a.brokenImages));
}

