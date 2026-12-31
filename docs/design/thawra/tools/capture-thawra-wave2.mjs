// Evidence capture for the second wave of ثورة الصفحات (04–07):
//   04_patterns_origami · 05_components_sandbox · 06_starter_sites_popup · 07_bundles_suitcase
// Outputs per page: story frames (1440x900), mobile frames (390x844),
// states (error/empty where supported), reduced-motion, shadow-test.png
// plus a DOM audit appended to _evidence/audit.json as `wave2`.
// Run: node docs/design/thawra/tools/capture-thawra-wave2.mjs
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
  '04_patterns_origami': 0.38,
  '05_components_sandbox': 0.32,
  '06_starter_sites_popup': 0.32,
  '07_bundles_suitcase': 0.34,
};

const audit = { generatedAt: new Date().toISOString(), wave2: {} };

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
      // horizontal scroll rails (tabs / piece trays / case rails) intentionally overflow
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

/* ------------------------------------------------------------ patterns (04) */
async function capturePatterns(browser) {
  const dir = '04_patterns_origami';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  // choose a real pattern from the notebook, then unfold the sheet
  await page.locator('.row').nth(3).click();
  await page.waitForTimeout(700);
  await page.locator('#unfold').click();
  await page.waitForTimeout(1100);
  entry.frames.push(await shot(page, dir, 'story/02-unfold.png'));
  const mid = await page.evaluate(() => ({
    title: document.getElementById('pl-title').textContent,
    blocks: document.getElementById('pl-blocks').textContent,
    tag: document.getElementById('sheet-tag').textContent,
  }));
  entry.unfolded = mid;

  // keyboard fold toggle + second pattern
  await page.keyboard.press('Tab');
  await page.locator('.row').nth(7).click();
  await page.waitForTimeout(700);
  await page.locator('#unfold').click();
  await page.waitForTimeout(1100);
  entry.frames.push(await shot(page, dir, 'story/03-second-pattern.png'));

  // double-click shortcut
  await page.locator('#sheet').dblclick();
  await page.waitForTimeout(700);
  entry.frames.push(await shot(page, dir, 'story/04-folded-again.png'));
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-notebook.png'));
  await m.page.locator('.row').nth(2).click();
  await m.page.waitForTimeout(700);
  await m.page.locator('#unfold').click();
  await m.page.waitForTimeout(1100);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-unfolded.png'));
  await m.page.locator('.row').nth(9).click();
  await m.page.waitForTimeout(700);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-selected.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  for (const state of ['error', 'empty']) {
    const s = await openPage(browser, url + '?state=' + state, DESKTOP);
    entry.states[state] = await shot(s.page, dir, `states/${state}-1440x900.png`);
    entry.states[state + 'Errors'] = s.errors;
    await s.context.close();
  }
  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.row').nth(1).click();
  await r.page.waitForTimeout(400);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionTitle = await r.page.evaluate(() => document.getElementById('pl-title').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), SHADOW_THRESHOLD[dir]);
  await scratch.context().close();
  return entry;
}

