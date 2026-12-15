import { chromium } from '@playwright/test';
const url = process.argv[2] || 'http://127.0.0.1:3400/build#workspace';
const W = Number(process.argv[3] || 1672);
const H = Number(process.argv[4] || 941);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForSelector('#build-workspace', { timeout: 30000 }).catch(() => {});
await page.waitForTimeout(4000);
const info = await page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return {
      y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width), bottom: Math.round(r.bottom),
      scrollH: el.scrollHeight, clientH: el.clientHeight, overflowY: s.overflowY, display: s.display,
      flex: s.flex, minH: s.minHeight, maxH: s.maxHeight, align: s.alignItems, pad: s.padding,
    };
  };
  const sels = {
    main: '#main-content',
    crumb: '.dev-crumb',
    observatory: '#build-workspace',
    stageHead: '.dev-stage-head',
    contextRail: '.dev-context-rail',
    ws: '[data-engineering-workspace]',
    wsHead: '[data-engineering-workspace] > header',
    wsLayout: '[data-engineering-workspace] > div:nth-of-type(3)',
    preview: '[data-engineering-workspace] section[aria-label="Preview workspace"]',
    pane: '[data-engineering-workspace] section[aria-label="Preview workspace"] .bo-pane',
    paneHead: '[data-engineering-workspace] section[aria-label="Preview workspace"] .bo-pane__head',
    paneBody: '[data-engineering-workspace] section[aria-label="Preview workspace"] .bo-pane__body',
    routeBar: '[data-engineering-workspace] [class*="runtimeToolbar"]',
    constellation: '[data-engineering-workspace] .dev-viewport-constellation',
    modes: '[data-engineering-workspace] .dev-preview-modes',
    inspector: '[data-engineering-workspace] [class*="inspectorControls"]',
    previewBox: '[data-engineering-workspace] .bo-preview',
    stage: '[data-engineering-workspace] .bo-preview__stage',
    scaled: '[data-engineering-workspace] .bo-preview__scaled',
    transfer: '[data-engineering-workspace] [class*="transfer"]',
    halo: '[data-engineering-workspace] .dev-preview-halo',
    workbench: '[data-engineering-workspace] [class*="workbench"]',
    wbControls: '[data-engineering-workspace] [class*="workbenchControls"]',
    monitor: '[data-engineering-workspace] [class*="monitor"]',
    rail: '[aria-label="Generation evidence lifecycle"]',
  };
  const out = {};
  for (const [k, sel] of Object.entries(sels)) out[k] = pick(sel);
  const doc = document.scrollingElement;
  out.doc = { scrollH: doc.scrollHeight, clientH: doc.clientHeight, scrollTop: doc.scrollTop };
  const main = document.querySelector('#main-content');
  if (main) out.main.scrollTop = main.scrollTop;
  const strip = document.querySelector('[data-engineering-workspace] [class*="intelligence-strip"]');
  if (strip) out.strip = { h: Math.round(strip.getBoundingClientRect().height), scrollH: strip.scrollHeight, clientH: strip.clientHeight, overflowY: getComputedStyle(strip).overflowY };
  const stripText = document.querySelector('[data-engineering-workspace] [class*="intelligence-strip"] p, [data-engineering-workspace] [class*="intelligence-strip"] small, [data-engineering-workspace] [class*="intelligence-strip"] [class*="meta"]');
  if (stripText) {
    const r = stripText.getBoundingClientRect(); const s = getComputedStyle(stripText);
    out.stripText = { text: stripText.textContent?.slice(0, 80), y: Math.round(r.y), h: Math.round(r.height), lineH: s.lineHeight, fontSize: s.fontSize, overflow: s.overflow, clip: r.bottom > strip.getBoundingClientRect().bottom };
  }
  out.statuses = [...document.querySelectorAll('[aria-label="Generation evidence lifecycle"] li')].map((li) => li.getAttribute('data-status'));
  out.wbChildren = [...document.querySelectorAll('[data-engineering-workspace] [class*="workbench"] > div')].map((d) => ({ hidden: d.hasAttribute('hidden'), h: Math.round(d.getBoundingClientRect().height), scrollH: d.scrollHeight, clientH: d.clientHeight, oy: getComputedStyle(d).overflowY }));
  return out;
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
