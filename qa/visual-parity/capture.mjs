import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { chromium } from '@playwright/test';
import { inspectBuild, startOwnedServer, stopOwnedServer } from '../../scripts/css-integrity.mjs';

const root = process.cwd();
const git = process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git';
const anonymousEndpoints = new Set(['/api/build/ai/models','/api/build/ai/providers','/api/build/bridge/status','/api/build/context','/api/build/environment','/api/build/git','/api/build/integrations','/api/build/project','/api/build/provider-os','/api/wordpress/operations']);
const args = process.argv.slice(2);
const flag = name => args.includes(name);
const value = name => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : null;
};
const splitList = (input, fallback) => (input ?? fallback).split(',').map(item => item.trim()).filter(Boolean);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const head = execFileSync(git, ['rev-parse','HEAD'], { cwd: root, encoding:'utf8' }).trim();
const buildDirectory = resolve(root, process.env.NEXT_DIST_DIR ?? '.next');
const runId = (value('--run-id') ?? new Date().toISOString()).replace(/[^0-9A-Za-z._-]/g, '-');
const outputRoot = process.env.KNOUX_VISUAL_PARITY_OUTPUT_ROOT
  ? resolve(process.env.KNOUX_VISUAL_PARITY_OUTPUT_ROOT, head, runId)
  : resolve(root, 'qa/visual-parity', head, runId);
const defaultViewports = '1440x900,1366x768,1280x800,1024x768,768x1024,390x844,360x800,320x720,1920x1080';
const viewports = splitList(value('--viewports'), defaultViewports).map(spec => {
  const match = /^(\d+)x(\d+)$/.exec(spec);
  if (!match) throw new Error('Invalid viewport: ' + spec);
  return { width: Number(match[1]), height: Number(match[2]) };
});
const motionValue = value('--motion') ?? 'both';
const motions = motionValue === 'both' ? ['normal','reduced'] : [motionValue];
if (motions.some(item => !['normal','reduced'].includes(item))) throw new Error('--motion must be normal, reduced or both');

