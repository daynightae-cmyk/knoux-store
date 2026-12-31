import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://127.0.0.1:3314';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'en');
  sessionStorage.setItem('knoux-dev-entry-intent', 'Build a real project');
});
const page = await context.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 200)));

const vis = (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { w: Math.round(r.width), h: Math.round(r.height), display: cs.display, vis: cs.visibility }; }), sel);

await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3500);
await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'PREVIEW' }).click();
await page.waitForTimeout(3500);

const frame = page.locator('iframe[title^="Live preview"]').first();
console.log('iframe count', await frame.count());
console.log('iframe attrs', await frame.evaluate((f) => ({ dw: f.dataset.deviceWidth, dh: f.dataset.deviceHeight, title: f.title })));
console.log('modes', await vis('.dev-preview-modes button'));

// device switch
await page.getByLabel('Preview device').selectOption('phone');
await page.waitForTimeout(1200);
console.log('after device phone', await frame.evaluate((f) => ({ dw: f.dataset.deviceWidth, dh: f.dataset.deviceHeight })));
await page.getByLabel('Preview device').selectOption('tablet');
await page.waitForTimeout(1200);
console.log('after device tablet', await frame.evaluate((f) => ({ dw: f.dataset.deviceWidth, dh: f.dataset.deviceHeight })));

// INSPECT header button
const inspectVis = page.getByRole('button', { name: 'INSPECT', exact: true }).filter({ visible: true });
console.log('visible INSPECT count', await inspectVis.count());
await inspectVis.first().click();
await page.waitForTimeout(500);
console.log('inspect state', await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'INSPECT').map((b) => ({ pressed: b.getAttribute('aria-pressed'), hidden: b.getBoundingClientRect().width === 0 }))));

// CONSOLE mode
const modes = page.locator('.dev-preview-modes');
await modes.getByRole('button', { name: 'CONSOLE', exact: true }).click();
await page.waitForTimeout(500);
console.log('console section', await vis('section'));
const cf = await (await frame.elementHandle()).contentFrame();
console.log('frame url', cf?.url());
await cf.evaluate(() => { console.error('Probe observation token=SECRET'); const img = new Image(); img.src = '/not-a-real-preview-image.png?token=SECRET'; document.body.append(img); });
await page.waitForTimeout(2000);
console.log('console lines', await page.evaluate(() => [...document.querySelectorAll('.dev-console-line')].map((x) => ({ text: x.textContent?.slice(0, 140), h: Math.round(x.getBoundingClientRect().height), parentDisplay: getComputedStyle(x.parentElement).display, sectionDisplay: getComputedStyle(x.closest('section')).display }))));

// ACCESSIBILITY mode
await modes.getByRole('button', { name: 'ACCESSIBILITY', exact: true }).click();
await page.waitForTimeout(500);
const readBtn = page.getByRole('button', { name: 'READ SEMANTIC DOM' });
console.log('READ SEMANTIC DOM count', await readBtn.count(), 'visible', await readBtn.isVisible().catch(() => false));
if (await readBtn.count()) { await readBtn.first().click({ timeout: 3000 }).catch((e) => console.log('read click fail', String(e).slice(0, 100))); await page.waitForTimeout(800); }
console.log('semantic rows', await page.evaluate(() => [...document.querySelectorAll('.dev-semantic-row')].slice(0, 3).map((x) => ({ t: x.textContent?.slice(0, 60), h: Math.round(x.getBoundingClientRect().height), sectionDisplay: getComputedStyle(x.closest('section')).display }))));
console.log('halo', await page.evaluate(() => [...document.querySelectorAll('.dev-preview-halo')].map((x) => getComputedStyle(x).display + ' | ' + x.textContent?.slice(0, 120))));

// EVIDENCE mode
await modes.getByRole('button', { name: 'EVIDENCE', exact: true }).click();
await page.waitForTimeout(500);
console.log('evidence buttons', await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /EVIDENCE|SCREENSHOT/.test(b.textContent || '')).map((b) => ({ t: b.textContent?.trim().slice(0, 40), disabled: b.disabled, h: Math.round(b.getBoundingClientRect().height), sectionDisplay: b.closest('section') ? getComputedStyle(b.closest('section')).display : 'no-section' }))));

await page.screenshot({ path: 'qa/visual-parity/_probe-r3preview.png' });
await browser.close();
