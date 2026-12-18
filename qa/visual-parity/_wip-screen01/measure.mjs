import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:3311';
const route = process.argv[3] ?? '/build/apps';
const height = Number(process.argv[4] ?? 941);
const width = Number(process.argv[5] ?? 1670);

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForLoadState('load', { timeout: 60000 }).catch(() => {});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(3200);

const report = await page.evaluate(() => {
  const box = (selector) => {
    const element = document.querySelector(selector);
    if (!element) return null;
    const r = element.getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height), left: Math.round(r.left), width: Math.round(r.width) };
  };
  const pct = (v) => `${((v / window.innerHeight) * 100).toFixed(1)}%`;
  const out = { viewport: { w: window.innerWidth, h: window.innerHeight }, regions: {}, registryRows: {}, scroll: {} };
  const targets = {
    shellTop: '.dev-shell__top',
    crumb: '.dev-crumb',
    shellGrid: '.dev-shell__grid',
    shellStage: '.dev-shell__stage',
    shellContent: '.dev-shell__content',
    devRoute: '.dev-route',
    stage: '.knoux-stage',
    stageTitle: '.knoux-stage__title',
    stageHud: '.knoux-stage__hud',
    hub: '[class*="__hub"]',
    hubMain: '[class*="__hubMain"]',
    toolsDrawer: '[class*="__toolsDrawer"]',
    orbitStage: '[class*="__orbitStage"]',
    registryPane: '[class*="__registryPane"]',
    toolbar: '[class*="__toolbar"]',
    registryHead: '[class*="__registryHead"]',
    registryScroll: '[class*="__registryScroll"]',
    inspector: '[class*="__inspector"]',
    localProjects: '[class*="__localProjects"]',
    rail: '[class*="__rail"]',
    footer: 'footer.dev-status-rail',
  };
  for (const [key, selector] of Object.entries(targets)) {
    const b = box(selector);
    out.regions[key] = b ? { ...b, topPct: pct(b.top), bottomPct: pct(b.bottom) } : null;
  }
  // registry pane direct children, in layout order
  const pane = document.querySelector('[class*="__registryPane"]');
  if (pane) {
    out.registryRows = [...pane.children].map((child) => {
      const r = child.getBoundingClientRect();
      return { cls: (child.className || '').toString().slice(0, 60), top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height), topPct: pct(r.top), bottomPct: pct(r.bottom) };
    });
  }
  const scrollers = ['[class*="__registryScroll"]', '[class*="__inspector"] .dev-panel__body'];
  for (const selector of scrollers) {
    const element = document.querySelector(selector);
    out.scroll[selector] = element ? { clientHeight: element.clientHeight, scrollHeight: element.scrollHeight, canScroll: element.scrollHeight > element.clientHeight } : null;
  }
  const doc = document.documentElement;
  out.document = { clientHeight: doc.clientHeight, scrollHeight: doc.scrollHeight, clientWidth: doc.clientWidth, scrollWidth: doc.scrollWidth };
  const cs = (selector, props) => {
    const element = document.querySelector(selector);
    if (!element) return null;
    const style = getComputedStyle(element);
    const result = {};
    for (const p of props) result[p] = style.getPropertyValue(p);
    return result;
  };
  const boxProps = ['display', 'flex-direction', 'flex', 'flex-grow', 'flex-shrink', 'flex-basis', 'height', 'min-height', 'max-height', 'padding-top', 'padding-bottom', 'margin-top', 'margin-bottom', 'box-sizing', 'overflow-y', 'gap', 'grid-template-rows'];
  out.computed = {
    shellContent: cs('.dev-shell__content', boxProps),
    crumb: cs('.dev-crumb', boxProps),
    devRoute: cs('.dev-route', boxProps),
    stage: cs('.knoux-stage', boxProps),
    stageHud: cs('.knoux-stage__hud', boxProps),
    hub: cs('[class*="__hub"]', boxProps),
    hubMain: cs('[class*="__hubMain"]', boxProps),
    registryPane: cs('[class*="__registryPane"]', boxProps),
  };
  return out;
});

console.log(JSON.stringify(report, null, 2));
await context.close();
await browser.close();
