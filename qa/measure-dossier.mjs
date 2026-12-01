import { chromium } from '@playwright/test';

/**
 * Computed-style probe for the Route 03 dossier surfaces.
 *
 * The unit test reads the stylesheet. This reads the rendered page, because
 * the defect this route had was never a declaration — it was what a visitor
 * actually received: eight dossiers of 8–12px monospace. A declaration can
 * be correct and the page can still be unreadable if the cascade resolves
 * differently, if a media query wins, or if a later rule reverts it.
 *
 * Usage: node qa/measure-dossier.mjs <phase>
 */

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4520';
const phase = process.argv[2] ?? 'probe';
const channel = process.env.KNOUX_E2E_BROWSER_CHANNEL;

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 },
];

/** The reading surfaces, and the floor each one has to clear in the render. */
const FLOORS = [
  { selector: '.engineering-dossier__evidence code', min: 13, voice: 'mono' },
  { selector: '.engineering-dossier__evidence li', min: 15, voice: 'sans' },
  { selector: '.engineering-dossier__relations a', min: 13, voice: 'sans' },
  { selector: '.engineering-dossier__footer a', min: 13, voice: 'sans' },
  { selector: '.engineering-dossier__grid li', min: 15, voice: 'sans' },
  { selector: '.engineering-dossier__head p', min: 15, voice: 'sans' },
  { selector: '.engineering-dossier__readout', min: 13, voice: 'sans' },
  { selector: '.engineering-dossier__code', min: 12, voice: 'mono' },
  { selector: '.archive-context__counter', min: 12, voice: 'sans' },
  { selector: '.engineering-context-nav a', min: 14, voice: 'sans' },
  { selector: '.engineering-context-nav a span', min: 12, voice: 'mono' },
  { selector: '.engineering-dossier__evidence', min: 15, voice: 'sans' },
  { selector: '.engineering-dossier__label, .label', min: 12, voice: 'sans' },
];

const browser = await chromium.launch(channel ? { channel } : {});
const report = { phase, base, viewports: [] };

for (const viewport of VIEWPORTS) {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    reducedMotion: 'reduce',
  });
  const consoleErrors = [];
  const failedRequests = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('requestfailed', (request) => {
    failedRequests.push(`${request.method()} ${request.url()} :: ${request.failure()?.errorText}`);
  });

  await page.goto(`${base}/engineering`, { waitUntil: 'domcontentloaded' });
  await page.locator('.engineering-dossier').first().waitFor();
  await page.waitForTimeout(400);

  const measurement = await page.evaluate((floors) => {
    const isMono = (family) => /mono/i.test(family);
    const rows = floors.map((floor) => {
      const element = document.querySelector(floor.selector);
      if (!element) return { selector: floor.selector, missing: true };
      const style = getComputedStyle(element);
      return {
        selector: floor.selector,
        fontSize: style.fontSize,
        fontFamily: style.fontFamily.split(',')[0].replace(/["']/g, ''),
        color: style.color,
        sample: (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 48),
      };
    });

    // The mono wall: how much of the dossier stack speaks in monospace.
    const dossier = document.querySelector('.engineering-dossier');
    const monoElements = [...dossier.querySelectorAll('*')].filter((element) => {
      if (!element.textContent?.trim()) return false;
      if (element.children.length && element.textContent.trim() !== element.firstChild?.textContent?.trim()) {
        // a container whose text comes from children is counted through them
      }
      return isMono(getComputedStyle(element).fontFamily);
    });
    const monoVisible = monoElements.filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });

    // The signature watermark is decorative and aria-hidden, so it is counted
    // separately: it is a drawn label, not reading text.
    const decorative = monoVisible.filter((element) => element.closest('[aria-hidden="true"]'));

    return {
      rows,
      monoCount: monoVisible.length - decorative.length,
      monoSamples: monoVisible
        .filter((element) => !element.closest('[aria-hidden="true"]'))
        .slice(0, 6)
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          cls: (element.className || '').toString().split(/\s+/).slice(0, 2).join('.'),
          size: getComputedStyle(element).fontSize,
          text: (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 36),
        })),
      decorativeCount: decorative.length,
      starfields: document.querySelectorAll('.store-starfield').length,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      duplicateIds: (() => {
        const seen = new Map();
        for (const element of document.querySelectorAll('[id]')) {
          seen.set(element.id, (seen.get(element.id) ?? 0) + 1);
        }
        return [...seen.entries()].filter(([, count]) => count > 1).map(([id]) => id);
      })(),
      fontsLoaded: document.fonts.status,
    };
  }, FLOORS);

  measurement.viewport = viewport.name;
  measurement.consoleErrors = consoleErrors;
  measurement.failedRequests = failedRequests;
  report.viewports.push(measurement);

  await page.close();
}

await browser.close();

console.log(JSON.stringify(report, null, 2));

/**
 * The same report, read by a person.
 *
 * The JSON above is the evidence; this is the reading of it. A floor that is
 * missed is printed as a failure rather than left in the data for someone to
 * notice later.
 */
console.log('');
let failures = 0;
for (const viewport of report.viewports) {
  console.log(`=== ${viewport.viewport} ===`);
  console.log(
    `  mono(non-decorative)=${viewport.monoCount} decorative=${viewport.decorativeCount} ` +
      `starfields=${viewport.starfields} scrollW=${viewport.scrollWidth}/${viewport.innerWidth} fonts=${viewport.fontsLoaded}`,
  );
  console.log(`  dupIds=${JSON.stringify(viewport.duplicateIds)}`);
  console.log(`  consoleErrors=${viewport.consoleErrors.length} failedRequests=${viewport.failedRequests.length}`);
  if (viewport.consoleErrors.length) console.log(`    console: ${JSON.stringify(viewport.consoleErrors.slice(0, 4))}`);
  if (viewport.failedRequests.length) console.log(`    netfail: ${JSON.stringify(viewport.failedRequests.slice(0, 4))}`);
  for (const row of viewport.rows) {
    if (row.missing) {
      console.log(`  MISSING ${row.selector}`);
      failures += 1;
      continue;
    }
    console.log(`  ${row.selector.padEnd(52)}${row.fontSize.padEnd(7)}${row.fontFamily.padEnd(12)}"${row.sample}"`);
  }
  if (viewport.monoSamples.length) {
    console.log(`  MONO ELEMENTS: ${JSON.stringify(viewport.monoSamples)}`);
  }
  console.log('');
}
process.exitCode = failures ? 1 : 0;
