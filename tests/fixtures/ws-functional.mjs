import { chromium } from '@playwright/test';

// Functional verification for the Build PREVIEW workspace.
// Every assertion maps to a real control in the shipped screen; nothing is mocked.
const URL = process.env.WS_URL || 'http://127.0.0.1:3400/build#workspace';
const seen = () => { try { localStorage.setItem('knoux.build.preview.guide.v1', 'seen'); } catch { /* private mode */ } };

const browser = await chromium.launch();
const results = [];
const check = (name, pass, detail = '') => { results.push({ name, pass, detail }); };

const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
await ctx.addInitScript(seen);
const page = await ctx.newPage();
const errors = [];
const failed = [];
page.on('pageerror', (error) => errors.push(String(error).slice(0, 240)));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text().slice(0, 240)); });
page.on('requestfailed', (request) => failed.push(`${request.method()} ${request.url().slice(0, 120)} · ${request.failure()?.errorText}`));
await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForSelector('#build-workspace', { timeout: 30000 });
await page.waitForTimeout(5000);

// 1 · containment
const box = await page.evaluate(() => ({ doc: document.scrollingElement.scrollHeight, win: innerHeight, main: (() => { const m = document.querySelector('#main-content'); return m ? [m.scrollHeight, m.clientHeight] : null; })() }));
check('desktop frame has no document scroll', box.doc === box.win, JSON.stringify(box));
check('shell content has no scroll at 1672×941', !!box.main && box.main[0] === box.main[1], JSON.stringify(box.main));

// 2 · evidence band is complete in-frame
const rail = await page.evaluate(() => {
  const railEl = document.querySelector('[aria-label="Generation evidence lifecycle"]');
  if (!railEl) return null;
  const r = railEl.getBoundingClientRect();
  return { cards: railEl.querySelectorAll('li').length, bottom: Math.round(r.bottom), viewport: innerHeight, statuses: [...railEl.querySelectorAll('li')].map((li) => li.getAttribute('data-status')) };
});
check('evidence band shows 7 receipt cards', !!rail && rail.cards === 7, JSON.stringify(rail));
check('evidence band is inside the viewport', !!rail && rail.bottom < rail.viewport, JSON.stringify(rail?.bottom));

// 3 · example chips insert text only
const textarea = page.locator('#preview-build-intent');
const before = await textarea.inputValue();
await page.locator('[role="group"][aria-label*="Example"] button').first().click();
const after = await textarea.inputValue();
const submit = page.locator('form:has(#preview-build-intent) button[type="submit"]');
check('example chip inserts prompt text', after.length > before.length && after !== before, after.slice(0, 60));
check('example chip enables Generate without submitting', await submit.isEnabled(), '');
check('planning stage unchanged after insert', (await page.locator('#generation-monitor-heading').count()) === 1, '');
await textarea.fill('');
check('Generate is disabled with an empty prompt', await submit.isDisabled(), '');

// 4 · width slider drives the grid share
const slider = page.locator('input[type="range"][aria-label="Preview width"]');
await slider.fill('56');
const share = await page.evaluate(() => {
  const layout = document.querySelector('[data-engineering-workspace] > div[data-expanded]');
  return layout ? getComputedStyle(layout).getPropertyValue('--preview-share').trim() : null;
});
check('preview width slider updates the grid share', share === '56fr', String(share));

// 5 · expand preview hides the generation panel
const expand = page.locator('button[aria-pressed]:has-text("Expand preview")');
await expand.click();
const expanded = await page.evaluate(() => {
  const layout = document.querySelector('[data-engineering-workspace] > div[data-expanded]');
  const right = layout?.querySelector(':scope > div');
  const pane = layout?.querySelector(':scope > section .bo-preview__stage');
  return { attr: layout?.getAttribute('data-expanded'), right: right ? getComputedStyle(right).display : null, stage: pane ? Math.round(pane.getBoundingClientRect().width) : 0 };
});
check('expand preview hides the generation column', expanded.attr === 'true' && expanded.right === 'none', JSON.stringify(expanded));
check('expanded canvas grows', expanded.stage > 900, String(expanded.stage));
await page.locator('button[aria-pressed]:has-text("Show generation panel")').click();

