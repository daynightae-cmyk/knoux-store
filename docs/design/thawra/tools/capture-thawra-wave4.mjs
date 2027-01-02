// Evidence capture for the fourth wave of ثورة الصفحات (14):
//   14_solutions_mission — /solutions (solutions.ts + entityById)
// Outputs: 4 story frames (1440x900), 3 mobile frames (390x844),
// states (error/empty), reduced-motion, shadow-test.png
// plus a DOM audit appended to _evidence/audit.json as `wave4`
// (keeps `pages`, `wave2`, `wave3` and generatedAt intact).
// Run: node docs/design/thawra/tools/capture-thawra-wave4.mjs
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
  '14_solutions_mission': 0.36,
};

const audit = { generatedAt: new Date().toISOString(), wave4: {} };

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
      // horizontal scroll rails (task drawer on mobile, entity chip rails) intentionally overflow
      if (el.closest('[data-rail]')) continue;
      if (r.right > innerWidth + 1.5 || r.left < -1.5) off.push({ tag: el.tagName, cls: typeof el.className === 'string' ? el.className.split(' ')[0] : '', left: +r.left.toFixed(1), right: +r.right.toFixed(1) });
    }
    const imgs = [...document.images].map((img) => ({ ok: img.complete && img.naturalWidth > 0, src: img.getAttribute('src') }));
    const panel = (sel) => {
      const node = document.querySelector(sel);
      if (!node) return null;
      return { client: node.clientHeight, scroll: node.scrollHeight, overflow: node.scrollHeight - node.clientHeight };
    };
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
      panels: { dossier: panel('.dossier'), boardInner: panel('.board-inner'), core: panel('#mCore'), tray: panel('#branchTray') },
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
    entry.states[state + 'Info'] = await s.page.evaluate(() => ({
      title: document.getElementById('closed-title').textContent,
      msg: document.getElementById('closed-msg').textContent,
      mascot: document.getElementById('closed-mascot').getAttribute('src'),
      focus: document.activeElement ? document.activeElement.id : '',
      closedVisible: !document.getElementById('closed').hidden,
    }));
    await s.context.close();
  }
  const scratch = await (await browser.newContext()).newPage();
  await shadowFrom(scratch, path.join(root, dir, 'story/01-arrival.png'), path.join(root, dir, 'shadow-test.png'), SHADOW_THRESHOLD[dir]);
  await scratch.context().close();
}

