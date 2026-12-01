import { chromium } from '@playwright/test';

/**
 * Computed typography for the Engineering Experience panel.
 *
 * The dossier ledger is checked elsewhere. This is the other half of Route 03:
 * the breadcrumb, the tab strip, the blueprint sheet and the inspector. If a
 * monospace label survives here at an unreadable size, the route still reads
 * as the machine printout it used to be, whatever the dossiers look like.
 */

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4520';
const browser = await chromium.launch({ channel: 'chrome' });

const TARGETS = [
  ['breadcrumb link', 'main nav a'],
  ['breadcrumb current', 'main nav span:last-child'],
  ['eyebrow', 'p[class*="eyebrow"]'],
  ['tab button', '[role="tab"]'],
  ['tab number span', '[role="tab"] span'],
  ['tabpanel', '[role="tabpanel"]'],
  ['blueprint title', '[class*="blueprintTitle"] span'],
  ['axis', '[class*="axis"]'],
  ['node code line', '[class*="node"] > span'],
  ['node title', '[class*="node"] strong'],
  ['node body', '[class*="node"] p'],
  ['inspector h3', '[class*="inspector"] h3'],
  ['inspector eyebrow', '[class*="inspector"] [class*="eyebrow"], [class*="evidence"] [class*="eyebrow"]'],
  ['stage body', '[class*="stageBody"]'],
  ['source link', '[class*="source"] a'],
  ['source caption', '[class*="source"] > span:last-child'],
  ['boundary note', '[class*="boundary"]'],
  ['blueprint note', '[class*="blueprintNote"]'],
];

for (const [label, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['tablet', { width: 820, height: 1180 }],
  ['mobile', { width: 390, height: 844 }],
]) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  const consoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await page.goto(`${base}/engineering`, { waitUntil: 'domcontentloaded' });
  await page.locator('[role="tabpanel"]').first().waitFor();
  await page.waitForTimeout(300);

  console.log(`=== ${label} ===`);
  for (const [name, selector] of TARGETS) {
    const value = await page.evaluate((query) => {
      const element = document.querySelector(query);
      if (!element) return null;
      const text = (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 34);
      if (!text) return null;
      const style = getComputedStyle(element);
      return {
        size: style.fontSize,
        family: /mono/i.test(style.fontFamily) ? 'mono' : style.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
        text,
      };
    }, selector);

    if (value) {
      console.log(`  ${name.padEnd(20)} ${value.size.padEnd(7)}${value.family.padEnd(9)}"${value.text}"`);
    } else {
      console.log(`  ${name.padEnd(20)} not found`);
    }
  }

  const tabCount = await page.getByRole('tab').count();
  await page.getByRole('tab').first().focus();
  await page.keyboard.press('ArrowRight');
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? null);
  console.log(`  tabs=${tabCount} after ArrowRight focused="${focused}" consoleErrors=${consoleErrors.length}`);

  await page.close();
}

await browser.close();
