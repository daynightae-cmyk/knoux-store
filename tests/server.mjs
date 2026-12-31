import { spawn } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

/**
 * A production server for the test suite to talk to.
 *
 * Two things are centralised here that used to be duplicated per test file,
 * and both are properties the suite depends on:
 *
 *   - the server is a *production* build (`next start`), not a dev server, so
 *     the assertions are about what a visitor actually receives;
 *   - it runs with the network isolation guard loaded, so a page render
 *     cannot silently depend on a third-party API being up.
 *
 * The guard is passed through `NODE_OPTIONS` rather than imported, because the
 * server is a separate process and the point is that *it* cannot reach the
 * internet either.
 */

const here = dirname(fileURLToPath(import.meta.url));

export const NETWORK_GUARD = join(here, 'isolate-network.mjs');

export function serverEnv(overrides = {}) {
  const env = { ...process.env, ...overrides };
  // A `file://` URL, not a path: on Windows an absolute path is parsed as a
  // URL with a `d:` scheme and the preload silently refuses to load.
  const preload = `--import ${pathToFileURL(NETWORK_GUARD).href}`;
  env.NODE_OPTIONS = env.NODE_OPTIONS ? `${env.NODE_OPTIONS} ${preload}` : preload;
  return env;
}

export function startServer({ port, env = {} }) {
  /*
   * The child's output goes to a temporary log, not to `ignore`.
   *
   * This harness used to discard it, and a run that lost the race for a port
   * (or for the build directory) reported only "Production server exited with
   * 1" with nothing about why -- indistinguishable, from the outside, from a
   * real defect in the page under test. The log is unlinked as soon as the
   * process exits, so it never becomes a file the suite leaves behind; when the
   * server does exit, the last lines it wrote are quoted in the failure.
   */
  const logDirectory = mkdtempSync(join(tmpdir(), 'knoux-next-start-'));
  const logPath = join(logDirectory, 'server.log');
  const logHandle = openSync(logPath, 'w');
  const child = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'],
    { env: serverEnv(env), stdio: ['ignore', logHandle, logHandle], cwd: join(here, '..') },
  );
  closeSync(logHandle);
  child.serverLog = logPath;
  /* Kept until this process ends: `waitForServer` reads it when the child
     exits, and the `exit` event fires before a later `.then` on that promise,
     so deleting it there would remove the reason before it could be quoted. */
  process.once('exit', () => {
    /* A server that outlives its test process keeps the port bound, so the
       next run of the suite in the same job (npm test, then test:coverage)
       loses the bind with EADDRINUSE. SIGTERM from the `after` hook is the
       polite request; this is the guarantee. */
    if (child.exitCode === null && child.signalCode === null) {
      try { child.kill('SIGKILL'); } catch { /* already gone */ }
    }
    try { rmSync(logDirectory, { recursive: true, force: true }); } catch { /* already gone */ }
  });
  return child;
}

/**
 * A port the operating system has just confirmed is free.
 *
 * The coverage job runs the suite twice in one job: `npm test`, then
 * `npm run test:coverage`, seconds apart. With a fixed port the first run's
 * server can still be shutting down when the second one tries to bind; the new
 * child exits with EADDRINUSE and every test in the file fails against a
 * process that was never the one it started. A port the kernel hands out for
 * this run is not one the previous run was using, so the race cannot be
 * inherited across runs.
 */
export async function freePort() {
  return new Promise((done, fail) => {
    const probe = createServer();
    probe.once('error', fail);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
  });
}

/** The last lines a server wrote before it exited, or an empty string. */
function exitReason(child) {
  try {
    const text = readFileSync(child.serverLog, 'utf8').trim();
    if (!text) return '';
    return `\n  next start said:\n    ${text.split(/\r?\n/).slice(-8).join('\n    ')}`;
  } catch {
    return '';
  }
}

/**
 * Is something already listening on the port?
 *
 * `next start` binds a fixed port. Two test files that both ask for one server
 * and start it at the same moment race for the same socket, and the loser exits
 * immediately -- so every test in that file failed with an opaque exit code
 * while the same file passed on its own. Asking first turns a race into a wait.
 */
async function isListening(port) {
  return new Promise((done) => {
    const socket = createServer();
    socket.once('error', (error) => done(error?.code === 'EADDRINUSE'));
    socket.once('listening', () => socket.close(() => done(false)));
    socket.listen(port, '127.0.0.1');
  });
}

/**
 * Wait until the server answers.
 *
 * Two properties are load-bearing:
 *
 *   - a port that is merely busy is not a failure. If the child exited but the
 *     address answers, another instance of this build won the socket and is
 *     serving exactly what the tests assert on;
 *   - a child that exited for its own reason fails loudly, with the reason it
 *     printed. It is never reported as "did not start in time".
 */
export async function waitForServer(child, origin, { attempts = 200, delayMs = 150 } = {}) {
  const { port } = new URL(origin);
  let exited = false;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (child.exitCode !== null) {
      exited = true;
      const serving = await fetch(origin).then((response) => response.ok, () => false);
      if (serving) return;
      throw new Error(`Production server exited with ${child.exitCode}${exitReason(child)}`);
    }
    try {
      const response = await fetch(origin);
      if (response.ok) return;
    } catch {
      /* still starting */
    }
    if (!exited && (await isListening(port))) {
      const serving = await fetch(origin).then((response) => response.ok, () => false);
      if (serving) return;
    }
    await new Promise((done) => setTimeout(done, delayMs));
  }
  throw new Error('Production server did not start in time');
}

/**
 * Strips markup so an assertion is about the sentence a visitor reads.
 *
 * Entities are decoded in one pass, and only once. Decoding them in sequence —
 * `&amp;` first, then `&lt;` — is a double-unescape: `&amp;lt;` in the document
 * becomes `&lt;` after the first rule and then `<` after the second, so a
 * literal `&lt;` in the page is asserted as if it were markup. One pass with one
 * alternation cannot re-interpret its own output.
 */
export function visibleText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|quot|#x27|#39|lt|gt);/g, (_, entity) => {
      switch (entity) {
        case 'amp': return '&';
        case 'quot': return '"';
        case '#x27':
        case '#39': return "'";
        case 'lt': return '<';
        default: return '>';
      }
    })
    .replace(/\s+/g, ' ')
    .trim();
}
