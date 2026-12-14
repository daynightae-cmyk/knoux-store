import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [base = 'http://127.0.0.1:3000', output = 'qa/visual-parity/application-hub-probe', routesArg = '/build,/build/pipeline,/build/apps,/build/engineering,/build/providers', settleArg = '2500'] = process.argv.slice(2);
const settleMs = Number(settleArg);
const routes = routesArg.split(',').filter(Boolean);
const root = resolve(output);
await mkdir(root, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1670, height: 941 }, deviceScaleFactor: 1 });
const records = [];

for (const route of routes) {
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const badResponses = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('requestfailed', request => failedRequests.push({ url: request.url(), error: request.failure()?.errorText ?? 'unknown' }));
  page.on('response', response => { if (response.status() >= 400) badResponses.push({ url: response.url(), status: response.status() }); });
  let status = null;
  let navigationError = null;
  let redirectChain = [];
  try {
    const response = await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded', timeout: 60000 });
    status = response?.status() ?? null;
    const chain = [];
    let request = response?.request();
    while (request) {
      chain.unshift(request.url());
      request = request.redirectedFrom();
    }
    redirectChain = chain;
    await page.waitForLoadState('load', { timeout: 20000 }).catch(() => {});
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    await page.waitForTimeout(settleMs);
  } catch (error) {
    navigationError = error.message;
  }
  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const active = [...document.querySelectorAll('[aria-current="page"]')].map(element => ({ text: element.textContent?.trim(), href: element.getAttribute('href'), class: element.className }));
    return {
      href: location.href,
      origin: location.origin,
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      title: document.title,
      h1: [...document.querySelectorAll('h1')].map(element => element.textContent?.trim()),
      active,
      document: { clientWidth: doc.clientWidth, scrollWidth: doc.scrollWidth, clientHeight: doc.clientHeight, scrollHeight: doc.scrollHeight, overflowX: Math.max(0, doc.scrollWidth - doc.clientWidth), overflowY: Math.max(0, doc.scrollHeight - doc.clientHeight) },
      boot: Boolean(document.querySelector('[data-boot]')),
    };
  }).catch(error => ({ evaluationError: error.message }));
  const name = route.replace(/^\//, '').replaceAll('/', '__').replaceAll('#', '__') || 'root';
  await page.screenshot({ path: resolve(root, `${name}-1670x941.png`), fullPage: false, animations: 'disabled', timeout: 45000 }).catch(error => { navigationError ??= error.message; });
  records.push({ route, base, status, navigationError, redirectChain, metrics, consoleErrors, pageErrors, failedRequests, badResponses });
  console.log(JSON.stringify({ route, status, final: metrics.href, title: metrics.title, active: metrics.active, document: metrics.document, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length, failedRequests: failedRequests.length, badResponses: badResponses.length }));
  await page.close();
}

await writeFile(resolve(root, 'capture.json'), JSON.stringify({ capturedAt: new Date().toISOString(), base, viewport: { width: 1670, height: 941 }, settleMs, records }, null, 2) + '\n');
await context.close();
await browser.close();
