/**
 * Cinematic splash evidence capture.
 *
 * Drives the real production preview from Base at http://127.0.0.1:3340 and
 * captures the twelve scenes at 1672x941 and 390x844, plus the post-exit
 * application frame and a desktop WebM recording.
 *
 * Stills are taken through the page's CDP session with PNG
 * `optimizeForSpeed` (about 0.4s per 1672x941 frame instead of ~1s through
 * Playwright's encoder). A screenshot can occasionally outlast a short scene
 * on a loaded machine, so the live pass records any scene it missed and
 * retries that exact beat in a fresh first-visit context (empty session
 * storage, same unmodified application). The retried beat and the final EXIT
 * beat are photographed with CDP virtual time paused, so encoding time cannot
 * drift into the next scene or photograph the app behind. A scene is never
 * renamed or skipped: if a beat cannot be caught, the script exits non-zero.
 *
 *   node qa/visual-parity/splash-capture.mjs [baseUrl]
 */
import { chromium } from '@playwright/test';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3340';
const OUT = path.resolve('qa/visual-parity/splash');
const VIDEO_DIR = path.join(OUT, 'video');

const PLAN = [
  { scene: 'dark', at: 350 },
  { scene: 'mystery', at: 600 },
  { scene: 'spotlight', at: 500 },
  { scene: 'approach', at: 1900 },
  { scene: 'landing', at: 150 },
  { scene: 'walk', at: 900 },
  { scene: 'grip', at: 150 },
  { scene: 'open', at: 400 },
  { scene: 'welcome', at: 800 },
  { scene: 'cheer', at: 150 },
  { scene: 'hold', at: 150 },
  { scene: 'exit', at: 250 },
];
const STEPS = PLAN.map((step, index) => ({ ...step, index }));
const SCENE_ORDER = PLAN.map((step) => step.scene);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const shotFile = (name, step) => `${name}-${String(step.index + 1).padStart(2, '0')}-${step.scene}.png`;
const freshContext = (browser, viewport, extra = {}) =>
  browser.newContext({
    viewport,
    reducedMotion: 'no-preference',
    storageState: { cookies: [], origins: [] },
    ...extra,
  });

function watchErrors(page, errors) {
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
}

async function grabPng(cdp, file) {
  const started = Date.now();
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  await writeFile(file, Buffer.from(data, 'base64'));
  return Date.now() - started;
}

/**
 * Resolves as soon as the overlay is at the target scene, has already passed
 * it, or is gone. Waiting for an exact scene can hang forever when a slow
 * screenshot lets a short beat slip by, so the caller can retry just that
 * scene in a fresh run instead of waiting for a transition that won't repeat.
 */
async function waitForSceneAtOrPast(page, target, timeout = 30_000) {
  const handle = await page.waitForFunction(
    ({ order, targetIndex }) => {
      const splash = document.querySelector('[data-splash]');
      if (!splash) return 'gone';
      const scene = splash.getAttribute('data-scene');
      if (!scene) return false;
      if (scene === 'static') return 'other';
      const index = order.indexOf(scene);
      if (index < 0) return 'other';
      if (index < targetIndex) return false;
      return index === targetIndex ? 'target' : 'passed';
    },
    { order: SCENE_ORDER, targetIndex: target },
    { timeout, polling: 16 },
  );
  return handle.jsonValue();
}

async function observeSceneAfter(page, scene, delay) {
  return page.evaluate(
    async ({ expected, ms }) => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      return (document.querySelector('[data-splash]')?.getAttribute('data-scene') ?? null) === expected;
    },
    { expected: scene, ms: delay },
  );
}

async function waitForRemoval(page, timeout) {
  await page.waitForFunction(() => !document.querySelector('[data-splash]'), undefined, { timeout, polling: 32 });
}

async function readFinal(page) {
  return page.evaluate(() => ({
    splashPresent: Boolean(document.querySelector('[data-splash]')),
    htmlFlag: document.documentElement.getAttribute('data-site-splash'),
    session: (() => {
      try {
        return window.sessionStorage.getItem('knoux-site-splash');
      } catch {
        return null;
      }
    })(),
    overflowY: getComputedStyle(document.documentElement).overflowY,
  }));
}

async function captureStills(browser, name, viewport) {
  const context = await freshContext(browser, viewport);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const errors = [];
  watchErrors(page, errors);
  const shots = [];
  const missed = [];
  const startedAt = Date.now();
  try {
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-splash]', { timeout: 15_000 });

    for (const step of STEPS) {
      if (step.scene === 'exit') {
        // The final beat fades the whole overlay out; always lock it in a
        // fresh context below so a slow encode can never photograph the app.
        missed.push(step);
        break;
      }
      const outcome = await waitForSceneAtOrPast(page, step.index);
      if (outcome !== 'target') {
        if (outcome === 'other') throw new Error(`${name}: unexpected scene while waiting for ${step.scene}`);
        missed.push(step);
        continue;
      }
      const sceneAt = Date.now();
      if (!(await observeSceneAfter(page, step.scene, step.at))) {
        missed.push(step);
        continue;
      }
      const file = shotFile(name, step);
      const encodeMs = await grabPng(cdp, path.join(OUT, file));
      shots.push({
        scene: step.scene,
        file,
        delayMs: step.at,
        sinceSceneMs: Date.now() - sceneAt,
        encodeMs,
        t: Date.now() - startedAt,
      });
    }

    await waitForRemoval(page, 30_000);
    await sleep(500);
    const afterName = `${name}-13-after.png`;
    await grabPng(cdp, path.join(OUT, afterName));
    shots.push({ scene: 'after', file: afterName, t: Date.now() - startedAt });
    const final = await readFinal(page);
    return { name, viewport, duration: Date.now() - startedAt, shots, missed, final, errors };
  } finally {
    await context.close();
  }
}

