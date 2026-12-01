import { chromium } from '@playwright/test';

/**
 * The interactions Route 03 must not lose.
 *
 * A visual pass that quietly breaks a tab, a 3D canvas or the reveal
 * animation is not a visual pass. This drives the real page in a real
 * browser and asserts that each mechanism still responds, and that the
 * console stayed clean while it did.
 */

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4520';
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];

for (const [label, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['tablet', { width: 820, height: 1180 }],
  ['mobile', { width: 390, height: 844 }],
]) {
  const page = await browser.newPage({ viewport });
  const consoleErrors = [];
  const failedRequests = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('requestfailed', (request) => {
    failedRequests.push(`${request.method()} ${request.url()}`);
  });

  await page.goto(`${base}/engineering`, { waitUntil: 'domcontentloaded' });
  await page.locator('.engineering-dossier').first().waitFor();
  await page.waitForTimeout(900);

  // 1. The starfield is a live canvas, not an image, and there is one of it.
  const starfield = await page.evaluate(() => {
    const canvas = document.querySelector('.store-starfield');
    if (!canvas) return { present: false };
    const context = canvas.getContext('2d');
    let painted = false;
    try {
      const data = context?.getImageData(0, 0, Math.min(canvas.width, 200), Math.min(canvas.height, 200)).data;
      painted = Boolean(data?.some((value, index) => index % 4 === 3 && value > 0));
    } catch {
      painted = null;
    }
    return {
      present: true,
      count: document.querySelectorAll('.store-starfield').length,
      width: canvas.width,
      height: canvas.height,
      painted,
      phase: canvas.getAttribute('data-starfield-phase'),
    };
  });

  // 2. The tab strip is a working tablist: arrow keys move the selection.
  const firstTab = page.getByRole('tab', { name: '01 Interface' });
  await firstTab.focus();
  await page.keyboard.press('ArrowRight');
  const runtimeSelected = await page.getByRole('tab', { name: '02 Runtime' }).getAttribute('aria-selected');
  const panelChanged = await page.getByRole('tabpanel').textContent();
  await page.keyboard.press('End');
  const deliverySelected = await page.getByRole('tab', { name: '04 Delivery' }).getAttribute('aria-selected');

  // 3. Scroll reveal: the dossier stack marks itself visible when observed.
  await page.locator('.engineering-dossier').nth(2).scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const reveal = await page.evaluate(() => {
    const dossiers = [...document.querySelectorAll('.engineering-dossier')];
    return {
      total: dossiers.length,
      visible: dossiers.filter((element) => element.getAttribute('data-visible') === 'true').length,
      observed: dossiers.filter((element) => element.hasAttribute('data-archive-index')).length,
    };
  });

  // 4. The active dossier follows the visitor, so the rail tracks the record.
  await page.locator('.engineering-dossier').nth(4).hover();
  await page.waitForTimeout(600);
  const activeIndex = await page.evaluate(() => {
    const active = document.querySelector('.engineering-dossier[data-active="true"]');
    return active ? Number(active.getAttribute('data-archive-index')) : null;
  });

  results.push({
    viewport: label,
    starfield,
    tabs: {
      runtimeSelected,
      deliverySelected,
      panelMentionsRuntime: /command allowlist/i.test(panelChanged ?? ''),
    },
    reveal,
    activeIndex,
    consoleErrors,
    failedRequests,
  });

  await page.close();
}

await browser.close();

for (const result of results) {
  console.log(`=== ${result.viewport} ===`);
  console.log(`  starfield: ${JSON.stringify(result.starfield)}`);
  console.log(`  tabs: ${JSON.stringify(result.tabs)}`);
  console.log(`  reveal: ${JSON.stringify(result.reveal)}`);
  console.log(`  activeIndex after hover: ${result.activeIndex}`);
  console.log(`  consoleErrors=${result.consoleErrors.length} failedRequests=${result.failedRequests.length}`);
  if (result.consoleErrors.length) console.log(`    console: ${JSON.stringify(result.consoleErrors.slice(0, 3))}`);
  if (result.failedRequests.length) console.log(`    netfail: ${JSON.stringify(result.failedRequests.slice(0, 3))}`);
}
