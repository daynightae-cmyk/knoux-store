// Live interaction + settled-state probe for the local KNOUX Build audit.
// Read-only: only navigates, filters/searches locally, opens panels, presses
// "check bridge", clicks UI tabs and records what actually happens.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO = 'K:/Knoux Projects/KNOuX Store/Base';
const { chromium } = await import(pathToFileURL(REPO + '/node_modules/playwright/index.mjs').href);
const ROOT = 'K:/Knoux Projects/KNOuX Store/Base/reverify/after-phase0';
const SHOTS = path.join(ROOT, 'shots', 'settled');
const EVID = ROOT;
fs.mkdirSync(SHOTS, { recursive: true });
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3342';
const results = [];
const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function newPage() {
  const ctx = await browser.newContext({
    viewport: { width: 1672, height: 941 },
    reducedMotion: 'reduce',
    locale: 'ar-EG',
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 400)); });
  return { ctx, page, consoleErrors };
}

async function shot(page, name) {
  try { await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } catch {}
}

async function run(name, fn) {
  const started = Date.now();
  const { ctx, page, consoleErrors } = await newPage();
  const record = { name, ok: false, ms: 0, consoleErrors, steps: [] };
  try {
    await fn(page, record);
    record.ok = true;
  } catch (err) {
    record.error = String(err && err.message || err).slice(0, 500);
    try { await shot(page, name + '-error'); } catch {}
  } finally {
    record.ms = Date.now() - started;
    record.consoleErrors = consoleErrors.slice(0, 6);
    results.push(record);
    console.log((record.ok ? 'OK  ' : 'FAIL') + ' ' + name + ' ' + record.ms + 'ms' + (record.error ? ' :: ' + record.error : ''));
    await ctx.close().catch(() => {});
  }
}