/* ----------------------------------------------------------- components (05) */
async function captureComponents(browser) {
  const dir = '05_components_sandbox';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  // drop two more blocks, wait for the stack to settle
  await page.locator('.piece').nth(2).click();
  await page.waitForTimeout(1400);
  await page.locator('.piece').nth(4).click();
  await page.waitForTimeout(1400);
  entry.frames.push(await shot(page, dir, 'story/02-dropped.png'));

  // drag one block with the pointer
  const blk = await page.locator('.block').nth(1).boundingBox();
  await page.mouse.move(blk.x + blk.width / 2, blk.y + blk.height / 2);
  await page.mouse.down();
  await page.mouse.move(blk.x + 120, blk.y - 80, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(1200);
  entry.frames.push(await shot(page, dir, 'story/03-dragged.png'));

  // shake the box (scroll the inspector button into view first)
  await page.locator('#shake').scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.locator('#shake').click();
  await page.waitForTimeout(500);
  entry.frames.push(await shot(page, dir, 'story/04-shake.png'));
  await page.waitForTimeout(1500);
  entry.boxState = await page.evaluate(() => ({
    count: document.getElementById('box-count').textContent,
    readout: document.getElementById('bar-readout').textContent,
  }));
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-box.png'));
  await m.page.locator('.piece').nth(3).click();
  await m.page.waitForTimeout(1400);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-dropped.png'));
  // #shake lives in the inspector column, hidden on mobile — drop one more and drag instead
  await m.page.locator('.piece').nth(6).click();
  await m.page.waitForTimeout(1400);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-stack.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  for (const state of ['error']) {
    const s = await openPage(browser, url + '?state=' + state, DESKTOP);
    entry.states[state] = await shot(s.page, dir, `states/${state}-1440x900.png`);
    entry.states[state + 'Errors'] = s.errors;
    await s.context.close();
  }
  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.piece').nth(1).click();
  await r.page.waitForTimeout(400);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionCount = await r.page.evaluate(() => document.getElementById('box-count').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), SHADOW_THRESHOLD[dir]);
  await scratch.context().close();
  return entry;
}

/* ------------------------------------------------------- starter sites (06) */
async function captureStarter(browser) {
  const dir = '06_starter_sites_popup';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  // turn to a vertical with a real goal (Store = WPG-02)
  await page.locator('.tab', { hasText: 'Store' }).click();
  await page.waitForTimeout(1200);
  entry.frames.push(await shot(page, dir, 'story/02-store-turn.png'));
  entry.storeState = await page.evaluate(() => ({
    label: document.getElementById('pop-label').textContent,
    goals: document.querySelectorAll('.goal').length,
  }));

  // a vertical without a goal (Delivery)
  await page.locator('.tab', { hasText: 'Delivery' }).click();
  await page.waitForTimeout(1200);
  entry.frames.push(await shot(page, dir, 'story/03-no-goal.png'));
  entry.noGoalState = await page.evaluate(() => ({
    label: document.getElementById('pop-label').textContent,
    none: !!document.querySelector('.no-goal'),
  }));

  // prev/next bar navigation
  await page.locator('#prev').click();
  await page.waitForTimeout(1200);
  entry.frames.push(await shot(page, dir, 'story/04-back-turn.png'));
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-book.png'));
  await m.page.locator('.tab', { hasText: 'Academy' }).click();
  await m.page.waitForTimeout(1200);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-academy.png'));
  await m.page.locator('#next').click();
  await m.page.waitForTimeout(1200);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-next.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  for (const state of ['error']) {
    const s = await openPage(browser, url + '?state=' + state, DESKTOP);
    entry.states[state] = await shot(s.page, dir, `states/${state}-1440x900.png`);
    entry.states[state + 'Errors'] = s.errors;
    await s.context.close();
  }
  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.tab', { hasText: 'Store' }).click();
  await r.page.waitForTimeout(400);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionLabel = await r.page.evaluate(() => document.getElementById('pop-label').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), SHADOW_THRESHOLD[dir]);
  await scratch.context().close();
  return entry;
}