/** Retry one missed beat in its own first-visit context; never skip it. */
async function captureFreshScene(browser, name, viewport, step) {
  const errors = [];
  let lastOutcome = 'not attempted';
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const context = await freshContext(browser, viewport);
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    watchErrors(page, errors);
    try {
      await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-splash]', { timeout: 15_000 });
      const outcome = await waitForSceneAtOrPast(page, step.index, 30_000);
      if (outcome !== 'target') {
        lastOutcome = outcome;
        await sleep(150);
        continue;
      }
      const sceneAt = Date.now();
      if (!(await observeSceneAfter(page, step.scene, step.at))) {
        lastOutcome = `left ${step.scene} during its ${step.at}ms delay`;
        await sleep(150);
        continue;
      }
      // Freeze the page clock for this still: a slow PNG encode then cannot
      // drift into the following scene or the overlay's removal.
      await cdp.send('Emulation.setVirtualTimePolicy', { policy: 'pause' });
      const locked = await page.evaluate(() => document.querySelector('[data-splash]')?.getAttribute('data-scene') ?? null);
      if (locked !== step.scene) {
        lastOutcome = `left ${step.scene} before the freeze (${locked ?? 'gone'})`;
        await sleep(150);
        continue;
      }
      const file = shotFile(name, step);
      const encodeMs = await grabPng(cdp, path.join(OUT, file));
      return {
        shot: {
          scene: step.scene,
          file,
          delayMs: step.at,
          sinceSceneMs: Date.now() - sceneAt,
          encodeMs,
          t: Date.now() - sceneAt,
        },
        errors,
      };
    } finally {
      await context.close();
    }
  }
  throw new Error(`${name}: could not capture ${step.scene} after 3 fresh attempts (${lastOutcome})`);
}

async function fillMissedScenes(browser, result) {
  if (!result.missed.length) return 0;
  const missed = result.missed.splice(0);
  for (const step of missed) {
    const { shot, errors } = await captureFreshScene(browser, result.name, result.viewport, step);
    result.shots.push(shot);
    result.errors.push(...errors);
  }
  result.shots.sort((a, b) => {
    const rank = (scene) => (scene === 'after' ? PLAN.length : PLAN.findIndex((step) => step.scene === scene));
    return rank(a.scene) - rank(b.scene);
  });
  return missed.length;
}

/** One untouched run recorded to WebM, separate from still encoding. */
async function recordDesktopRun(browser, name, viewport) {
  const context = await freshContext(browser, viewport, {
    recordVideo: { dir: VIDEO_DIR, size: viewport },
  });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);
  const video = page.video();
  try {
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-splash]', { timeout: 15_000 });
    await waitForRemoval(page, 40_000);
    await sleep(400);
  } finally {
    await context.close();
  }
  const source = await video.path();
  const videoFile = path.join(VIDEO_DIR, `${name}-${viewport.width}x${viewport.height}.webm`);
  await copyFile(source, videoFile);
  return { videoFile: path.relative(OUT, videoFile).replaceAll('\\', '/'), errors };
}

await mkdir(VIDEO_DIR, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  const desktop = await captureStills(browser, 'desktop-1672x941', { width: 1672, height: 941 });
  const desktopFresh = await fillMissedScenes(browser, desktop);
  console.log(`desktop live pass missed ${desktopFresh} scene(s)`);
  const video = await recordDesktopRun(browser, 'desktop-1672x941', { width: 1672, height: 941 });
  desktop.videoFile = video.videoFile;
  desktop.errors.push(...video.errors);
  delete desktop.missed;
  results.push(desktop);

  const mobile = await captureStills(browser, 'mobile-390x844', { width: 390, height: 844 });
  const mobileFresh = await fillMissedScenes(browser, mobile);
  console.log(`mobile live pass missed ${mobileFresh} scene(s)`);
  delete mobile.missed;
  results.push(mobile);
} finally {
  await browser.close();
}
await writeFile(path.join(OUT, 'capture.json'), JSON.stringify({ baseUrl: BASE_URL, at: new Date().toISOString(), results }, null, 2));
for (const r of results) {
  console.log(`${r.name}: ${r.shots.length} shots in ${r.duration}ms, video=${r.videoFile ?? 'none'}, errors=${r.errors.length}`);
  for (const shot of r.shots) {
    if (shot.encodeMs !== undefined) console.log(`  ${shot.scene}: delay=${shot.delayMs}ms encode=${shot.encodeMs}ms`);
  }
  for (const e of r.errors) console.log(`  ${e}`);
}