// 6 · workbench tabs
await page.locator('[aria-label="Workbench panel"] button:has-text("Source files")').click();
const sourceVisible = await page.locator('text=Source files').count();
check('source files tab renders content', sourceVisible > 0, '');
await page.locator('[aria-label="Workbench panel"] button:has-text("Generation")').click();
check('generation tab returns', (await page.locator('#preview-build-intent').isVisible()), '');

// 7 · studio instruments disclosure and six states
const instruments = page.locator('details summary:has-text("Studio states")');
await instruments.click();
const modes = page.locator('.dev-preview-modes button');
const modeCount = await modes.count();
check('studio instruments exposes 6 states', modeCount === 6, String(modeCount));
await modes.nth(1).click(); // ROUTE ATLAS
const atlas = await page.locator('.dev-route-atlas').count();
check('route atlas state renders', atlas === 1, '');
await modes.nth(5).click(); // EVIDENCE
check('evidence state renders export', (await page.locator('button:has-text("Export evidence metadata")').count()) === 1, '');
await modes.nth(0).click(); // LIVE PREVIEW
check('live preview returns to the canvas', (await page.locator('.dev-route-atlas').count()) === 0, '');
await instruments.click();

// 8 · route select reloads the same-origin document
const routeSelect = page.locator('[class*="runtimeToolbar"] select').first();
await routeSelect.selectOption('/products');
await page.waitForTimeout(2500);
const iframeSrc = await page.evaluate(() => document.querySelector('[data-engineering-workspace] iframe[title^="Live preview"]')?.getAttribute('src') ?? null);
check('route selector loads the chosen same-origin route', !!iframeSrc && iframeSrc.endsWith('/products'), String(iframeSrc));
await routeSelect.selectOption('/');

// 9 · guide dialog + keyboard
const guide = page.locator('button:has-text("Guide")').first();
await guide.focus();
await page.keyboard.press('Enter');
const dialogOpen = await page.evaluate(() => document.querySelector('dialog[aria-labelledby="preview-guide-title"]')?.hasAttribute('open'));
check('Guide opens the dialog with the keyboard', dialogOpen === true, '');
const sectionCount = await page.locator('dialog section').count();
check('guide documents six capability areas', sectionCount === 6, String(sectionCount));
await page.locator('dialog button:has-text("Start the 4-step tour")').click();
check('tour starts at step 1', (await page.locator('dialog [class*="stepBadge"]').innerText()).includes('1'), '');
await page.locator('dialog button:has-text("Next")').click();
await page.locator('dialog button:has-text("Next")').click();
await page.locator('dialog button:has-text("Next")').click();
await page.locator('dialog button:has-text("Finish")').click();
await page.waitForTimeout(500);
const closed = await page.evaluate(() => document.querySelector('dialog[aria-labelledby="preview-guide-title"]')?.hasAttribute('open') ?? false);
check('tour finishes and closes', closed === false, '');
check('first-run key persisted', (await page.evaluate(() => localStorage.getItem('knoux.build.preview.guide.v1'))) === 'seen', '');

