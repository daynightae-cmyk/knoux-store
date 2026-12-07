import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { inspectBuild, startOwnedServer, stopOwnedServer, verifyServedAsset } from './css-integrity.mjs';

const args = process.argv.slice(2);
const phase = args.find((arg) => arg === 'before' || arg === 'after') ?? 'after';
const rtlMode = args.includes('--rtl');
const routerMode = args.includes('--router');
const root = process.cwd();
const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const evidenceHead = phase === 'before' ? 'b1fe8d4fa9233903fa3da88876bd935582a32ad1' : head;
const outputFolder = rtlMode ? 'rtl-verification' : routerMode ? 'router-orbital' : 'production-recovery';
const output = resolve(root, 'qa', outputFolder, `${phase}-${evidenceHead.slice(0, 12)}-${Date.now()}`);
await mkdir(output, { recursive: true });

const server = phase === 'after' ? await startOwnedServer(root, rtlMode ? 4494 : routerMode ? 4496 : 4492) : null;
const base = server?.base ?? 'https://knoux.store';

const ROUTES = rtlMode
  ? ['/command/campaigns', '/wordpress', '/command/creative']
  : routerMode
    ? ['/build/ai/router']
    : ['/growth', '/wordpress', '/signal', '/engineering', '/products'];

const VIEWPORTS = rtlMode || routerMode
  ? [[1440, 900], [820, 1180], [390, 844], [360, 800]]
  : [[1440, 900], [1920, 1080], [820, 1180], [390, 844], [360, 800]];

const EXPECTED_ANONYMOUS_401 = new Set([
  '/api/wordpress/operations',
  '/api/build/ai/providers',
  '/api/build/environment',
  '/api/build/project',
  '/api/build/git',
  '/api/build/integrations',
  '/api/build/provider-os',
]);

