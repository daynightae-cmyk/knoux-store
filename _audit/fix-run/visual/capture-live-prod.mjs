/**
 * Production evidence for the Living Sentinel dock.
 *
 * Starts an owned `next start` from the hook-free production build
 * (NEXT_DIST_DIR=.next-verify), captures /build at the three owner viewports,
 * and records the runtime facts: hook absent, text nodes present, no images,
 * no scroll growth, dock inside the viewport.
 */
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PORT = 3347;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = join(process.cwd(), '_audit', 'fix-run', 'visual');
mkdirSync(OUT, { recursive: true });

const server = spawn(
  process.execPath,
  [join('node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-H', '127.0.0.1', '-p', String(PORT)],
  {
    cwd: process.cwd(),
    env: { ...process.env, NEXT_DIST_DIR: '.next-verify', NODE_ENV: 'production', VERCEL_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
  },
);

let log = '';
server.stdout.on('data', (d) => { log += d.toString(); });
server.stderr.on('data', (d) => { log += d.toString(); });

async function waitForReady() {
  for (let i = 0; i < 200; i += 1) {
    if (server.exitCode !== null) throw new Error(`server exited ${server.exitCode}: ${log.slice(-800)}`);
    try {
      const r = await fetch(`${BASE}/build`);
      if (r.ok) return;
    } catch { /* starting */ }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error('server did not become ready');
}

const report = { base: BASE, dist: '.next-verify', viewports: {} };

try {
  await waitForReady();
  const browser = await chromium.launch();
  for (const [name, width, height] of [
    ['desktop', 1670, 941],
    ['tablet', 820, 1180],
    ['mobile', 390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
    await page.waitForSelector('[data-kx-mascot] svg', { timeout: 120_000 });
    await page.waitForTimeout(1500);
    const facts = await page.evaluate(() => {
      const dock = document.querySelector('[data-kx-mascot]');
      const svg = dock?.querySelector('svg');
      if (!dock || !svg) return null;
      const d = dock.getBoundingClientRect();
      const s = svg.getBoundingClientRect();
      const texts = [...svg.querySelectorAll('text')].map((t) => t.textContent);
      return {
        hook: typeof window.__kxMascot,
        pose: svg.getAttribute('data-pose'),
        anger: svg.getAttribute('data-anger'),
        texts,
        nodes: 1 + svg.querySelectorAll('*').length,
        images: document.querySelectorAll('[data-kx-mascot] img, [data-kx-mascot] image').length,
        dock: { left: Math.round(d.left), top: Math.round(d.top), right: Math.round(d.right), bottom: Math.round(d.bottom) },
        svg: { width: Math.round(s.width), height: Math.round(s.height) },
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
        innerWidth: window.innerWidth,
        animations: dock.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
      };
    });
    report.viewports[name] = facts;
    const file = join(OUT, `prod-build-${name}-${width}x${height}.png`);
    await page.screenshot({ path: file, fullPage: false });
    report.viewports[name].file = file;
    await page.close();
  }
  await browser.close();
} finally {
  server.kill();
}

writeFileSync(join(OUT, 'prod-build-evidence.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(report, null, 2));
