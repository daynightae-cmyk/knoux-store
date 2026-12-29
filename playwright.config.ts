import { defineConfig, devices } from '@playwright/test';

/**
 * Browser verification for KNOuX.
 *
 * The previous audit never ran a browser, so nothing in the repository could
 * evidence a claim about layout, responsiveness or accessibility. This is that
 * capability, and it is deliberately small: one browser, a production build,
 * and assertions about properties that are either true or false rather than
 * about how a page looks today.
 *
 * Three things are checked, and they are different kinds of claim:
 *
 *   routes      every primary route renders, with its heading and landmarks
 *   geometry    no horizontal overflow at any supported width, and no dead
 *               region that a viewport measurement can justify
 *   a11y        an automated axe pass, which finds machine-detectable problems
 *               and explicitly cannot find most of the rest
 *
 * Screenshots are written for every route at every class of width so a human
 * can review what the numbers mean. They are evidence, not a snapshot test:
 * a visual-regression baseline would fail on any deliberate change, and this
 * branch contains deliberate changes.
 *
 * The production build is used rather than `next dev` because a dev server
 * compiles on demand, serves unbundled modules and adds HMR. None of that is
 * what a visitor receives.
 */

const PORT = Number(process.env.KNOUX_E2E_PORT ?? 3311);

/**
 * The suite talks to the server by its literal IPv4 address, and the server
 * binds that same literal address.
 *
 * This used to be `http://localhost:${PORT}` with `next start -H localhost`.
 * That looks equivalent and is not. On this host `localhost` resolves to
 * `::1` first and `127.0.0.1` second, and `next start -H localhost` binds the
 * *first* answer only — so the server listened on `[::1]:3311` and nothing
 * listened on `127.0.0.1:3311` at all:
 *
 *   $ netstat -ano | findstr :3311
 *   TCP    [::1]:3311    [::]:0    LISTENING    15352
 *   $ curl http://127.0.0.1:3311/            -> connection refused
 *   $ curl http://[::1]:3311/               -> 200
 *
 * The browser resolves `localhost` itself, and it does not always pick the
 * same address. When it picked the IPv4 one the navigation was refused at the
 * TCP layer, and the responsive-geometry suite reported it as a failed route:
 *
 *   Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:3311/products
 *
 * Three routes failed that way in a 1386-test run — `/products` at 1280x800,
 * `/creative` at 1024x768 and `/build/pipeline` at 820x1180 — while the same
 * routes passed minutes later at the same width. None of them overflowed; the
 * transport underneath them was flaky, and the flakiness was reported as a
 * product defect.
 *
 * Using one literal address on both ends removes the resolution step
 * entirely: the browser cannot pick an address the server is not listening on.
 * `scripts/css-integrity.mjs` and `e2e/build-connected.spec.ts` already use
 * this convention; the Playwright config was the only place that resolved a
 * name.
 */
const HOST = '127.0.0.1';
const BASE_URL = `http://${HOST}:${PORT}`;

/**
 * Where Playwright writes traces, screenshots and the per-test error context.
 *
 * One directory, shared by everything, is the default. It is also the reason
 * two suites cannot run side by side against the same checkout: Playwright
 * creates a numbered `.playwright-artifacts-N` folder per run inside it, and
 * the run that finishes first deletes the folder the other one is still
 * writing to. The failure that comes out has nothing to do with the page:
 *
 *   Error: browserContext.close: ENOENT: no such file or directory,
 *   open '.../e2e/.artifacts/.playwright-artifacts-3/traces/...recording488.network'
 *
 * The assertion before it had passed. A responsive run held open alongside
 * the accessibility run produced four such failures across 1682 tests, and
 * every one of them was a missing trace file rather than a layout defect —
 * a phantom failure that points the next person at a page that is fine.
 *
 * CI runs one project per job on its own machine and uploads a fixed path,
 * so the shared directory is kept there. A local run gets a directory of its
 * own, so two suites can run at the same time without stepping on each
 * other.
 */
const ARTIFACT_ROOT = './e2e/.artifacts';
const outputDir = process.env.CI ? ARTIFACT_ROOT : `${ARTIFACT_ROOT}-${process.pid}`;

