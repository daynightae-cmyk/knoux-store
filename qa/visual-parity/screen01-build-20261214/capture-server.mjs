import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const outDir = join(root, 'qa/visual-parity/screen01-build-20261214');
const base = 'http://127.0.0.1:3451';

const viewports = [
  { name: '1672x941', width: 1672, height: 941 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
  { name: '360x800', width: 360, height: 800 },
];

const routes = ['/build', '/build?intro=1', '/build#workspace'];

await mkdir(outDir, { recursive: true });

const server = spawn('npx.cmd', ['next', 'start', '-p', '3451'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
});
server.stdout.on('data', d => process.stdout.write(`[server] ${d}`));
server.stderr.on('data', d => process.stderr.write(`[server] ${d}`));

let ready = false;
for (let i = 0; i < 30; i++) {
  await new Promise(r => setTimeout(r, 1000));
  try {
    const res = await fetch(base + '/build');
    if (res.status === 200) { ready = true; break; }
  } catch { /* keep waiting */ }
}
if (!ready) {
  console.error('Server did not become ready on port 3451');
  server.kill();
  process.exit(1);
}
console.log('Server ready on port 3451');

const browser = await chromium.launch({ headless: true });
const records = [];

for (const route of routes) {
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];
    page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push({ text: msg.text() }); });
    page.on('pageerror', err => consoleErrors.push({ text: err.message }));
    page.on('requestfailed', req => failedRequests.push({ url: req.url(), failure: req.failure()?.errorText }));

    const url = base + route;
    const res = await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    const metrics = await page.evaluate(() => {
      const active = document.querySelector('.dev-nav-link--active');
      const sidebar = document.getElementById('dev-sidebar');
      const hero = document.querySelector('#dash-hero-title');
      const panels = document.querySelectorAll('.panel');
      return {
        title: document.title,
        h1: hero ? hero.textContent : null,
        activeNav: active ? { text: active.textContent, href: active.getAttribute('href') } : null,
        sidebarVisible: !!sidebar,
        panelCount: panels.length,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        scrollHeight: document.documentElement.scrollHeight,
        clientHeight: document.documentElement.clientHeight,
      };
    });
    const safeName = route.replace(/[^a-z0-9]/gi, '_') || 'root';
    const fileName = `build__${safeName}-${vp.name}.png`;
    await page.screenshot({ path: join(outDir, fileName), fullPage: false });
    records.push({ route, viewport: vp, status: res?.status(), file: fileName, metrics, consoleErrors, failedRequests });
    await context.close();
  }
}

await browser.close();
await writeFile(join(outDir, 'capture.json'), JSON.stringify({ capturedAt: new Date().toISOString(), base, records }, null, 2));

server.kill();
console.log('Capture complete:', records.length, 'screenshots');
console.log(JSON.stringify(records.map(r => ({ route: r.route, viewport: r.viewport.name, status: r.status, file: r.file, consoleErrors: r.consoleErrors.length, failedRequests: r.failedRequests.length })), null, 2));
