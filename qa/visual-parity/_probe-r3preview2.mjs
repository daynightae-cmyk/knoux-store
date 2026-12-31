import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://127.0.0.1:3314';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'en');
  sessionStorage.setItem('knoux-dev-entry-intent', 'Build a real project');
});
const page = await context.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 200)));

await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);
console.log('footer facts', await page.locator('.r3-footer__facts').textContent());
await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'PREVIEW' }).click();
await page.waitForTimeout(3500);
const frame = page.locator('iframe[title^="Live preview"]').first();
await frame.waitFor({ timeout: 20000 });
const inspect = page.getByRole('button', { name: 'INSPECT', exact: true }).filter({ visible: true });
console.log('INSPECT disabled?', await inspect.first().isDisabled());
await inspect.first().click();
const cf = await (await frame.elementHandle()).contentFrame();
await cf.locator('h1, header, body').first().click({ position: { x: 5, y: 5 }, timeout: 5000 }).catch((e) => console.log('frame click err', String(e).slice(0, 160)));
await page.waitForTimeout(800);
console.log('inspector text', await page.evaluate(() => [...document.querySelectorAll('section')].map((s) => (s.getAttribute('aria-label') || '') + ' :: ' + (s.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 120)).filter((t) => /DOM inspector|SOURCE MAPPING|Element/i.test(t))));

const modes = page.locator('.dev-preview-modes');
await modes.getByRole('button', { name: 'ACCESSIBILITY', exact: true }).click();
await page.waitForTimeout(500);
const readBtn = page.getByRole('button', { name: 'READ SEMANTIC DOM', exact: true });
console.log('readBtn', await readBtn.count(), await readBtn.first().isVisible(), await readBtn.first().isEnabled());
console.log('readBtn box', await readBtn.first().boundingBox());
try {
  await readBtn.first().click({ timeout: 8000 });
  console.log('read clicked');
} catch (e) { console.log('read click err', String(e).slice(0, 600)); }
await page.waitForTimeout(800);
console.log('semantic rows', await page.evaluate(() => [...document.querySelectorAll('.dev-semantic-row')].slice(0, 3).map((x) => x.textContent?.slice(0, 80))));

// EVIDENCE download
await modes.getByRole('button', { name: 'EVIDENCE', exact: true }).click();
await page.waitForTimeout(400);
const dl = page.waitForEvent('download', { timeout: 15000 }).catch((e) => null);
await page.getByRole('button', { name: 'EXPORT EVIDENCE METADATA', exact: true }).click();
const download = await dl;
if (download) {
  const path = await download.path();
  const fs = await import('node:fs');
  const json = JSON.parse(fs.readFileSync(path, 'utf8'));
  console.log('download', download.suggestedFilename(), JSON.stringify({ route: json.route, document: json.document, viewport: json.viewport, observations: json.observations?.length, accessibility: json.accessibility?.length, inspected: json.inspected?.tag, screenshot: json.screenshot }));
} else console.log('no download');
console.log('cancel button disabled', await page.getByRole('button', { name: 'CAPTURE SCREENSHOT TO PROJECT' }).isDisabled());
console.log('mark metrics', await page.locator('.dev-living-mark canvas').first().evaluate((c) => ({ particles: c.dataset.particles, sampleMs: c.dataset.sampleMs, motion: c.dataset.motion, loop: c.dataset.loop })));
await browser.close();
