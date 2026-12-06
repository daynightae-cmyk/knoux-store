import { chromium } from 'playwright';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { startOwnedServer, stopOwnedServer } from '../scripts/css-integrity.mjs';

/**
 * Capture the Build landing command rails against a real production server.
 *
 * Evidence, not a snapshot baseline: each frame is paired with the facts the
 * rails actually displayed at that width, so a reviewer can compare the picture
 * to the values instead of trusting one or the other. The rails are hidden
 * below 1280px by design, and the record says so rather than leaving a reader
 * to infer it from a blank column.
 */

const VIEWPORTS = [
  [1920, 1080],
  [1600, 1000],
  [1440, 900],
  [1366, 768],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 800],
];

const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const folder = `qa/refinement/command-rails-${Date.now()}`;
await mkdir(folder, { recursive: true });

const server = await startOwnedServer(process.cwd(), 4516);
const browser = await chromium.launch();
const records = [];
try {
  for (const [width, height] of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const response = await page.goto(`${server.base}/build`, { waitUntil: 'load' });
    // The workspace facts are fetched after mount; let the rails settle so the
    // capture records the observed state rather than the initial placeholders.
    await page.waitForTimeout(1500);

    const rails = await page.evaluate(() => {
      const read = (label) => {
        const section = document.querySelector(`section[aria-label="${label}"]`);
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
      return {
        left: read('Build status'),
        right: read('Build routing'),
        h1: [...document.querySelectorAll('h1')].map((heading) => heading.textContent.trim()),
        // Under reduced motion the hero must be fully static: no running animation.
        animations: document.querySelector('[data-scene="build-hero"]')?.getAnimations({ subtree: true }).length ?? 0,
        // The landing is a single frame: a rail that runs past the bottom edge is clipped, not scrollable.
        railBottom: (() => {
          const sections = [...document.querySelectorAll('section[aria-label="Build status"], section[aria-label="Build routing"]')];
          return sections.length ? Math.max(...sections.map((section) => section.getBoundingClientRect().bottom)) : 0;
        })(),
        viewportHeight: innerHeight,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });

    await page.screenshot({ path: `${folder}/${width}x${height}.png` });
    await page.screenshot({ path: `${folder}/${width}x${height}-full.png`, fullPage: true });
    records.push({ width, height, status: response.status(), errors, rails });
    await page.close();

    if (response.status() !== 200 || errors.length || rails.overflow > 1 || rails.h1.length !== 1) {
      throw new Error(`Capture failed at ${width}x${height}`);
    }
    const railsShown = rails.left?.display === 'flex' || rails.right?.display === 'flex';
    if (railsShown && rails.railBottom > rails.viewportHeight + 1) {
      throw new Error(`Rails clipped at ${width}x${height}: bottom ${Math.round(rails.railBottom)} > viewport ${rails.viewportHeight}`);
    }
  }

  if (execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== head) {
    throw new Error('HEAD changed during capture');
  }
  await writeFile(
    `${folder}/evidence.json`,
    JSON.stringify(
      {
        kind: 'live capture of the Build landing command rails, projected from workspace facts',
        notClaimed: 'CPU/memory/disk gauges, agent head-counts and connection badges are deliberately absent; the workspace does not measure them.',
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