/**
 * The production build is Arabic-first (VISUAL_R3 blueprint: the root layout
 * anchors `lang="ar" dir="rtl"` and a fresh visitor receives Arabic copy).
 * The English-world specs were written while English was the default, and
 * they assert English copy and accessible names. Rather than deleting that
 * coverage, every browser context starts as a visitor who has chosen English
 * through the real preference store (`knoux.sentinel.language`) — the same
 * state the header picker writes. The language-specific specs opt out with an
 * empty `storageState` and exercise the Arabic-first default directly.
 */
const ENGLISH_VISITOR_STORAGE = {
  cookies: [],
  origins: [
    {
      origin: new URL(BASE_URL).origin,
      localStorage: [
        { name: 'knoux.sentinel.language', value: 'en' },
        // The V3 Living Identity film plays in full on a first visit (no skip,
        // 31.4s). The existing suites are not about the intro, so every default
        // context starts as a returning visitor: Home straight away, mascot
        // above the real K. `e2e/splash-pace.spec.ts` opts out with a fresh
        // context to exercise the first-visit film itself.
        { name: 'knoux_seen', value: '1' },
      ],
    },
  ],
};

/**
 * Visitor storage for the V3 intro specs (`e2e/splash-pace.spec.ts`): a fresh
 * visitor (no `knoux_seen`, no language override) so the Arabic-first default
 * and the first-visit film are what the browser actually receives.
 */
const FRESH_VISITOR_STORAGE = { cookies: [], origins: [] };

export default defineConfig({
  testDir: './e2e',
  outputDir,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['list'], ['json', { outputFile: 'e2e/.artifacts/report.json' }]] : [['list']],

  use: {
    baseURL: BASE_URL,
    storageState: ENGLISH_VISITOR_STORAGE,
    ...(process.env.KNOUX_E2E_BROWSER_CHANNEL === 'chrome' ? { channel: 'chrome' } : {}),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Reduced motion is honoured throughout: the suite must not be measuring an
    // animation that a user has asked the system not to run.
    reducedMotion: 'reduce',
  },

  projects: [
    {
      name: 'desktop',
      testIgnore: /e2e\/splash-pace\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'tablet',
      testIgnore: /e2e\/splash-pace\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, isMobile: false },
    },
    {
      name: 'mobile',
      // A real mobile profile, not a narrow desktop window: the user agent,
      // touch points and device scale all change what a page must handle.
      testIgnore: /e2e\/splash-pace\.spec\.ts/,
      use: { ...devices['Pixel 7'] },
    },
    {
      // The V3 intro suite runs once on desktop with fresh visitor storage:
      // the first-visit film is a 31.4s once-per-store experience and the
      // bypass/fallback assertions do not depend on the viewport.
      name: 'intro',
      testMatch: /e2e\/splash-pace\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, storageState: FRESH_VISITOR_STORAGE },
    },
  ],

  webServer: {
    // The host is the literal address, not a name: see the note on HOST above.
    command: `npx next start -p ${PORT} -H ${HOST}`,
    url: BASE_URL,
    // A server from another checkout can serve stale HTML against new assets.
    // Occupied ports fail unless the operator explicitly identifies the current
    // verified production server for a resource-constrained local run.
    reuseExistingServer: process.env.KNOUX_E2E_REUSE_CURRENT === '1',
    timeout: 120_000,
    env: {
      // The workspace boundary is exercised as a deployment would answer, so
      // the browser suite sees the same 401 a public visitor would.
      VERCEL_ENV: 'production',
      // Living Sentinel E2E only: exposes `window.__kxMascot.emit` so a spec
      // can drive the state machine with a real-shaped event. The flag is
      // inlined at BUILD time (next.config.mjs `env.KX_MASCOT_TEST_HOOKS`), so
      // the Playwright dist must be built with the same variable:
      //   NEXT_DIST_DIR=.next-e2e NEXT_PUBLIC_KX_TEST_HOOKS=1 npm run build
      //   NEXT_DIST_DIR=.next-e2e npx playwright test e2e/mascot.spec.ts
      // A normal production build never sets it, inlines '0', and contains no
      // `__kxMascot` reference at all (verified by the release gate).
      NEXT_PUBLIC_KX_TEST_HOOKS: '1',
      // Fixture-driven specs intercept the guarded `/api/build/*` requests in
      // the browser and need the server-computed Build session to let the page
      // issue them (`e2e/fixtures/operator.ts`). `readBuildSession` honours the
      // operator cookie only while the server process carries this flag; API
      // guards never consult it, so the anonymous 401 boundary is unchanged.
      KNOUX_E2E_OPERATOR: '1',
    },
  },
});
