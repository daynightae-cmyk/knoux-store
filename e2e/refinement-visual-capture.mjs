import { chromium } from 'playwright';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { startOwnedServer, stopOwnedServer } from '../scripts/css-integrity.mjs';

/**
 * Capture the two Build surfaces this branch changed, against a workspace that
 * actually answers.
 *
 * The public deployment refuses the workspace, which is the honest state the
 * other capture records. This one uses the repository's documented anonymous
 * demo opt-out (`KNOUX_BUILD_PUBLIC=1`) so the frames show real facts: the
 * landing rails filled from the project/git/runtime it read, and the router's
 * orbital ring drawn from the fifteen providers the environment reports.
 *
 * The record keeps the DOM values beside each frame, so a reviewer compares the
 * picture to the facts rather than trusting either alone.
 */

process.env.KNOUX_BUILD_PUBLIC = '1';

const APPLY = [
  { route: '/build', label: 'landing-rails', viewports: [[1440, 900], [1280, 800], [390, 844]] },
  { route: '/build/ai/router', label: 'router-orbit', viewports: [[1440, 900], [1280, 800], [1024, 768], [390, 844]] },
];

const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const folder = `qa/refinement/granted-workspace-${Date.now()}`;
await mkdir(folder, { recursive: true });

const server = await startOwnedServer(process.cwd(), 4517);
const browser = await chromium.launch();
const records = [];
try {
  for (const { route, label, viewports } of APPLY) {
    for (const [width, height] of viewports) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      /**
       * Wait for the workspace facts to arrive rather than for a stopwatch.
       * `/project` walks the checkout and `/environment` reads the host, so a
       * fixed delay records whatever happened to be on screen when it elapsed
       * — on a cold server that is the initial placeholder, and the frame then
       * documents a refused workspace that was never refused. Each route waits
       * for the very thing it is capturing to become true.
       */
      const response = await page.goto(`${server.base}${route}`, { waitUntil: 'load' });
      await page.waitForFunction((name) => {
        if (name === 'landing-rails') {
          const section = document.querySelector('section[aria-label="Build status"]');
          const first = section?.querySelectorAll('article')[0];
          const row = first?.querySelectorAll('div > div')[0];
          const value = (row?.children[1]?.textContent ?? '').trim();
          return Boolean(value) && value !== 'ADAPTER STATE UNKNOWN';
        }
        return /providers configured/.test(document.querySelector('figure[aria-label]')?.getAttribute('aria-label') ?? '');
      }, label, { timeout: 60000 });
      await page.waitForTimeout(400);

      const reading = await page.evaluate(() => {
        const readCards = (railLabel) => {
          const section = document.querySelector(`section[aria-label="${railLabel}"]`);
          if (!section) return null;
          return {
            display: getComputedStyle(section).display,
            cards: [...section.querySelectorAll('article')].map((article) => ({
              title: article.querySelector('h2')?.textContent ?? '',
              rows: [...article.querySelectorAll('div > div')].map((row) => ({
                label: row.children[0]?.textContent ?? '',
                value: row.children[1]?.textContent ?? '',
              })),
            })),
          };
        };
        const figure = document.querySelector('figure[aria-label]');
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          h1Count: document.querySelectorAll('h1').length,
          left: readCards('Build status'),
          right: readCards('Build routing'),
          orbit: figure
            ? {
                label: figure.getAttribute('aria-label'),
                display: getComputedStyle(figure).display,
                nodes: [...figure.querySelectorAll(':scope > span')].map((node) => ({
                  text: node.textContent,
                  tone: node.getAttribute('data-tone'),
                })),
                spokes: [...figure.querySelectorAll('svg line')].map((line) => line.getAttribute('data-tone')),
              }
            : null,
        };
      });

      await page.screenshot({ path: `${folder}/${label}-${width}x${height}.png` });
      records.push({ route, label, width, height, status: response.status(), errors, reading });
      await page.close();

      if (response.status() !== 200 || errors.length || reading.overflow > 1) {
        throw new Error(`Capture failed for ${label} at ${width}x${height}`);
      }
      /**
       * A refused workspace is a real state, but it is not what this capture is
       * for: it would record a blank instrument and call it evidence of the
       * instrument working. Refuse to write that frame.
       */
      if (!/providers configured/.test(reading.orbit?.label ?? '') && label === 'router-orbit') {
        throw new Error(`The provider registry never reached the ring at ${width}x${height}: ${reading.orbit?.label}`);
      }
      if (width >= 1280 && reading.left?.cards?.[0]?.rows?.[0]?.value === 'ADAPTER STATE UNKNOWN') {
        throw new Error(`The workspace facts never reached the rails at ${width}x${height}`);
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
        kind: 'live capture of the Build command rails and the router orbital ring, granted workspace',
        workspaceMode: 'KNOUX_BUILD_PUBLIC=1 (documented anonymous-demo opt-out)',
        notClaimed: 'Provider credentials are absent on this host: providers show their real configured/absent state, never a ready fleet.',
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