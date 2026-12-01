import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

/**
 * Close-up evidence of the Route 03 dossier stack.
 *
 * A full-page capture of a 12,000px route cannot show whether a monospace
 * block is readable. This photographs the dossier itself, at the size a
 * visitor meets it.
 *
 * The fixed site header is hidden for the element shot only. It is a separate
 * layer that paints over whatever scrolls beneath it, so a dossier shot taken
 * through it would carry the header's text across the record. The full-page
 * captures still show the header in the place a visitor actually sees it. The
 * style is added to the page and thrown away when the page closes.
 */

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4520';
const phase = process.argv[2] ?? 'before';

const browser = await chromium.launch({ channel: 'chrome' });
const folder = `qa/engineering/detail-${phase}`;
mkdirSync(folder, { recursive: true });

const HIDE_CHROME = '.site-header{visibility:hidden !important}';

for (const [label, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['tablet', { width: 820, height: 1180 }],
  ['mobile', { width: 390, height: 844 }],
]) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  await page.goto(`${base}/engineering`, { waitUntil: 'domcontentloaded' });
  await page.locator('.engineering-dossier').first().waitFor();
  await page.waitForTimeout(300);
  await page.addStyleTag({ content: HIDE_CHROME });

  const dossier = page.locator('.engineering-dossier').first();
  await dossier.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await dossier.screenshot({ path: `${folder}/${label}-dossier-1.png` });

  const evidence = dossier.locator('.engineering-dossier__evidence');
  await evidence.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await evidence.screenshot({ path: `${folder}/${label}-evidence-1.png` });

  const context = page.locator('.archive-context--engineering');
  await context.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await context.screenshot({ path: `${folder}/${label}-context.png` });

  await page.close();
}

console.log(folder);
await browser.close();