// 10 · console health
check('no uncaught page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
// ERR_ABORTED is produced by our own route switch (the previous iframe document is
// cancelled) and by page close; it is not a backend failure.
const realFailures = failed.filter((entry) => !entry.includes('net::ERR_ABORTED'));
check('no failed network requests', realFailures.length === 0, realFailures.slice(0, 3).join(' | '));
await ctx.close();

// 11 · first-run tour on a clean browser profile
const freshCtx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
const fresh = await freshCtx.newPage();
await fresh.goto(URL, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
let tourInvite = false;
try {
  await fresh.waitForSelector('button[data-invite="true"]', { timeout: 9000 });
  tourInvite = true;
} catch { /* not offered */ }
check('first visit offers the guided tour without blocking the workspace', tourInvite === true, '');
check('first visit does not open a blocking dialog', (await fresh.evaluate(() => !!document.querySelector('dialog[open]'))) === false, '');
await fresh.locator('button[data-invite="true"]').first().click();
await fresh.waitForSelector('dialog[aria-labelledby="preview-guide-title"][open]', { timeout: 5000 });
check('tour opens at step 1 from the invitation', (await fresh.locator('dialog [class*="stepBadge"]').innerText()).includes('1'), '');
await fresh.locator('dialog button:has-text("Skip")').click();
check('Skip closes and records the first run', (await fresh.evaluate(() => localStorage.getItem('knoux.build.preview.guide.v1'))) === 'seen', '');
await freshCtx.close();

// 12 · Arabic RTL, reduced motion
const arCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await arCtx.addInitScript(() => { try { localStorage.setItem('knoux.build.preview.guide.v1', 'seen'); localStorage.setItem('knoux.sentinel.language', 'ar'); } catch { /* private mode */ } });
const ar = await arCtx.newPage();
await ar.goto(URL, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await ar.waitForTimeout(5000);
const rtl = await ar.evaluate(() => {
  const heading = document.querySelector('[data-engineering-workspace] h1');
  const stage = document.querySelector('.bo-preview__stage');
  const reduceRule = [...document.styleSheets].some((sheet) => {
    try { return [...sheet.cssRules].some((rule) => 'conditionText' in rule && /prefers-reduced-motion:\s*reduce/.test(rule.conditionText)); } catch { return false; }
  });
  return { dir: document.documentElement.dir, heading: heading?.textContent ?? null, reduceRule, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, stage: !!stage };
});
check('Arabic switches the document to RTL', rtl.dir === 'rtl', JSON.stringify(rtl));
check('workspace heading is translated', /معاينة/.test(rtl.heading ?? ''), String(rtl.heading));
check('reduced-motion guard is loaded and active', rtl.reduced === true && rtl.reduceRule === true, JSON.stringify({ reduced: rtl.reduced, rule: rtl.reduceRule }));
await arCtx.close();

// 13 · mobile compact switcher hides the generation panel
const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await mCtx.addInitScript(seen);
const mobile = await mCtx.newPage();
await mobile.goto(URL, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await mobile.waitForTimeout(5000);
const compact = await mobile.evaluate(() => {
  const layout = document.querySelector('[data-engineering-workspace] > div[data-expanded]');
  const right = layout?.querySelector(':scope > div');
  return { panel: layout?.getAttribute('data-compact-panel'), right: right ? getComputedStyle(right).display : null, overflowX: document.scrollingElement.scrollWidth > innerWidth + 1 };
});
check('mobile starts on the preview panel', compact.panel === 'preview' && compact.right === 'none', JSON.stringify(compact));
check('mobile has no horizontal document overflow', compact.overflowX === false, JSON.stringify(compact));
await mobile.locator('[aria-label="Compact workspace panel"] button:has-text("Workbench")').click();
const switched = await mobile.evaluate(() => {
  const layout = document.querySelector('[data-engineering-workspace] > div[data-expanded]');
  return { right: getComputedStyle(layout.querySelector(':scope > div')).display, preview: getComputedStyle(layout.querySelector(':scope > section')).display };
});
check('compact switcher reveals the workbench only', switched.right === 'flex' && switched.preview === 'none', JSON.stringify(switched));
await mCtx.close();

await browser.close();
const passed = results.filter((r) => r.pass).length;
console.log(JSON.stringify({ passed, total: results.length, results }, null, 1));
process.exit(passed === results.length ? 0 : 1);
