import { chromium } from 'playwright';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { startOwnedServer, stopOwnedServer } from '../scripts/css-integrity.mjs';

/**
 * Capture the Arabic surfaces in Arabic, at the widths the work is reviewed at.
 *
 * The reference sweep mapped three owner originals that are Arabic — the growth
 * campaign studio, the Arabic campaign dashboard and the WordPress "Neon Arabic
 * Workspace" — and captured none of them. This is that capture.
 *
 * The frames come from the default deployment, because these are public
 * surfaces and no workspace grant is involved; the record keeps the direction,
 * language, Arabic codepoint count and overflow beside each frame, so a
 * reviewer can tell a mirrored page from an Arabic one.
 */

const REFERENCE = {
  '/command/campaigns': 'KNOUX Growth Campaign Studio-14.png (ar) · KNOUX Growth Arabic Campaign Dashboard-11.png',
  '/command/creative': 'KNOUX Growth Campaign Studio-12.png / -14.png (ar) — the creative itself',
  '/wordpress': 'KNOUX WordPress Studio_ Neon Arabic Workspace-1.png',
  '/creative': 'KNOUX Growth Arabic Campaign Dashboard-11.png',
};

const SURFACES = ['/command/campaigns', '/command/creative', '/wordpress', '/creative'];
const VIEWPORTS = [
  [1920, 1080],
  [1440, 900],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 800],
];

const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const folder = `qa/refinement/arabic-rtl-${Date.now()}`;
await mkdir(folder, { recursive: true });

const server = await startOwnedServer(process.cwd(), 4519);
const browser = await chromium.launch();
const records = [];
try {
  for (const route of SURFACES) {
    for (const [width, height] of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));

      // The preference is browser-local and applied after hydration, so wait for
      // the document to actually report the mirror rather than for a stopwatch.
      await page.addInitScript(() => {
        try { localStorage.setItem('knoux.sentinel.language', 'ar'); } catch { /* Storage disabled: the surface must still render. */ }
      });
      const response = await page.goto(`${server.base}${route}`, { waitUntil: 'load' });
      await page.waitForFunction(
        () => document.documentElement.getAttribute('dir') === 'rtl'
          && /[\u0600-\u06FF]/.test(document.body.innerText),
        null,
        { timeout: 45000 },
      );
      await page.waitForTimeout(400);

      const reading = await page.evaluate(() => {
        const html = document.documentElement;
        const shortcuts = document.querySelector('nav[aria-label="اختصارات الاستوديو"]');
        return {
          lang: html.getAttribute('lang'),
          dir: html.getAttribute('dir'),
          title: document.title,
          h1: (document.querySelector('h1')?.textContent ?? '').trim(),
          arabicCharacters: (document.body.innerText.match(/[\u0600-\u06FF]/g) ?? []).length,
          arabicBlocksLaidOutRtl: Array.from(document.querySelectorAll('p, li'))
            .filter((node) => /[\u0600-\u06FF]/.test(node.textContent ?? ''))
            .every((node) => getComputedStyle(node).direction === 'rtl'),
          // The creative carries its own copy language beside the site language,
          // so its article direction is recorded rather than assumed.
          articleDirections: Array.from(document.querySelectorAll('article[dir]'))
            .map((node) => node.getAttribute('dir')),
          overflow: html.scrollWidth - html.clientWidth,
          shortcutDescriptors: shortcuts
            ? Array.from(shortcuts.querySelectorAll('small')).map((node) => ({
                lang: node.getAttribute('lang'),
                text: (node.textContent ?? '').trim(),
              }))
            : null,
        };
      });

      await page.screenshot({ path: `${folder}/${route.replace(/\W+/g, '-').replace(/^-|-$/g, '')}-${width}x${height}.png` });
      records.push({ route, reference: REFERENCE[route], width, height, status: response.status(), errors, reading });
      await page.close();

      if (response.status() !== 200 || errors.length) {
        throw new Error(`Capture failed for ${route} at ${width}x${height}`);
      }
      // A page that answered while still left-to-right is not evidence of an
      // Arabic surface; refuse to write that frame.
      if (reading.dir !== 'rtl' || reading.lang !== 'ar' || reading.arabicCharacters === 0 || reading.overflow > 1) {
        throw new Error(`Frame is not a valid RTL record for ${route} at ${width}x${height}: ${JSON.stringify({ dir: reading.dir, lang: reading.lang, arabic: reading.arabicCharacters, overflow: reading.overflow })}`);
      }
    }
  }

  if (execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== head) {
    throw new Error('HEAD changed during capture');
  }
  await writeFile(
    `${folder}/evidence.json`,
    JSON.stringify(
      {
        kind: 'live capture of the Arabic (RTL) campaign-creative and WordPress surfaces',
        workspaceMode: 'default deployment (these surfaces are public; no workspace grant involved)',
        notClaimed: 'The capture shows direction, language, copy presence and overflow. It does not claim the Arabic reads well or that the type shapes it correctly.',
        head,
        buildId: (await readFile('.next/BUILD_ID', 'utf8')).trim(),
        provenance: server.provenance,
        records,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(folder);
} finally {
  await browser.close();
  await stopOwnedServer(server.child);
}
