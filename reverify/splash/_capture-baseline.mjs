/**
 * Baseline evidence capture (pre-change) for reverify/splash/00-baseline.md.
 * Read-only against the running dev server.
 *
 * Context A (fresh, isolated): photographs the old first-paint splash. The
 * overlay is armed by an inline script before paint; in dev React StrictMode's
 * effect cleanup clears `data-site-splash` as soon as hydration runs, so script
 * execution is paused via CDP while the armed overlay is on screen, CSS
 * animations are allowed to settle, and the frame is captured.
 *
 * Context B (fresh, isolated): normal visit to / (no interference) -> wait for
 * the splash arm flag to clear -> Home screenshot -> /build screenshot.
 * Console + page errors + failed requests are recorded per context.
 */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3342';
const OUT = path.resolve('reverify/splash/baseline');
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });

function watch(page, bucket) {
  page.on('console', (msg) => bucket.consoleLog.push({ page: page.url(), type: msg.type(), text: msg.text() }));
  page.on('pageerror', (err) => bucket.pageErrors.push({ page: page.url(), message: String(err?.stack || err) }));
  page.on('requestfailed', (req) =>
    bucket.failedRequests.push({ page: page.url(), url: req.url(), failure: req.failure()?.errorText ?? 'unknown' }),
  );
}

const report = {
  baseUrl: BASE_URL,
  capturedAt: new Date().toISOString(),
  viewport: { width: 1672, height: 941 },
  splashCapture: { consoleLog: [], pageErrors: [], failedRequests: [] },
  home: {},
  build: {},
  consoleLog: [],
  pageErrors: [],
  failedRequests: [],
};

// ---- Context A: old splash first-paint photo ----
{
  const bucket = report.splashCapture;
  const ctx = await browser.newContext({
    viewport: { width: 1672, height: 941 },
    reducedMotion: 'no-preference',
    storageState: { cookies: [], origins: [] },
  });
  const page = await ctx.newPage();
  watch(page, bucket);
  const cdp = await ctx.newCDPSession(page);
  const t0 = Date.now();
  await page.goto(`${BASE_URL}/`, { waitUntil: 'commit', timeout: 120_000 });
  await page.waitForSelector('[data-splash]', { state: 'visible', timeout: 15000 });
  report.splashCapture.visibleAtMs = Date.now() - t0;
  report.splashCapture.state = await page.evaluate(() => {
    const el = document.querySelector('[data-splash]');
    const html = document.documentElement;
    const cs = el ? getComputedStyle(el) : null;
    return {
      splashPresent: Boolean(el),
      dataSiteSplash: html.getAttribute('data-site-splash'),
      display: cs?.display ?? null,
      opacity: cs?.opacity ?? null,
      text: el ? (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 400) : null,
      sessionFlag: (() => {
        try {
          return sessionStorage.getItem('knoux-site-splash');
        } catch {
          return null;
        }
      })(),
    };
  });
  await cdp.send('Emulation.setScriptExecutionDisabled', { value: true });
  await page.waitForTimeout(900);
  report.splashCapture.shotAtMs = Date.now() - t0;
  const shotStart = Date.now();
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  await writeFile(path.join(OUT, '01-old-splash.png'), Buffer.from(data, 'base64'));
  report.splashCapture.shotCaptureMs = Date.now() - shotStart;
  await ctx.close();
}

// ---- Context B: normal visit -> Home -> /build ----
{
  const ctx = await browser.newContext({
    viewport: { width: 1672, height: 941 },
    reducedMotion: 'no-preference',
    storageState: { cookies: [], origins: [] },
  });
  const page = await ctx.newPage();
  watch(page, report);
  const cdp = await ctx.newCDPSession(page);
  async function grab(file) {
    const started = Date.now();
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
    await writeFile(file, Buffer.from(data, 'base64'));
    return Date.now() - started;
  }

  const t0 = Date.now();
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  report.home.gotoMs = Date.now() - t0;
  // Hydration clears the arm flag (StrictMode cleanup) or the old timer finishes.
  let cleared = false;
  try {
    await page.waitForFunction(() => document.documentElement.getAttribute('data-site-splash') === null, undefined, {
      timeout: 15000,
    });
    cleared = true;
  } catch {
    cleared = false;
  }
  report.home.splashArmCleared = cleared;
  report.home.armClearedAtMs = Date.now() - t0;
  await page.waitForTimeout(1200);
  report.home.url = page.url();
  report.home.title = await page.title();
  report.home.after = await page.evaluate(() => {
    const el = document.querySelector('[data-splash]');
    return {
      splashPresent: Boolean(el),
      splashDisplay: el ? getComputedStyle(el).display : null,
      dataSiteSplash: document.documentElement.getAttribute('data-site-splash'),
      sessionKeys: (() => {
        try {
          return Object.keys(sessionStorage);
        } catch {
          return null;
        }
      })(),
      sessionFlag: (() => {
        try {
          return sessionStorage.getItem('knoux-site-splash');
        } catch {
          return null;
        }
      })(),
      bodyTextHead: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 500),
      scrollHeight: document.documentElement.scrollHeight,
    };
  });
  report.home.homeShotCaptureMs = await grab(path.join(OUT, '02-home.png'));

  const t1 = Date.now();
  await page.goto(`${BASE_URL}/build`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  report.build.gotoMs = Date.now() - t1;
  await page.waitForTimeout(3000);
  report.build.url = page.url();
  report.build.title = await page.title();
  report.build.state = await page.evaluate(() => {
    const el = document.querySelector('[data-splash]');
    return {
      splashInDom: Boolean(el),
      splashDisplay: el ? getComputedStyle(el).display : null,
      dataSiteSplash: document.documentElement.getAttribute('data-site-splash'),
      bodyTextHead: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 500),
      scrollHeight: document.documentElement.scrollHeight,
      hasBuildSidebar: Boolean(document.querySelector('aside, nav')),
    };
  });
  report.build.buildShotCaptureMs = await grab(path.join(OUT, '03-build.png'));
  await ctx.close();
}

await writeFile(path.join(OUT, 'baseline.json'), JSON.stringify(report, null, 2), 'utf8');
console.log(
  JSON.stringify(
    {
      splash: report.splashCapture,
      home: report.home,
      build: report.build,
      consoleCount: report.consoleLog.length,
      pageErrors: report.pageErrors.length,
      failedRequests: report.failedRequests.length,
    },
    null,
    2,
  ),
);

await browser.close();
