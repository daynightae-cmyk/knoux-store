import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';

const root = process.cwd();
const git = process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git';
const args = process.argv.slice(2);
const value = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const flag = name => args.includes(name);

const baseUrl = value('--base', 'http://localhost:3000');
const route = value('--route', '/build/providers');
const label = value('--label', 'before');
const outDir = resolve(value('--out', join(root, 'qa/visual-parity/providers-stage')));
const viewports = value('--viewports', '1672x941').split(',').map(spec => {
  const match = /^(\d+)x(\d+)$/.exec(spec.trim());
  if (!match) throw new Error('Invalid viewport: ' + spec);
  return { width: Number(match[1]), height: Number(match[2]) };
});
const referencePath = value('--reference', null);
const storageState = value('--storage-state', null);
const head = execFileSync(git, ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const branch = execFileSync(git, ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const sha256File = async path => createHash('sha256').update(await readFile(path)).digest('hex');

await mkdir(outDir, { recursive: true });
const referenceSha256 = referencePath ? await sha256File(referencePath) : null;

const browser = await chromium.launch({ headless: true });
const report = {
  schemaVersion: 1,
  label,
  capturedAt: new Date().toISOString(),
  route,
  baseUrl,
  branch,
  head,
  reference: referencePath ? { path: referencePath, sha256: referenceSha256 } : null,
  storageState,
  records: []
};

for (const viewport of viewports) {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    viewport,
    ...(storageState ? { storageState } : {})
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const badResponses = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => pageErrors.push({ name: error.name, message: error.message }));
  page.on('requestfailed', request => failedRequests.push({ url: request.url(), failure: request.failure()?.errorText ?? 'unknown' }));
  page.on('response', response => { if (response.status() >= 400) badResponses.push({ url: response.url(), status: response.status() }); });

  let navigationError = null;
  let status = null;
  try {
    const navigation = await page.goto(baseUrl + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
    status = navigation?.status() ?? null;
    await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
      const images = Array.from(document.images);
      await Promise.race([
        Promise.all(images.map(image => image.complete ? Promise.resolve() : new Promise(res => { image.addEventListener('load', res, { once: true }); image.addEventListener('error', res, { once: true }); }))),
        new Promise(res => setTimeout(res, 8000))
      ]);
      await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
    });
    await page.waitForTimeout(1200);
    await page.addStyleTag({ content: '*,*::before,*::after{caret-color:transparent!important;scroll-behavior:auto!important;animation-play-state:paused!important;transition:none!important}' });
    await page.evaluate(() => document.getAnimations().forEach(animation => animation.pause()));
  } catch (error) {
    navigationError = { name: error.name, message: error.message };
  }

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const bounds = element => {
      const rect = element.getBoundingClientRect();
      return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) };
    };
    const main = document.querySelector('main');
    const scrollers = Array.from(document.querySelectorAll('*'))
      .filter(element => element.scrollHeight - element.clientHeight > 4 || element.scrollWidth - element.clientWidth > 4)
      .slice(0, 12)
      .map(element => ({
        tag: element.tagName.toLowerCase(),
        className: typeof element.className === 'string' ? element.className.slice(0, 120) : '',
        clientHeight: element.clientHeight,
        scrollHeight: element.scrollHeight,
        clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth,
        overflowY: getComputedStyle(element).overflowY,
        overflowX: getComputedStyle(element).overflowX
      }));
    return {
      url: location.href,
      title: document.title,
      viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
      document: {
        clientWidth: doc.clientWidth, scrollWidth: doc.scrollWidth,
        clientHeight: doc.clientHeight, scrollHeight: doc.scrollHeight,
        overflowX: Math.max(0, doc.scrollWidth - doc.clientWidth),
        overflowY: Math.max(0, doc.scrollHeight - doc.clientHeight)
      },
      body: { scrollHeight: body?.scrollHeight ?? null, scrollWidth: body?.scrollWidth ?? null },
      main: main ? bounds(main) : null,
      h1: (() => { const el = document.querySelector('h1'); return el ? { text: el.textContent.trim().slice(0, 120), ...bounds(el) } : null; })(),
      scrollers
    };
  });

  const name = `${label}-${viewport.width}x${viewport.height}.png`;
  await page.screenshot({ path: join(outDir, name), fullPage: false, animations: 'disabled', caret: 'hide', timeout: 60000 });
  report.records.push({ viewport, name, httpStatus: status, navigationError, metrics, consoleErrors, pageErrors, failedRequests, badResponses });
  console.log(`${label} ${route} ${viewport.width}x${viewport.height} HTTP=${status} overflowX=${metrics.document.overflowX} overflowY=${metrics.document.overflowY} pageErrors=${pageErrors.length} consoleErrors=${consoleErrors.length} badResponses=${badResponses.length} failedRequests=${failedRequests.length}`);
  await context.close();
}

await browser.close();
report.completedAt = new Date().toISOString();
await writeFile(join(outDir, `${label}-report.json`), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('Report: ' + join(outDir, `${label}-report.json`));