/* --------------------------------------------------------------- bundles (07) */
async function captureBundles(browser) {
  const dir = '07_bundles_suitcase';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));

  // pack the three Corporate services one by one
  await page.locator('.svc-line button').nth(0).click();
  await page.waitForTimeout(300);
  await page.locator('.svc-line button').nth(1).click();
  await page.waitForTimeout(300);
  entry.frames.push(await shot(page, dir, 'story/02-packing.png'));
  await page.locator('.svc-line button').nth(2).click();
  await page.waitForTimeout(300);

  // drag the zipper all the way → the case shuts
  const pull = await page.locator('#pull').boundingBox();
  const suit = await page.locator('#suit').boundingBox();
  await page.mouse.move(pull.x + pull.width / 2, pull.y + pull.height / 2);
  await page.mouse.down();
  const rtlStart = pull.x + pull.width / 2;
  const rtlEnd = suit.x + suit.width * 0.06;
  await page.mouse.move(rtlEnd, pull.y + pull.height / 2, { steps: 14 });
  await page.waitForTimeout(900);
  entry.frames.push(await shot(page, dir, 'story/03-shut.png'));
  entry.shutState = await page.evaluate(() => ({
    packed: document.getElementById('suit').classList.contains('packed'),
    readout: document.getElementById('bar-readout').textContent,
  }));

  // reopen via reset, switch to Modernise (4 services) and show incomplete block
  await page.locator('#reset').click();
  await page.waitForTimeout(500);
  await page.locator('.case').nth(4).click();
  await page.waitForTimeout(600);
  await page.locator('#pull').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  entry.frames.push(await shot(page, dir, 'story/04-incomplete.png'));
  entry.blockedState = await page.evaluate(() => ({
    packed: document.getElementById('suit').classList.contains('packed'),
    readout: document.getElementById('bar-readout').textContent,
  }));
  entry.desktopErrors = d.errors;
  await d.context.close();

  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-table.png'));
  await m.page.locator('.svc-line button');
  const mBtns = m.page.locator('.note .svc-line button');
  if (await mBtns.count()) {
    // note column is hidden on mobile; pack by keyboard through the pocket view instead
  }
  await m.page.locator('.case').nth(1).click();
  await m.page.waitForTimeout(700);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-store-case.png'));
  await m.page.locator('.case').nth(4).click();
  await m.page.waitForTimeout(700);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-modernise.png'));
  entry.mobileErrors = m.errors;
  await m.context.close();

  for (const state of ['error']) {
    const s = await openPage(browser, url + '?state=' + state, DESKTOP);
    entry.states[state] = await shot(s.page, dir, `states/${state}-1440x900.png`);
    entry.states[state + 'Errors'] = s.errors;
    await s.context.close();
  }
  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  await r.page.locator('.svc-line button').nth(0).click();
  await r.page.waitForTimeout(300);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionCount = await r.page.evaluate(() => document.getElementById('lug-count').textContent);
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), SHADOW_THRESHOLD[dir]);
  await scratch.context().close();
  return entry;
}

/* ----------------------------------------------------------------------- run */
const browser = await chromium.launch();
try {
  audit.wave2.patterns = await capturePatterns(browser);
  audit.wave2.components = await captureComponents(browser);
  audit.wave2.starter = await captureStarter(browser);
  audit.wave2.bundles = await captureBundles(browser);
} finally {
  await browser.close();
}

fs.mkdirSync(path.join(root, '_evidence'), { recursive: true });
const auditPath = path.join(root, '_evidence', 'audit.json');
let existing = {};
try { existing = JSON.parse(fs.readFileSync(auditPath, 'utf8')); } catch (error) {}
fs.writeFileSync(auditPath, JSON.stringify({ ...existing, ...audit }, null, 2) + '\n', 'utf8');

for (const [key, entry] of Object.entries(audit.wave2)) {
  const a = entry.desktopAudit, m = entry.mobileAudit;
  console.log(`\n== ${key} ==`);
  console.log(`desktop: scroll ${a.scroll.join('x')} zeroScroll=${a.zeroScroll} | small<12px ${a.smallTextCount} | escaped ${a.escapedCount} | images ${a.images} | errors ${(entry.desktopErrors || []).length}`);
  console.log(`mobile : scroll ${m.scroll.join('x')} zeroScroll=${m.zeroScroll} | small<12px ${m.smallTextCount} | escaped ${m.escapedCount} | images ${m.images} | errors ${(entry.mobileErrors || []).length}`);
  console.log(`frames : ${entry.frames.length} | mobile frames: ${entry.mobile.length}`);
  if (a.smallTextCount) console.log('  small sample:', JSON.stringify(a.smallTextSample));
  if (m.smallTextCount) console.log('  mobile small sample:', JSON.stringify(m.smallTextSample));
  if (a.escapedCount) console.log('  escaped sample:', JSON.stringify(a.escapedSample));
  if (a.brokenImages && a.brokenImages.length) console.log('  broken images:', JSON.stringify(a.brokenImages));
}
