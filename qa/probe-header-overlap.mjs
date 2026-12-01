import { chromium } from '@playwright/test';

/**
 * Does the sticky site header cover the dossier when a visitor scrolls to it?
 *
 * The close-up capture photographs the element, and the sticky header is
 * painted over whatever is beneath it in the viewport. That is a capture
 * artefact, not necessarily a layout defect — but it would be a real defect
 * for a visitor if the header covers the title of the dossier they just
 * navigated to. This measures the actual overlap at the scroll position the
 * in-page link produces.
 */

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4520';
const browser = await chromium.launch({ channel: 'chrome' });

for (const [label, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['tablet', { width: 820, height: 1180 }],
  ['mobile', { width: 390, height: 844 }],
]) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  await page.goto(`${base}/engineering`, { waitUntil: 'domcontentloaded' });
  await page.locator('.engineering-dossier').first().waitFor();

  // Follow the real in-page link, the way a visitor does.
  await page.getByRole('link', { name: 'Read the complete dossier' }).click();
  await page.waitForTimeout(700);

  const probe = await page.evaluate(() => {
    const header = document.querySelector('header');
    const headerBox = header?.getBoundingClientRect();
    const targets = [
      ['dossier h2', document.querySelector('.engineering-dossier__head h2')],
      ['dossier label', document.querySelector('.engineering-dossier__head .label')],
      ['dossier statement', document.querySelector('.engineering-dossier__head p')],
      ['evidence block', document.querySelector('.engineering-dossier__evidence')],
    ];
    const rows = targets.map(([name, element]) => {
      if (!element) return { name, missing: true };
      const box = element.getBoundingClientRect();
      const covered = headerBox
        ? Math.max(0, Math.min(box.bottom, headerBox.bottom) - Math.max(box.top, headerBox.top))
        : 0;
      return {
        name,
        top: Math.round(box.top),
        bottom: Math.round(box.bottom),
        coveredByHeader: Math.round(covered),
        fullyCovered: covered > 0 && covered >= box.height - 2,
      };
    });
    return {
      headerHeight: headerBox ? Math.round(headerBox.height) : null,
      headerPosition: headerBox ? getComputedStyle(document.querySelector('header')).position : null,
      scrollY: Math.round(window.scrollY),
      rows,
    };
  });

  console.log(`=== ${label} ===`);
  console.log(`  header: ${probe.headerPosition} height=${probe.headerHeight} scrollY=${probe.scrollY}`);
  for (const row of probe.rows) {
    console.log(
      `  ${row.name.padEnd(20)} top=${String(row.top).padEnd(6)} bottom=${String(row.bottom).padEnd(6)} covered=${row.coveredByHeader}px fullyCovered=${row.fullyCovered}`,
    );
  }
  await page.close();
}

await browser.close();