async function getFreePort() {
  const server = createServer();
  await new Promise((accept, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', accept);
  });
  const address = server.address();
  const port = address.port;
  await new Promise(accept => server.close(accept));
  return port;
}
function matchesTemplate(template, concrete) {
  const left = template.split('/').filter(Boolean);
  const right = concrete.split('/').filter(Boolean);
  return left.length === right.length && left.every((segment, index) => /^\[[^/]+\]$/.test(segment) ? Boolean(right[index]) : segment === right[index]);
}
async function resolveRoutes() {
  const matrix = JSON.parse(await readFile(resolve(root, 'docs/visual-parity/REFERENCE_MANIFEST.json'), 'utf8'));
  const requested = splitList(value('--routes'), 'all');
  const synthetic = {
    '/build#workspace': {
      route: '/build#workspace',
      template: null,
      pageFile: 'src/app/build/page.tsx',
      status: 'REFERENCE_BACKED',
      note: 'Anchored workspace state on the protected Build route.'
    }
  };
  const prerenderPath = join(buildDirectory, 'prerender-manifest.json');
  let prerender = { routes: {}, dynamicRoutes: {} };
  try { prerender = JSON.parse(await readFile(prerenderPath, 'utf8')); } catch { /* Non-static dynamic routes remain blocked. */ }
  const result = [];
  for (const entry of matrix.router.routes) {
    if (requested[0] !== 'all' && !requested.includes(entry.route)) continue;
    if (entry.route.includes('[')) {
      const concrete = Object.keys(prerender.routes ?? {}).filter(path => matchesTemplate(entry.route, path));
      if (!concrete.length) {
        result.push({ template: entry.route, route: null, pageFile: entry.pageFile, status: 'BLOCKED_NO_REAL_PARAM', note: 'No concrete route param was emitted by the production build; no slug is invented.' });
      } else {
        for (const route of concrete) result.push({ ...entry, template: entry.route, route });
      }
    } else {
      result.push({ ...entry, template: null, route: entry.route });
    }
  }
  for (const route of Object.keys(synthetic)) {
    if (requested[0] === 'all' || requested.includes(route)) result.push(synthetic[route]);
  }
  const known = new Set([...matrix.router.routes.map(route => route.route), ...Object.keys(synthetic)]);
  const unknown = requested.filter(item => item !== 'all' && !known.has(item));
  if (unknown.length) throw new Error('Unknown route(s): ' + unknown.join(', '));
  return result;
}
const safeSegment = value => (value || 'root').replace(/^\//, '').replaceAll('/', '__').replaceAll('[','_').replaceAll(']','_').replace(/[^A-Za-z0-9._-]/g, '_') || 'root';
const normalizeHost = url => {
  try { const parsed = new URL(url); return { host: parsed.host, pathname: parsed.pathname }; }
  catch { return { host: 'invalid', pathname: String(url) }; }
};
const startedAt = new Date().toISOString();

console.log('Running npm run build before any production capture...');
const buildCommand = process.platform === 'win32' ? (process.env.ComSpec ?? 'cmd.exe') : 'npm';
const buildArgs = process.platform === 'win32' ? ['/d','/s','/c','npm run build'] : ['run','build'];
execFileSync(buildCommand, buildArgs, { cwd: root, stdio:'inherit', windowsHide:true });
const disk = await inspectBuild(buildDirectory);
const routes = await resolveRoutes();
if (!routes.length) throw new Error('No matching routes selected.');
const port = Number(process.env.KNOUX_VISUAL_PARITY_PORT ?? await getFreePort());
const server = await startOwnedServer(root, port);
const browser = await chromium.launch({ headless: true });
const report = {
  schemaVersion: 1,
  runId,
  startedAt,
  completedAt: null,
  phase: 'production-baseline',
  source: { root, head, buildId: (await readFile(join(buildDirectory, 'BUILD_ID'), 'utf8')).trim(), node: process.version, next: JSON.parse(await readFile(join(root,'node_modules/next/package.json'),'utf8')).version },
  server: server.provenance,
  baseUrl: server.base,
  disk,
  selectedRoutes: routes.length,
  viewports,
  motions,
  records: [],
  blockedDynamicRoutes: routes.filter(route => route.status === 'BLOCKED_NO_REAL_PARAM')
};
const writeReport = async () => writeFile(join(outputRoot, 'run.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

try {
  await mkdir(outputRoot, { recursive: true });
  console.log('Owned production server ready: ' + server.base + ' (PID ' + server.child.pid + ')');
  for (const motion of motions) {
    const context = await browser.newContext({ deviceScaleFactor: 1, reducedMotion: motion === 'reduced' ? 'reduce' : 'no-preference' });
    for (const routeInfo of routes) {
      if (!routeInfo.route) continue;
      for (const viewport of viewports) {
        const states = routeInfo.route === '/build/providers' ? ['constellation', 'catalog'] : ['default'];
        for (const state of states) {
        const routeDir = join(outputRoot, safeSegment(routeInfo.route), viewport.width + 'x' + viewport.height, motion, state);
        await mkdir(join(routeDir, 'sections'), { recursive: true });
        const page = await context.newPage();
        await page.setViewportSize(viewport);
        const consoleErrors = [];
        const pageErrors = [];
        const failedRequests = [];
        const badResponses = [];
        const authRefusals = [];
        const imageAssets = [];
        const pendingImageBodies = [];
        page.on('console', message => {
          if (message.type() === 'error') consoleErrors.push({ text: message.text(), location: message.location() });
        });
        page.on('pageerror', error => pageErrors.push({ name: error.name, message: error.message }));
        page.on('requestfailed', request => failedRequests.push({
          url: normalizeHost(request.url()),
          method: request.method(),
          failure: request.failure()?.errorText ?? 'unknown'
        }));
        page.on('response', response => {
          if (response.status() >= 400) {
            const url = normalizeHost(response.url());
            if (response.status() === 401 && anonymousEndpoints.has(url.pathname)) authRefusals.push({ url, status: response.status(), classification: 'EXPECTED_AUTH_REFUSAL' });
            else badResponses.push({ url, status: response.status() });
          }
          const type = response.headers()['content-type'] ?? '';
          if (response.status() === 200 && type.startsWith('image/')) {
            pendingImageBodies.push((async () => {
              try {
                const body = await response.body();
                imageAssets.push({ url: normalizeHost(response.url()), contentType: type, bytes: body.length, sha256: sha256(body) });
              } catch (error) {
                imageAssets.push({ url: normalizeHost(response.url()), contentType: type, error: error.message });
              }
            })());
          }
        });

        const requestedAt = new Date().toISOString();
        let navigation = null;
        let navigationError = null;
        try {
          navigation = await page.goto(server.base + routeInfo.route, { waitUntil: 'domcontentloaded', timeout: 45000 });
          await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
          await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
          if (state === 'catalog') {
            /* The catalog is entered through the one accessible provider view
               switch. ProviderCenter previously rendered a second, identical
               group, so this name resolved to two buttons and the capture
               could not open the catalog at all. */
            const openCatalog = page.getByRole('button', { name: 'Intelligence catalog', exact: true });
            await openCatalog.waitFor({ state: 'visible', timeout: 10000 });
            if (await openCatalog.count() !== 1) throw new Error('Expected exactly one Intelligence catalog control, found ' + await openCatalog.count());
            await openCatalog.click();
            await page.locator('[data-provider-view="catalog"]').waitFor({ state: 'visible', timeout: 10000 });
          } else if (state === 'constellation') {
            await page.locator('[data-hero]').waitFor({ state: 'visible', timeout: 10000 });
          }
          await page.evaluate(async () => {
            if (document.fonts?.ready) await document.fonts.ready;
            const images = Array.from(document.images);
            await Promise.race([
              Promise.all(images.map(image => image.complete ? Promise.resolve() : new Promise(resolve => {
                image.addEventListener('load', resolve, { once: true });
                image.addEventListener('error', resolve, { once: true });
              }))),
              new Promise(resolve => setTimeout(resolve, 6000))
            ]);
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          });
          if (motion === 'normal') await page.waitForTimeout(700);
          await page.addStyleTag({ content: '* , *::before, *::after { caret-color: transparent !important; scroll-behavior: auto !important; animation-play-state: paused !important; transition: none !important; }' });
          await page.evaluate(() => document.getAnimations().forEach(animation => animation.pause()));
        } catch (error) {
          navigationError = { name: error.name, message: error.message };
        }

        const metrics = await page.evaluate(() => {
          const doc = document.documentElement;
          const body = document.body;
          const bounds = element => {
            const rect = element.getBoundingClientRect();
            return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left };
          };
          const anchors = Array.from(document.querySelectorAll('[data-visual-anchor], [data-reference-anchor]')).map(element => ({
            name: element.getAttribute('data-visual-anchor') || element.getAttribute('data-reference-anchor') || element.id || element.tagName.toLowerCase(),
            ...bounds(element)
          }));
          const title = document.querySelector('main h1, h1');
          if (title && !anchors.some(anchor => anchor.name === 'page-title')) anchors.push({ name: 'page-title', ...bounds(title) });
          const main = document.querySelector('main');
          if (main && !anchors.some(anchor => anchor.name === 'main')) anchors.push({ name: 'main', ...bounds(main) });
          const sections = Array.from(document.querySelectorAll('[data-visual-section], [data-reference-section]')).map(element => ({
            name: element.getAttribute('data-visual-section') || element.getAttribute('data-reference-section') || element.id || element.tagName.toLowerCase(),
            ...bounds(element)
          })).filter(item => item.width > 0 && item.height > 0);
          return {
            url: location.href,
            title: document.title,
            viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
            document: { clientWidth: doc.clientWidth, scrollWidth: doc.scrollWidth, clientHeight: doc.clientHeight, scrollHeight: doc.scrollHeight, overflowX: Math.max(0, doc.scrollWidth - doc.clientWidth) },
            body: { clientWidth: body?.clientWidth ?? null, scrollWidth: body?.scrollWidth ?? null, scrollHeight: body?.scrollHeight ?? null },
            scroll: { x: scrollX, y: scrollY },
            main: (() => { const element = document.querySelector('main'); return element ? bounds(element) : null; })(),
            anchors,
            sections,
            imageElements: Array.from(document.images).map(image => ({ src: image.currentSrc || image.src, complete: image.complete, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight }))
          };
        });

        const status = navigation?.status() ?? null;
        const finalUrl = page.url();
        const baseMeta = {
          route: routeInfo.route,
          state,
          template: routeInfo.template,
          referenceStatus: routeInfo.status,
          pageFile: routeInfo.pageFile,
          viewport,
          motion,
          requestedAt,
          capturedAt: new Date().toISOString(),
          head,
          buildId: report.source.buildId,
          serverPid: server.child.pid,
          port,
          httpStatus: status,
          finalUrl,
          navigationError,
          metrics,
          consoleErrors,
          pageErrors,
          failedRequests,
          badResponses,
          authRefusals,
          imageAssets
        };

        try {
          await page.screenshot({ path: join(routeDir, 'page-viewport.png'), fullPage: false, animations: 'disabled', caret: 'hide', timeout: 30000 });
          await page.screenshot({ path: join(routeDir, 'page-full.png'), fullPage: true, animations: 'disabled', caret: 'hide', timeout: 45000 });
          const namedSections = page.locator('[data-visual-section], [data-reference-section]');
          const count = Math.min(await namedSections.count(), 20);
          const crops = [];
          for (let index = 0; index < count; index++) {
            const locator = namedSections.nth(index);
            if (!await locator.isVisible().catch(() => false)) continue;
            const name = await locator.getAttribute('data-visual-section') || await locator.getAttribute('data-reference-section') || 'section-' + (index + 1);
            const filename = safeSegment(name) + '.png';
            await locator.screenshot({ path: join(routeDir, 'sections', filename), animations: 'disabled', caret: 'hide', timeout: 20000 }).catch(error => crops.push({ name, error: error.message }));
            if (!crops.some(crop => crop.name === name && crop.error)) crops.push({ name, file: 'sections/' + filename });
          }
          if (!count) {
            const main = page.locator('main').first();
            if (await main.count() && await main.isVisible().catch(() => false)) {
              await main.screenshot({ path: join(routeDir, 'sections/main.png'), animations: 'disabled', caret: 'hide', timeout: 20000 });
              crops.push({ name: 'main', file: 'sections/main.png', fallback: true });
            }
          }
          baseMeta.sectionCrops = crops;
        } catch (error) {
          baseMeta.screenshotError = { name: error.name, message: error.message };
        }
        await Promise.all(pendingImageBodies);
        const expectedAuthPaths = authRefusals.map(item => item.url.pathname);
        const unexpectedConsoleErrors = consoleErrors.filter(error => !(error.text === 'Failed to load resource: the server responded with a status of 401 (Unauthorized)' && expectedAuthPaths.includes(normalizeHost(error.location?.url ?? '').pathname)));
        const unexpectedResponses = badResponses;
        baseMeta.unexpectedConsoleErrors = unexpectedConsoleErrors;
        baseMeta.unexpectedResponses = unexpectedResponses;
        baseMeta.imageAssetCount = imageAssets.length;
        await writeFile(join(routeDir, 'capture.json'), JSON.stringify(baseMeta, null, 2) + '\n', 'utf8');
        await writeFile(join(routeDir, 'assets.json'), JSON.stringify(imageAssets, null, 2) + '\n', 'utf8');
        report.records.push({
          route: routeInfo.route,
          state,
          viewport: viewport.width + 'x' + viewport.height,
          motion,
          httpStatus: status,
          finalPath: normalizeHost(finalUrl).pathname,
          overflowX: metrics.document.overflowX,
          pageErrors: pageErrors.length,
          consoleErrors: unexpectedConsoleErrors.length,
          expectedAuthRefusals: authRefusals.length,
          unexpectedResponses: unexpectedResponses.length,
          failedRequests: failedRequests.length,
          screenshotError: Boolean(baseMeta.screenshotError || navigationError),
          capturePath: routeDir
        });
        await writeReport();
        console.log(motion + ' ' + routeInfo.route + ' [' + state + '] ' + viewport.width + 'x' + viewport.height + ' HTTP=' + status + ' overflow=' + metrics.document.overflowX + ' pageErrors=' + pageErrors.length + ' unexpectedConsoleErrors=' + unexpectedConsoleErrors.length + ' expectedAuthRefusals=' + authRefusals.length + ' unexpectedResponses=' + unexpectedResponses.length + ' failedRequests=' + failedRequests.length);
        await page.close();
        }
      }
    }
    await context.close();
  }
  report.completedAt = new Date().toISOString();
  report.summary = {
    attempted: report.records.length,
    httpErrorRecords: report.records.filter(record => !Number.isFinite(record.httpStatus) || record.httpStatus >= 400).length,
    overflow: report.records.filter(record => record.overflowX > 1).length,
    pageErrorRecords: report.records.filter(record => record.pageErrors > 0).length,
    consoleErrorRecords: report.records.filter(record => record.consoleErrors > 0).length,
    expectedAuthRefusalCount: report.records.reduce((sum, record) => sum + record.expectedAuthRefusals, 0),
    unexpectedResponseRecords: report.records.filter(record => record.unexpectedResponses > 0).length,
    failedRequestRecords: report.records.filter(record => record.failedRequests > 0).length,
    screenshotFailures: report.records.filter(record => record.screenshotError).length,
    blockedDynamicRoutes: report.blockedDynamicRoutes.length
  };
  await writeReport();
  console.log('Capture complete: ' + JSON.stringify(report.summary));
  const gateFailures = [
    ['httpErrorRecords', report.summary.httpErrorRecords],
    ['overflow', report.summary.overflow],
    ['pageErrorRecords', report.summary.pageErrorRecords],
    ['consoleErrorRecords', report.summary.consoleErrorRecords],
    ['unexpectedResponseRecords', report.summary.unexpectedResponseRecords],
    ['failedRequestRecords', report.summary.failedRequestRecords],
    ['screenshotFailures', report.summary.screenshotFailures]
  ].filter(([, count]) => count > 0);
  if (gateFailures.length) {
    console.error('Capture gate failed: ' + gateFailures.map(([name, count]) => name + '=' + count).join(', '));
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  await stopOwnedServer(server.child);
}