/* ---------------------------------------------------- solutions mission (14) */
async function captureSolutionsMission(browser) {
  const dir = '14_solutions_mission';
  ensureDirs(dir);
  const url = pathToFileURL(path.join(root, dir, 'index.html')).href;
  const entry = { frames: [], mobile: [], states: {} };

  // ---------- desktop story ----------
  const d = await openPage(browser, url, DESKTOP);
  const page = d.page;
  entry.desktopAudit = await auditPage(page);
  entry.frames.push(await shot(page, dir, 'story/01-arrival.png'));
  const arrival = await page.evaluate(() => ({
    title: document.getElementById('mh-title').textContent,
    code: document.getElementById('mh-code').textContent,
    coreCards: document.querySelectorAll('#mCore .rail-card').length,
    chips: document.querySelectorAll('#mCore a.chip').length,
    missingChips: document.querySelectorAll('#mCore .chip-missing').length,
    tags: document.querySelectorAll('#tags .tag').length,
    filters: document.querySelectorAll('#filters .gcat').length,
    openBranch: document.querySelectorAll('#branches .branch[aria-expanded="true"]').length,
    trayTitle: (document.querySelector('#branchTray .tray-title') || {}).textContent || '',
    plate: ['sp-sol', 'sp-grp', 'sp-ok', 'sp-all', 'sp-miss', 'src-at'].map((id) => document.getElementById(id).textContent),
    cta: document.getElementById('cta-request').getAttribute('href'),
    build: document.getElementById('cta-build').getAttribute('href'),
  }));

  // 02 — group filter (build): 3 solutions, first auto-selected
  await page.locator('#filters .gcat[data-group="build"]').click();
  await page.waitForTimeout(600);
  entry.frames.push(await shot(page, dir, 'story/02-group-filter.png'));
  const filtered = await page.evaluate(() => ({
    title: document.getElementById('mh-title').textContent,
    tags: [...document.querySelectorAll('#tags .tag')].map((t) => t.dataset.code),
    pressed: [...document.querySelectorAll('#filters .gcat[aria-pressed="true"]')].map((b) => b.dataset.group),
    barCount: document.getElementById('bar-count').textContent,
    barNow: document.getElementById('bar-now').textContent,
    readout: document.getElementById('bar-readout').textContent,
  }));

  // 03 — third build solution (SOL-07) + second OPTIONAL branch open + pointer tilt on decorative plate
  await page.locator('#tags .tag').nth(2).click();
  await page.waitForTimeout(500);
  await page.locator('#branches .branch').nth(1).click();
  await page.waitForTimeout(500);
  const board = await page.locator('#board').boundingBox();
  const tagBefore = await page.locator('#tags .tag').nth(0).boundingBox();
  await page.mouse.move(board.x + board.width - 80, board.y + 70);
  await page.waitForTimeout(320);
  entry.frames.push(await shot(page, dir, 'story/03-branch-open.png'));
  const tagAfter = await page.locator('#tags .tag').nth(0).boundingBox();
  const branch = await page.evaluate(() => ({
    title: document.getElementById('mh-title').textContent,
    code: document.getElementById('mh-code').textContent,
    expanded: [...document.querySelectorAll('#branches .branch[aria-expanded="true"]')].map((b) => b.dataset.index),
    trayTitle: (document.querySelector('#branchTray .tray-title') || {}).textContent || '',
    trayChips: document.querySelectorAll('#branchTray a.chip').length,
    trayMissing: document.querySelectorAll('#branchTray .chip-missing').length,
    readout: document.getElementById('bar-readout').textContent,
  }));
  const tilt = await page.evaluate(() => document.getElementById('mapBack').style.transform || '');
  const tagStable = tagBefore && tagAfter && Math.abs(tagBefore.x - tagAfter.x) < 0.6 && Math.abs(tagBefore.y - tagAfter.y) < 0.6;

  // 04 — operate filter → SOL-08 (longest dossier) with the "Editorial system" branch (0 resolved / 3 missing)
  await page.locator('#filters .gcat[data-group="operate"]').click();
  await page.waitForTimeout(500);
  await page.locator('#tags .tag').nth(1).click();
  await page.waitForTimeout(500);
  await page.locator('#branches .branch').nth(1).click();
  await page.waitForTimeout(400);
  await page.mouse.move(board.x + 120, board.y + board.height - 90);
  await page.waitForTimeout(320);
  entry.frames.push(await shot(page, dir, 'story/04-dossier-sol08.png'));
  const sol08 = await page.evaluate(() => {
    const dossier = document.querySelector('.dossier');
    return {
      title: document.getElementById('mh-title').textContent,
      code: document.getElementById('mh-code').textContent,
      coreCards: document.querySelectorAll('#mCore .rail-card').length,
      trayTitle: (document.querySelector('#branchTray .tray-title') || {}).textContent || '',
      trayMissing: (document.querySelector('#branchTray .chip-missing') || {}).textContent || '',
      unresolvedNote: document.getElementById('d-unres').textContent,
      cta: document.getElementById('cta-request').getAttribute('href'),
      dossierOverflow: dossier.scrollHeight - dossier.clientHeight,
    };
  });
  entry.states.desktop = { arrival, filtered, branch, sol08, tilt, tagStable };
  entry.desktopErrors = d.errors;
  await d.context.close();

  // ---------- mobile ----------
  const m = await openPage(browser, url, MOBILE);
  entry.mobileAudit = await auditPage(m.page);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-01-core.png'));
  await m.page.locator('#mtab-opt').click();
  await m.page.waitForTimeout(300);
  await m.page.locator('#branches .branch').nth(1).click();
  await m.page.waitForTimeout(400);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-02-branches.png'));
  const mobOpt = await auditPage(m.page);
  await m.page.locator('#mtab-dossier').click();
  await m.page.waitForTimeout(350);
  entry.mobile.push(await shot(m.page, dir, 'mobile/390x844-03-dossier.png'));
  const mobDossier = await auditPage(m.page);
  entry.mobileStates = { opt: mobOpt, dossier: mobDossier, mtab: await m.page.evaluate(() => document.getElementById('stage').dataset.mtab) };
  entry.mobileErrors = m.errors;
  await m.context.close();

  // ---------- reduced motion ----------
  const r = await openPage(browser, url, DESKTOP, { reducedMotion: 'reduce' });
  const rbox = await r.page.locator('#board').boundingBox();
  await r.page.mouse.move(rbox.x + rbox.width - 60, rbox.y + 80);
  await r.page.waitForTimeout(300);
  const rmTilt = await r.page.evaluate(() => document.getElementById('mapBack').style.transform || '');
  await r.page.locator('#tags .tag').nth(3).click();
  await r.page.waitForTimeout(350);
  await r.page.locator('#branches .branch').nth(1).click();
  await r.page.waitForTimeout(350);
  entry.states.reducedMotion = await shot(r.page, dir, 'states/reduced-motion-1440x900.png');
  entry.states.reducedMotionInfo = await r.page.evaluate(() => ({
    title: document.getElementById('mh-title').textContent,
    trayTitle: (document.querySelector('#branchTray .tray-title') || {}).textContent || '',
    hitClass: document.getElementById('mapBack').classList.contains('hit'),
  }));
  entry.states.reducedMotionTilt = rmTilt;
  entry.states.reducedMotionErrors = r.errors;
  await r.context.close();

  await captureStatesAndShadow(browser, dir, url, entry);
  return entry;
}