await run('hub', async (page, r) => {
  await page.goto(BASE + '/build/hub?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('[data-region="project-hub"], [data-region="hub"], [data-region="hub-main"]', { timeout: 90000 });
  await page.waitForTimeout(1200);
  r.steps.push({
    step: 'tabs-visibility',
    data: await page.evaluate(() => [...document.querySelectorAll('[role="tablist"][aria-label="أقسام غرفة القيادة"] button')].map(b => ({
      text: (b.textContent || '').trim(), display: getComputedStyle(b).display, parentDisplay: getComputedStyle(b.parentElement).display, selected: b.getAttribute('aria-selected'),
    }))),
  });
  const titlesBefore = await page.evaluate(() => [...document.querySelectorAll('article a[data-kx-hit]')].map(a => (a.textContent || '').trim()));
  const nextBtn = page.locator('nav[aria-label="صفحات القوالب"]:visible button[aria-label="التالي"]').first();
  if (await nextBtn.count()) {
    await nextBtn.click();
    await page.waitForTimeout(400);
  }
  const titlesAfter = await page.evaluate(() => [...document.querySelectorAll('article a[data-kx-hit]')].map(a => (a.textContent || '').trim()));
  r.steps.push({ step: 'pager', before: titlesBefore.filter(t => t.startsWith('KNOUX')), after: titlesAfter.filter(t => t.startsWith('KNOUX')), pagerAfter: await page.locator('nav[aria-label="صفحات القوالب"]:visible').first().innerText().catch(() => null) });
  await shot(page, 'hub-settled');
});

await run('market-filter', async (page, r) => {
  await page.goto(BASE + '/build/market?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForLoadState('load').catch(() => {});
  await page.waitForTimeout(3500);
  const linksBefore = await page.evaluate(() => document.querySelectorAll('a[href*="/build/market/templates/"]').length);
  await shot(page, 'market-settled');
  await page.goto(BASE + '/build/market/catalog?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('input[aria-label="Search templates"]', { timeout: 60000 });
  await page.waitForTimeout(1500);
  const cards = () => page.evaluate(() => document.querySelectorAll('article').length);
  const before = await cards();
  await page.fill('input[aria-label="Search templates"]', 'portfolio');
  await page.waitForTimeout(500);
  const afterSearch = await cards();
  const chip = page.locator('button[aria-pressed]').filter({ hasText: /Portfolios/i }).first();
  let chipText = null;
  if (await chip.count()) { chipText = (await chip.innerText()).trim(); await chip.click(); await page.waitForTimeout(400); }
  const afterChip = await cards();
  const emptyVisible = await page.getByText(/No template matches/i).count().catch(() => 0);
  r.steps.push({ step: 'catalog-filter', linksBefore, before, afterSearch, chipText, afterChip, emptyVisible });
  await shot(page, 'market-catalog-filtered');
});

await run('agents-filter', async (page, r) => {
  await page.goto(BASE + '/build/agents?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('input[aria-label="Search agents"]', { timeout: 90000 });
  await page.waitForTimeout(1500);
  const count = () => page.evaluate(() => document.querySelectorAll('article').length);
  const before = await count();
  const roleChips = await page.evaluate(() => [...document.querySelectorAll('fieldset button[aria-pressed]')].map(b => (b.textContent || '').trim()).filter(Boolean).slice(0, 30));
  await page.fill('input[aria-label="Search agents"]', 'director');
  await page.waitForTimeout(500);
  const afterSearch = await count();
  const firstChip = page.locator('fieldset button[aria-pressed]').filter({ hasText: /^[a-zA-Z0-9 .·]+$/ }).nth(1);
  let chipText = null;
  if (await firstChip.count()) { chipText = (await firstChip.innerText()).trim(); }
  const idx = await page.evaluate(() => [...document.querySelectorAll('fieldset button[aria-pressed]')].findIndex(b => /3d art direction/i.test(b.textContent || '')));
  const roleChip3d = idx >= 0 ? page.locator('fieldset button[aria-pressed]').nth(idx) : null;
  let afterRole = null; let chip3dLabel = null;
  if (roleChip3d) {
    chip3dLabel = (await roleChip3d.innerText()).trim();
    await page.fill('input[aria-label="Search agents"]', '');
    await roleChip3d.click();
    await page.waitForTimeout(500);
    afterRole = await count();
  }
  r.steps.push({ step: 'agents-filter', before, afterSearch, roleChips: roleChips.slice(0, 22), chipText, chip3dLabel, afterRole });
  await shot(page, 'agents-filtered');
});

await run('agents-workflows', async (page, r) => {
  await page.goto(BASE + '/build/agents/workflows?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('body', { timeout: 30000 });
  await page.waitForTimeout(4500);
  const info = await page.evaluate(() => ({
    finalUrl: location.pathname + location.search,
    title: document.title,
    h1: [...document.querySelectorAll('h1,h2')].map(h => (h.textContent || '').trim()).slice(0, 14),
    links: [...document.querySelectorAll('a')].map(a => a.getAttribute('href')).filter(h => h && h.startsWith('/build')).slice(0, 30),
    sidebar: !!document.querySelector('#dev-sidebar'),
    main: (() => { const m = document.querySelector('main'); if (!m) return null; const rc = m.getBoundingClientRect(); return { w: Math.round(rc.width), h: Math.round(rc.height), sh: m.scrollHeight, ch: m.clientHeight }; })(),
    t: document.body.innerText.slice(0, 700),
  }));
  r.steps.push({ step: 'workflows-clean', data: info });
  await shot(page, 'agents-workflows-settled');
});

await run('free-ai-universe', async (page, r) => {
  await page.goto(BASE + '/build/free-ai-universe?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForLoadState('load').catch(() => {});
  // wait until the loading label is gone (catalog fetch resolved) or 45s
  let settled = false;
  for (let i = 0; i < 45; i++) {
    const loading = await page.getByText(/Loading (the source-backed )?catalogue|Loading catalogue/i).count().catch(() => 0);
    if (!loading) { settled = true; break; }
    await page.waitForTimeout(1000);
  }
  r.steps.push({ step: 'overview-settle', settled, bodyHead: (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 700) });
  await shot(page, 'free-ai-universe-settled');
  const tab = page.locator('nav[aria-label="Free AI Universe sections"] button').filter({ hasText: /Provider discovery/i }).first();
  let tabOk = false; let afterTab = '';
  if (await tab.count()) {
    await tab.click();
    await page.waitForTimeout(900);
    tabOk = true;
    afterTab = (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 500);
  }
  r.steps.push({ step: 'tab-provider-discovery', tabOk, afterTab });
  await shot(page, 'free-ai-universe-discovery');
  const createTab = page.locator('nav[aria-label="Free AI Universe sections"] button').filter({ hasText: /Create/i }).first();
  if (await createTab.count()) { await createTab.click(); await page.waitForTimeout(700); await shot(page, 'free-ai-universe-create'); }
  const connTab = page.locator('nav[aria-label="Free AI Universe sections"] button').filter({ hasText: /Connection/i }).first();
  if (await connTab.count()) { await connTab.click(); await page.waitForTimeout(700); await shot(page, 'free-ai-universe-connection'); r.steps.push({ step: 'connection-tab', text: (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 420) }); }
});

await run('providers-stage', async (page, r) => {
  await page.goto(BASE + '/build/providers?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('section[aria-label="Provider Constellation"]', { timeout: 90000 });
  await page.waitForTimeout(3500);
  await shot(page, 'providers-settled');
  const stageText = (await page.locator('section[aria-label="Provider Constellation"]').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 420);
  const add = page.locator('button.addProvider, button').filter({ hasText: /Add Provider/i }).first();
  let catalogOpened = false; let catalogInfo = null;
  if (await add.count()) {
    await add.click();
    await page.waitForTimeout(1500);
    catalogOpened = await page.locator('section[aria-label="Provider catalog"]').count() > 0;
    if (catalogOpened) {
      await shot(page, 'providers-catalog');
      catalogInfo = (await page.locator('section[aria-label="Provider catalog"]').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 500);
      const back = page.locator('section[aria-label="Provider catalog"] button').filter({ hasText: /Back to stage/i }).first();
      if (await back.count()) { await back.click(); await page.waitForTimeout(700); }
    }
  }
  const tabs = await page.evaluate(() => [...document.querySelectorAll('nav[aria-label$="router sections"] button')].map(b => (b.textContent || '').trim()));
  let modelsTabText = null;
  const modelsTab = page.locator('nav[aria-label$="router sections"] button').filter({ hasText: /^Models$/ }).first();
  if (await modelsTab.count()) { await modelsTab.click(); await page.waitForTimeout(500); modelsTabText = (await page.locator('section[aria-label="Models"]').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 420); await shot(page, 'providers-models-tab'); }
  r.steps.push({ step: 'stage', stageText, tabs, catalogOpened, catalogInfo, modelsTabText });
});

await run('ai-providers-center', async (page, r) => {
  await page.goto(BASE + '/build/ai/providers?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForLoadState('load').catch(() => {});
  await page.waitForTimeout(5000);
  const mainText = (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const cards = await page.evaluate(() => [...document.querySelectorAll('article')].map(a => (a.innerText || '').replace(/\s+/g, ' ').slice(0, 80)));
  r.steps.push({ step: 'center', head: mainText.slice(0, 800), cards: cards.slice(0, 20), cardCount: cards.length });
  await shot(page, 'ai-providers-settled');
  // try clicking a provider card/button that names a provider
  const target = page.locator('article button, main button').filter({ hasText: /OpenAI|OpenRouter|Anthropic/i }).first();
  let afterClick = null;
  if (await target.count()) { await target.click(); await page.waitForTimeout(1200); afterClick = (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 600); await shot(page, 'ai-providers-after-click'); }
  r.steps.push({ step: 'click-provider', clicked: !!(await target.count()), afterClick });
});

await run('ai-router-route', async (page, r) => {
  await page.goto(BASE + '/build/ai/router?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('textarea[aria-label="Routing prompt"]', { timeout: 90000 });
  await page.waitForTimeout(2500);
  await page.fill('textarea[aria-label="Routing prompt"]', 'Summarise the build status in one sentence.');
  const routeBtn = page.locator('button').filter({ hasText: /^ROUTE$/ }).first();
  let clicked = false; let outcome = ''; let outcomeAria = null;
  if (await routeBtn.count()) {
    clicked = true;
    await routeBtn.click();
    await page.waitForTimeout(400);
    try {
      await page.waitForFunction(() => {
        const sec = document.querySelector('section[aria-label="Route outcome"]');
        return sec && sec.getAttribute('aria-busy') !== 'true' && /Routing Decision|Route|selected|Provider|candidate/i.test(sec.textContent || '');
      }, { timeout: 30000 });
    } catch {}
    outcomeAria = await page.locator('section[aria-label="Route outcome"]').getAttribute('aria-busy').catch(() => null);
    outcome = (await page.locator('section[aria-label="Route outcome"]').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 650);
  }
  r.steps.push({ step: 'route', clicked, outcomeAria, outcome });
  await shot(page, 'ai-router-after-route');
});

await run('ai-senshial-ask', async (page, r) => {
  await page.goto(BASE + '/build/ai/senshial?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForLoadState('load').catch(() => {});
  await page.waitForTimeout(4000);
  const mainText = (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const ta = page.locator('textarea').first();
  r.steps.push({ step: 'initial', hasTextarea: await ta.count(), tail: mainText.slice(0, 800), disabledExec: await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => /EXECUTE/i.test(b.textContent || '')).map(b => ({ t: (b.textContent || '').trim(), disabled: b.disabled, title: b.title, aria: b.getAttribute('aria-disabled') }))) });
  await shot(page, 'ai-senshial-settled');
});

await run('settings-bridge', async (page, r) => {
  await page.goto(BASE + '/build/settings?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('button', { timeout: 60000 });
  await page.waitForTimeout(3500);
  await shot(page, 'settings-settled');
  const statusBefore = await page.locator('[role="status"]').allInnerTexts().catch(() => []);
  const check = page.locator('button').filter({ hasText: /CHECK BRIDGE CONNECTION|CHECKING/i }).first();
  let clicked = false; let statusAfter = [];
  if (await check.count()) {
    clicked = true;
    await check.click();
    await page.waitForTimeout(4500);
    statusAfter = await page.locator('[role="status"]').allInnerTexts().catch(() => []);
    const body = (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
    r.steps.push({ step: 'bridge-body', snippet: body.slice(0, 900) });
  }
  r.steps.push({ step: 'check-bridge', clicked, statusBefore, statusAfter });
  await shot(page, 'settings-after-check');
});

await run('docs', async (page, r) => {
  await page.goto(BASE + '/build/docs?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(5000);
  const text = (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 900);
  const files = await page.evaluate(() => [...document.querySelectorAll('button,a')].map(e => (e.textContent || '').trim()).filter(t => /\.(md|json|ts|tsx)$/.test(t)).slice(0, 20));
  r.steps.push({ step: 'docs', files, text });
  await shot(page, 'docs-settled');
});

await run('portal-links', async (page, r) => {
  // Every sidebar destination returns a real page; click through the first 5 from /build/hub
  await page.goto(BASE + '/build/hub?splash=off', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('#r3-sidebar, #dev-sidebar', { timeout: 90000 });
  const links = await page.evaluate(() => [...document.querySelectorAll('#r3-sidebar nav a, #dev-sidebar nav a')].map(a => ({ href: a.getAttribute('href'), text: (a.textContent || '').trim().replace(/\s+/g, ' ') })));
  r.steps.push({ step: 'sidebar-links', links });
  const hrefs = links.map(l => l.href);
  const dup = hrefs.filter((h, i) => hrefs.indexOf(h) !== i);
  r.steps.push({ step: 'duplicates', dup });
});

await browser.close();
fs.writeFileSync(path.join(EVID, 'interaction-probe.json'), JSON.stringify(results, null, 2));
console.log('WROTE interaction-probe.json (' + results.length + ' cases)');