const report = {
  phase,
  mode: rtlMode ? 'rtl-arabic' : routerMode ? 'router-orbital' : 'recovery',
  head: evidenceHead,
  measuredAt: new Date().toISOString(),
  provenance: server?.provenance ?? { deployment: 'production', base },
  buildId: phase === 'after' ? (await readFile('.next/BUILD_ID', 'utf8')).trim() : null,
  disk: phase === 'after' ? await inspectBuild(resolve(root, '.next')) : null,
  records: [],
};

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const route of ROUTES) {
    for (const [width, height] of VIEWPORTS) {
      if (server && execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== head) {
        throw new Error('HEAD changed during capture');
      }
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      if (rtlMode) {
        await context.addInitScript(() => {
          localStorage.setItem('knoux.sentinel.language', 'ar');
        });
      }
      const page = await context.newPage();
      const errors = [];
      const failures = [];
      const expectedAuth = [];
      const apiCalls = [];
      let inFlightApi = 0;

      const isExpected401 = (urlString) => {
        try {
          return EXPECTED_ANONYMOUS_401.has(new URL(urlString).pathname);
        } catch {
          return false;
        }
      };

      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (entry) => {
        if (entry.type() === 'error') {
          const loc = entry.location().url || '';
          if (entry.text().includes('401') && (!loc || isExpected401(loc))) return;
          errors.push(entry.text());
        }
      });
      page.on('request', (req) => {
        if (new URL(req.url()).pathname.startsWith('/api/')) inFlightApi++;
      });
      page.on('requestfinished', (req) => {
        if (new URL(req.url()).pathname.startsWith('/api/')) {
          inFlightApi = Math.max(0, inFlightApi - 1);
          apiCalls.push({ url: new URL(req.url()).pathname, ok: true });
        }
      });
      page.on('requestfailed', (req) => {
        if (new URL(req.url()).pathname.startsWith('/api/')) {
          inFlightApi = Math.max(0, inFlightApi - 1);
          apiCalls.push({ url: new URL(req.url()).pathname, ok: false, error: req.failure()?.errorText ?? 'failed' });
        }
      });
      page.on('response', (res) => {
        if (res.status() >= 400) {
          if (res.status() === 401 && isExpected401(res.url())) {
            expectedAuth.push({ url: new URL(res.url()).pathname, status: res.status() });
          } else {
            failures.push({ url: res.url(), status: res.status() });
          }
        }
      });

      const response = await page.goto(base + route, { waitUntil: 'load', timeout: 60_000 });
      const status = response?.status() ?? 0;
      if (status < 200 || status >= 400) {
        throw new Error(`HTTP ${status} for ${route}`);
      }

      // Deterministic readiness conditions (no fixed timing sleeps):
      await page.waitForFunction((expectedPath) => window.location.pathname === expectedPath, route, { timeout: 15_000 });
      if (rtlMode) {
        await page.waitForFunction(
          () => document.documentElement.lang === 'ar'
            && document.documentElement.dir === 'rtl'
            && /[\u0600-\u06FF]/.test(document.body?.innerText ?? ''),
          undefined,
          { timeout: 15_000 },
        );
      }
      await page.waitForFunction(() => {
        const busy = document.querySelectorAll('[aria-busy="true"]').length;
        const primary = document.querySelector('main, #main-content, [data-scene], [data-orbital-ring]');
        const rect = primary?.getBoundingClientRect();
        return document.readyState === 'complete'
          && busy === 0
          && Boolean(rect && rect.width > 0 && rect.height > 0)
          && (document.body?.innerText?.trim().length ?? 0) > 20;
      }, undefined, { timeout: 20_000 });
      await page.waitForFunction(() => true);
      const deadline = Date.now() + 10_000;
      while (inFlightApi > 0 && Date.now() < deadline) {
        await page.evaluate(() => new Promise((resolveFrame) => requestAnimationFrame(resolveFrame)));
      }
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      });

      const sheets = await page.locator('link[rel=stylesheet]').evaluateAll((nodes) => nodes.map((n) => new URL(n.href).pathname));
      const css = [];
      for (const href of sheets) {
        if (server) css.push(await verifyServedAsset(base, resolve(root, '.next'), href));
        else {
          try { css.push({ href, status: (await page.request.get(base + href, { timeout: 15_000 })).status() }); }
          catch { css.push({ href, status: null, error: 'Asset verification timed out' }); }
        }
      }

      const geometry = await page.evaluate(() => ({
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        arabicVisible: /[\u0600-\u06FF]/.test(document.body?.innerText ?? ''),
        sky: document.querySelectorAll('.store-starfield').length,
      }));

      if (geometry.overflow > 1) {
        throw new Error(`Horizontal overflow (${geometry.overflow}px) on ${route} at ${width}x${height}`);
      }

      const slugName = route.slice(1).replaceAll('/', '-');
      const name = `${slugName}-${width}x${height}`;
      const shotPath = resolve(output, `${name}.png`);
      const topPath = resolve(output, `${name}-top.png`);
      const topBuffer = await page.screenshot({ fullPage: false });
      const fullBuffer = await page.screenshot({ fullPage: true });
      if (topBuffer.length < 1500 || fullBuffer.length < 1500) {
        throw new Error(`Captured screenshot appears blank/corrupt for ${route} at ${width}x${height}`);
      }
      await writeFile(shotPath, fullBuffer);
      await writeFile(topPath, topBuffer);

      const a11y = width === 1440
        ? (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target) }))
        : null;

      report.records.push({
        route,
        finalRoute: new URL(page.url()).pathname,
        viewport: { width, height },
        status,
        css,
        geometry,
        apiCalls,
        errors,
        failures,
        expectedAuth,
        a11y,
        screenshot: `${name}.png`,
        topScreenshot: `${name}-top.png`,
      });
      console.log(`${phase} ${route} ${width}x${height}: lang=${geometry.lang} dir=${geometry.dir} overflow=${geometry.overflow} errors=${errors.length} a11y=${a11y?.length ?? 'sampled-1440-only'}`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  if (server) await stopOwnedServer(server.child);
  await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2));
}

console.log(`Evidence saved: ${output}`);
if (report.records.some((r) => r.status !== 200 || r.geometry.overflow > 1 || r.errors.length || r.failures.length || r.a11y?.length)) {
  process.exitCode = 1;
}
