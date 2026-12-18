import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = process.env.KNOUX_AUDIT_BASE_URL ?? 'http://127.0.0.1:3411';
const routes = [
  ['build', '/build'], ['engineering', '/build/engineering'], ['pipeline', '/build/pipeline'],
  ['apps', '/build/apps'], ['services', '/build/services'], ['deployments', '/build/deployments'],
  ['docs', '/build/docs'], ['terminal', '/build/terminal'], ['powershell', '/build/powershell'],
  ['providers', '/build/providers'], ['free-ai-universe', '/build/free-ai-universe'],
  ['models', '/build/ai/models'], ['model-routing', '/build/ai/router'],
  ['proof-lab', '/build/proof-lab'], ['settings', '/build/settings'],
  ['market', '/build/market'], ['agents', '/build/agents'],
];
const viewports = [
  { name: 'desktop-1672x941', width: 1672, height: 941, mobile: false },
  { name: 'mobile-390x844', width: 390, height: 844, mobile: true },
];
const drawerRoutes = new Set(['build', 'providers', 'free-ai-universe', 'models', 'engineering']);
const errors = [];
const results = [];
await mkdir(HERE, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const [slug, route] of routes) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        isMobile: viewport.mobile,
        hasTouch: viewport.mobile,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const routeErrors = [];
      page.on('pageerror', (error) => routeErrors.push({ kind: 'pageerror', message: error.message }));
      page.on('console', (message) => {
        if (message.type() === 'error') routeErrors.push({ kind: 'console', message: message.text().slice(0, 500) });
      });
      page.on('response', (response) => {
        if (response.url().startsWith(BASE_URL) && response.status() >= 400) {
          routeErrors.push({ kind: 'http', status: response.status(), url: response.url() });
        }
      });
      let status = null;
      let navigationError = null;
      const started = Date.now();
      try {
        const response = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
        status = response?.status() ?? null;
        await page.locator('#main-content').waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(350);
      } catch (error) {
        navigationError = error.message;
      }

      const metrics = await page.evaluate(() => {
        const rect = (node) => {
          if (!node) return null;
          const r = node.getBoundingClientRect();
          return { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10, right: Math.round(r.right * 10) / 10, bottom: Math.round(r.bottom * 10) / 10 };
        };
        const style = (node) => {
          if (!node) return null;
          const c = getComputedStyle(node);
          return { display: c.display, gap: c.gap, rowGap: c.rowGap, columnGap: c.columnGap, padding: c.padding, overflow: c.overflow, overflowX: c.overflowX, overflowY: c.overflowY, gridTemplateRows: c.gridTemplateRows, gridTemplateColumns: c.gridTemplateColumns };
        };
        const one = (selector) => document.querySelector(selector);
        const shell = one('.dev-shell');
        const sidebar = one('#dev-sidebar');
        const main = one('#main-content');
        const universe = document.querySelector('[class*="universe"]');
        const namedPanels = ['hero', 'stack', 'overviewGrid', 'mapCard', 'railColumn', 'providerSection', 'connectGrid', 'modelGrid', 'viewGrid', 'detailAside'];
        const panels = [];
        for (const name of namedPanels) {
          const node = document.querySelector(`[class*="${name}"]`);
          if (node && node.getBoundingClientRect().width > 0) panels.push({ name, rect: rect(node), style: style(node) });
        }
        const nav = one('.dev-sidebar nav');
        const visibleLinks = nav ? [...nav.querySelectorAll('a')].filter((a) => a.getBoundingClientRect().height > 0).length : 0;
        const navEntry = performance.getEntriesByType('navigation')[0];
        const resourceEntries = performance.getEntriesByType('resource').filter((entry) => entry.name.startsWith(location.origin));
        return {
          viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
          document: { clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight, bodyScrollWidth: document.body.scrollWidth, bodyScrollHeight: document.body.scrollHeight, horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1 },
          shell: { rect: rect(shell), style: style(shell) },
          header: rect(one('.dev-shell__top')),
          grid: { rect: rect(one('.dev-shell__grid')), style: style(one('.dev-shell__grid')) },
          sidebar: { rect: rect(sidebar), style: style(sidebar), scrollHeight: sidebar?.scrollHeight ?? null, clientHeight: sidebar?.clientHeight ?? null, hasOpenDrawer: sidebar?.classList.contains('dev-sidebar--open') ?? false, visibleLinks },
          stage: rect(one('.dev-shell__stage')),
          main: { rect: rect(main), style: style(main), scrollWidth: main?.scrollWidth ?? null, clientWidth: main?.clientWidth ?? null, scrollHeight: main?.scrollHeight ?? null, clientHeight: main?.clientHeight ?? null, horizontalOverflow: (main?.scrollWidth ?? 0) > (main?.clientWidth ?? 0) + 1 },
          statusRail: rect(one('.dev-status-rail')),
          universe: { rect: rect(universe), style: style(universe), scrollHeight: universe?.scrollHeight ?? null, clientHeight: universe?.clientHeight ?? null },
          panels,
          perf: navEntry ? { durationMs: Math.round(navEntry.duration), domContentLoadedMs: Math.round(navEntry.domContentLoadedEventEnd), loadEventMs: Math.round(navEntry.loadEventEnd), transferBytes: resourceEntries.reduce((sum, entry) => sum + (entry.transferSize || 0), 0), resourceCount: resourceEntries.length } : null,
          title: document.title,
          h1: one('h1')?.textContent?.trim()?.slice(0, 160) ?? null,
        };
      }).catch((error) => ({ evaluateError: error.message }));

      const screenshotPath = path.join(HERE, `${viewport.name}-${slug}.jpg`);
      await page.screenshot({ path: screenshotPath, type: 'jpeg', quality: 82, animations: 'disabled', fullPage: false }).catch((error) => routeErrors.push({ kind: 'screenshot', message: error.message }));
      results.push({ slug, route, viewport: viewport.name, status, navigationError, elapsedMs: Date.now() - started, screenshot: path.basename(screenshotPath), metrics, errors: routeErrors });
      errors.push(...routeErrors.map((error) => ({ slug, route, viewport: viewport.name, ...error })));

      if (viewport.mobile && drawerRoutes.has(slug)) {
        const menu = page.locator('.dev-menu-button');
        if (await menu.isVisible().catch(() => false)) {
          await menu.click().catch(() => {});
          await page.waitForTimeout(150);
          const drawerPath = path.join(HERE, `${viewport.name}-${slug}-nav-open.jpg`);
          await page.screenshot({ path: drawerPath, type: 'jpeg', quality: 82, animations: 'disabled', fullPage: false }).catch((error) => routeErrors.push({ kind: 'drawer-screenshot', message: error.message }));
          results.push({ slug, route, viewport: `${viewport.name}-nav-open`, screenshot: path.basename(drawerPath), drawerOpen: await page.locator('#dev-sidebar.dev-sidebar--open').count() > 0 });
        }
      }
      await context.close();
      console.log(`${viewport.name} ${route} status=${status ?? 'ERR'} errors=${routeErrors.length} elapsed=${Date.now() - started}ms`);
    }
  }
} finally {
  await browser.close();
}
const output = { capturedAt: new Date().toISOString(), baseUrl: BASE_URL, note: 'Full-viewport screenshots; local read-only browser inspection. Dev server is not started or stopped by this script.', routeCount: routes.length, screenshotCount: results.filter((item) => item.screenshot).length, errors, results };
await writeFile(path.join(HERE, 'results.json'), JSON.stringify(output, null, 2), 'utf8');
console.log(`Wrote ${path.join(HERE, 'results.json')}; ${output.screenshotCount} screenshots; ${errors.length} captured errors.`);