/* ----------------------------------------------------------------------- run */
const browser = await chromium.launch();
try {
  audit.wave4.solutions = await captureSolutionsMission(browser);
} finally {
  await browser.close();
}

fs.mkdirSync(path.join(root, '_evidence'), { recursive: true });
const auditPath = path.join(root, '_evidence', 'audit.json');
let existing = {};
try { existing = JSON.parse(fs.readFileSync(auditPath, 'utf8')); } catch (error) {}
const merged = { ...existing, generatedAt: existing.generatedAt || audit.generatedAt, wave4: audit.wave4 };
fs.writeFileSync(auditPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');

for (const [key, entry] of Object.entries(audit.wave4)) {
  const a = entry.desktopAudit, m = entry.mobileAudit;
  console.log(`\n== ${key} ==`);
  console.log(`desktop: scroll ${a.scroll.join('x')} zeroScroll=${a.zeroScroll} | small<12px ${a.smallTextCount} | escaped ${a.escapedCount} | images ${a.images} | errors ${(entry.desktopErrors || []).length}`);
  console.log(`mobile : scroll ${m.scroll.join('x')} zeroScroll=${m.zeroScroll} | small<12px ${m.smallTextCount} | escaped ${m.escapedCount} | images ${m.images} | errors ${(entry.mobileErrors || []).length}`);
  console.log(`mobile opt    : zeroScroll=${entry.mobileStates.opt.zeroScroll} small=${entry.mobileStates.opt.smallTextCount} escaped=${entry.mobileStates.opt.escapedCount}`);
  console.log(`mobile dossier: zeroScroll=${entry.mobileStates.dossier.zeroScroll} small=${entry.mobileStates.dossier.smallTextCount} escaped=${entry.mobileStates.dossier.escapedCount}`);
  console.log(`frames : ${entry.frames.length} | mobile frames: ${entry.mobile.length}`);
  console.log(`states : error=${JSON.stringify(entry.states.errorInfo)} empty=${JSON.stringify(entry.states.emptyInfo)}`);
  console.log(`reduced: tilt="${entry.states.reducedMotionTilt}" info=${JSON.stringify(entry.states.reducedMotionInfo)} errors=${(entry.states.reducedMotionErrors || []).length}`);
  console.log(`desktop states: ${JSON.stringify(entry.states.desktop)}`);
  if (a.smallTextCount) console.log('  small sample:', JSON.stringify(a.smallTextSample));
  if (m.smallTextCount) console.log('  mobile small sample:', JSON.stringify(m.smallTextSample));
  if (a.escapedCount) console.log('  escaped sample:', JSON.stringify(a.escapedSample));
  if (m.escapedCount) console.log('  mobile escaped sample:', JSON.stringify(m.escapedSample));
  if (a.brokenImages && a.brokenImages.length) console.log('  broken images:', JSON.stringify(a.brokenImages));
}
