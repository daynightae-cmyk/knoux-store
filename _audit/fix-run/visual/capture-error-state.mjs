/**
 * Captures the real dock with a live error caption (driven through the E2E
 * build's `__kxMascot.emit`, which feeds the same reducer the runtime uses).
 * Evidence only; never shipped.
 */
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const PORT = 3348;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = join(process.cwd(), '_audit', 'fix-run', 'visual');
mkdirSync(OUT, { recursive: true });

const server = spawn(
  process.execPath,
  [join('node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-H', '127.0.0.1', '-p', String(PORT)],
  {
    cwd: process.cwd(),
    env: { ...process.env, NEXT_DIST_DIR: '.next-e2e', NODE_ENV: 'production', VERCEL_ENV: 'production', NEXT_PUBLIC_KX_TEST_HOOKS: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  },
);
let log = '';
server.stdout.on('data', (d) => { log += d.toString(); });
server.stderr.on('data', (d) => { log += d.toString(); });

for (let i = 0; i < 200; i += 1) {
  if (server.exitCode !== null) throw new Error(`server exited ${server.exitCode}: ${log.slice(-600)}`);
  try {
    if ((await fetch(`${BASE}/build`)).ok) break;
  } catch { /* starting */ }
  await new Promise((resolve) => setTimeout(resolve, 300));
}

try {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1670, height: 941 }, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  await page.waitForSelector('[data-kx-mascot] svg', { timeout: 120_000 });
  await page.waitForFunction(() => Boolean(window.__kxMascot));
  // Let the Build boot sequence finish so the real surface is on screen.
  await page.waitForTimeout(4200);
  await page.evaluate(() => {
    window.__kxMascot.emit({ type: 'gen.started', runId: 'evidence-1' });
    window.__kxMascot.emit({
      type: 'gen.failed',
      runId: 'evidence-1',
      failure: {
        kind: 'typecheck',
        code: 'TS2322',
        file: 'src/Hub.tsx',
        line: 42,
        message: "Type 'string' is not assignable to type 'number'",
        attempt: 2,
      },
    });
  });
  await page.waitForSelector('[data-kx-mascot][data-pose="error"]');
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(OUT, 'e2e-error-caption-1670x941.png') });
  await page.locator('[data-kx-mascot]').screenshot({ path: join(OUT, 'e2e-error-dock.png') });
  const text = await page.locator('[data-kx-mascot] [data-part="bubble"]').innerText();
  console.log(JSON.stringify({ bubble: text, pose: await page.locator('[data-kx-mascot] svg').getAttribute('data-pose'), anger: await page.locator('[data-kx-mascot] svg').getAttribute('data-anger') }, null, 2));
  await browser.close();
} finally {
  server.kill();
}
