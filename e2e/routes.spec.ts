import { test, expect } from '@playwright/test';
import { PRIMARY_ROUTES, EVIDENCE_DIR, RESPONSIVE_MATRIX, LARGEST_BLANK_BAND_SOURCE } from './routes';
import { operatorSession } from './fixtures/operator';
import { join } from 'node:path';

/**
 * Every route renders, and the page a visitor receives is the page that is
 * shipped.
 *
 * The route list is read from `src/app` on disk rather than typed here, so a
 * page added last month is covered without anyone remembering to add it.
 */

const slug = (route: string) => route.replace(/^\//, '').replace(/\//g, '-') || 'home';

/**
 * Wait until the page has stopped changing shape.
 *
 * A geometry measurement taken the instant `domcontentloaded` fires measures a
 * page that is still mounting: on `/products` the document was 11380px tall at
 * that moment and 11646px two frames later, and the region between the two
 * heights was — correctly, for a page that had not finished arriving — an
 * empty band of 620px. The page was never broken; it had not finished
 * arriving. Measuring it anyway turned a page that reads correctly into a
 * failure that named a defect that did not exist.
 *
 * The page is settled when its height is the same in two consecutive frames
 * and its fonts have loaded. That is the page a visitor reads, and it is the
 * page this suite means to measure. The wait is bounded, so a page that
 * genuinely never settles is measured rather than hanging the run.
 */
async function settleLayout(page: import('@playwright/test').Page): Promise<void> {
  // The linked stylesheets must be applied before any geometry is read. Under
  // host load, `domcontentloaded` can fire while a stylesheet is still in
  // flight; measuring then reads an unstyled document and reports overflow
  // that no visitor ever sees. Bounded, so a genuinely missing stylesheet is
  // still measured rather than hanging the run.
  await page
    .waitForFunction(
      () => {
        const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'));
        return links.every((link) => link.sheet !== null);
      },
      undefined,
      { timeout: 10_000, polling: 100 },
    )
    .catch(() => undefined);
  await page.evaluate(() => document.fonts?.ready).catch(() => undefined);
  await page
    .waitForFunction(
      () => {
        const height = document.documentElement.scrollHeight;
        const state = window as unknown as { __knouxMeasuredHeight?: number };
        if (state.__knouxMeasuredHeight === height) return true;
        state.__knouxMeasuredHeight = height;
        return false;
      },
      undefined,
      { timeout: 5_000, polling: 'raf' },
    )
    .catch(() => undefined);
}

/**
 * Navigate to a route, retrying a refused or reset connection.
 *
 * A responsive run is 1386 navigations spread over an hour on a loaded
 * machine. The server underneath it is a single Node process, and a TCP
 * connection can be refused by the operating system for reasons that have
 * nothing to do with the page: the listen backlog filling, a keep-alive
 * socket being torn down between the browser's SYN and the server's accept.
 *
 * When that happened the suite reported it as a broken route:
 *
 *   Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:3311/creative
 *
 * The failure named `/creative` at 1024x768, and `/creative` at 1024x768
 * passed, with an overflow of zero, minutes later in the same run. That is a
 * transport blip being reported as a layout defect, and it is worse than no
 * test at all: it sends the next person to look for an overflow that does not
 * exist.
 *
 * So the retry is scoped as narrowly as it can be:
 *
 *   - only a connection-level error is retried. An overflow, a missing
 *     heading, a timeout waiting for an element — none of those are retried,
 *     because none of them are transport faults;
 *   - the page is reloaded and re-measured from scratch. The assertion still
 *     runs against a page that actually loaded;
 *   - the retry is bounded. If the server is genuinely down, the test still
 *     fails, with the original connection error.
 *
 * A refused request is therefore never converted into a pass. It is only
 * allowed to become a pass by being replaced by a request that succeeded and
 * was then measured on its merits.
 */
const CONNECTION_LEVEL_ERRORS = [
  'net::ERR_CONNECTION_REFUSED',
  'net::ERR_CONNECTION_RESET',
  'net::ERR_CONNECTION_CLOSED',
  'net::ERR_EMPTY_RESPONSE',
  'net::ERR_SOCKET_NOT_CONNECTED',
];

async function gotoRoute(
  page: import('@playwright/test').Page,
  route: string,
  attempts = 4,
): Promise<import('@playwright/test').Response | null> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await page.goto(route, { waitUntil: 'domcontentloaded' });
    } catch (error) {
      const message = String(error);
      const transportFault = CONNECTION_LEVEL_ERRORS.some((code) => message.includes(code));
      if (!transportFault || attempt === attempts) throw error;
      lastError = error;
      // Bounded backoff: a server that is restarting needs a moment, and a
      // server that is gone must not be waited on forever.
      await page.waitForTimeout(500 * attempt);
    }
  }
  throw lastError;
}

test('Home wing descriptions remain fully readable with keyboard focus at narrow widths', async ({ page }) => {
  // Home's wing block is DivisionGalaxy: eight focusable planets, and the
  // world panel beside the constellation describes whichever planet holds
  // focus. Every wing's statement must be fully readable when its planet is
  // focused, at every narrow width.
  for (const width of [1440, 820, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const planets = page.locator('[data-galaxy-planet]');
    await expect(planets).toHaveCount(8);
    const statement = page.locator('[data-galaxy-statement]');
    for (let index = 0; index < 8; index += 1) {
      await planets.nth(index).focus();
      await expect(planets.nth(index)).toHaveAttribute('aria-pressed', 'true');
      await expect(statement).toBeVisible();
      const text = (await statement.innerText()).trim();
      expect(text.length, `Wing ${index + 1} shows no statement at ${width}px`).toBeGreaterThan(0);
      expect(
        await statement.evaluate((element) => element.scrollHeight - element.clientHeight),
        `Wing ${index + 1} statement clipped at ${width}px`,
      ).toBeLessThanOrEqual(1);
    }
  }
});

test.describe('route rendering', () => {
  for (const route of PRIMARY_ROUTES) {
    test(`${route} renders with a heading and a language`, async ({ page }) => {
      const response = await gotoRoute(page, route);
      expect(response?.status(), `${route} must respond 200`).toBe(200);

      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.locator('.store-starfield')).toHaveCount(1);
      await expect(page.locator('.store-starfield')).toHaveAttribute('aria-hidden', 'true');

      // A page with no h1 is a page whose structure cannot be navigated. One
      // h1 is checked rather than several, because several usually means the
      // composition is accidental.
      const h1 = page.locator('h1');
      await expect(h1).toHaveCount(1);
      const heading = (await h1.first().innerText()).trim();
      expect(heading.length, `${route} must have a non-empty h1`).toBeGreaterThan(1);

      // Landmarks: a main region, and a way past the navigation.
      await expect(page.locator('main, [role="main"]').first()).toBeVisible();

      /**
       * The navigation landmark must exist, and it must be reachable.
       *
       * The first version asserted `nav` was *visible*, which is true on
       * desktop and false on every mobile route: below 760px the desktop
       * navigation is hidden and the mobile panel — a real `<nav>` inside a
       * collapsed overlay — is what a visitor actually uses. Thirty-three
       * routes failed for a layout decision that was correct.
       *
       * So this asks the question the check was written for: can a keyboard
       * user get to the navigation from here? At any width that is a visible
       * navigation control — the desktop bar itself, or the toggle that opens
       * the mobile panel. A control that is present and visible, and whose
       * activation reveals a `<nav>`, is the thing that is actually required.
       */
      const navigation = await page.evaluate(() => {
        const visible = (element: Element | null) => {
          if (!element) return false;
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
        };
        const navs = Array.from(document.querySelectorAll('nav'));
        const toggles = Array.from(
          document.querySelectorAll('.mobile-toggle, [aria-controls][aria-expanded]'),
        );
        // A visible toggle only counts when the region it controls actually
        // carries a navigation landmark. The R3 shell also renders unrelated
        // disclosure controls (for example the Sentinel dock) that match the
        // attribute selector but open a companion panel, not navigation.
        const navigationToggle = toggles.find((toggle) => {
          if (!visible(toggle)) return false;
          if (toggle.matches('.mobile-toggle')) return true;
          const controls = toggle.getAttribute('aria-controls');
          const target = controls ? document.getElementById(controls) : null;
          return !!target && (target.tagName === 'NAV' || !!target.querySelector('nav'));
        });
        return {
          navLandmarks: navs.length,
          anyNavVisible: navs.some(visible),
          toggle: navigationToggle
            ? navigationToggle.getAttribute('aria-label') ||
              navigationToggle.textContent?.trim() ||
              'navigation'
            : null,
        };
      });

      expect(
        navigation.navLandmarks,
        `${route} has no <nav> landmark at all`,
      ).toBeGreaterThan(0);
      expect(
        navigation.anyNavVisible || navigation.toggle !== null,
        `${route} offers no way to reach the navigation at ${page.viewportSize()?.width}px: ` +
          `no visible <nav> and no visible navigation control`,
      ).toBe(true);
    });
  }
});

/**
 * No horizontal overflow, at every width the site claims to support.
 *
 * This is the one responsive property that is objectively true or false: a
 * document that scrolls sideways at 375px is broken at 375px, regardless of how
 * the page looks. It is measured from the document, not from a CSS class, so
 * a regression introduced anywhere is caught.
 */
test.describe('responsive geometry', () => {
  /**
   * One route per test, at every width the site claims to support.
   *
   * The measurement was a loop inside a single test: one test loaded all
   * forty-two public routes at one width. Every route was measured exactly as
   * before, but the test had to finish all of them inside one 60s budget, so
   * on a real mobile profile — where a page costs a second and a half — the
   * budget expired before the last route was measured. The failure that came
   * out of that was a timeout, not a defect, and a timeout hides the route it
   * happened on.
   *
   * The property being claimed is per page: this route does not overflow at
   * this width. So it is now measured per page, at the same widths, with the
   * same threshold and the same message. Nothing is skipped, nothing is
   * relaxed, and a failure names the route and the width that failed.
   */
  for (const size of RESPONSIVE_MATRIX) {
    for (const route of PRIMARY_ROUTES) {
      test(`no horizontal overflow at ${size.name} · ${route}`, async ({ page }) => {
        await page.setViewportSize({ width: size.width, height: size.height });

        await gotoRoute(page, route);
        await settleLayout(page);

        const measurement = await page.evaluate(() => {
          const doc = document.documentElement;
          // 1px of tolerance: a sub-pixel rounding artefact is not a defect,
          // and failing on it would train people to ignore this test.
          const overflow = doc.scrollWidth - doc.clientWidth;
          const offenders: string[] = [];
          if (overflow > 1) {
            for (const el of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
              const rect = el.getBoundingClientRect();
              if (rect.width === 0) continue;
              if (rect.right > doc.clientWidth + 1 || rect.left < -1) {
                const id = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${
                  el.className && typeof el.className === 'string'
                    ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}`
                    : ''
                }`;
                if (offenders.length < 6) offenders.push(id);
              }
            }
          }
          return { overflow, clientWidth: doc.clientWidth, offenders };
        });

        expect(
          measurement.overflow,
          `${route} overflows by ${measurement.overflow}px at ${size.name}. Widest elements: ${
            measurement.offenders.join(', ') || 'not identified'
          }`,
        ).toBeLessThanOrEqual(1);
      });
    }
  }
});

/**
 * Geometry, measured rather than eyeballed.
 *
 * The previous audit flagged large empty regions and content compressed into a
 * narrow left strip from screenshots alone. Both are measurable, so they are
 * measured here. The thresholds are audit triggers, not a style rule: a
 * deliberate editorial stage is allowed to be empty, and a human reviews what
 * this reports.
 */
test.describe('composition', () => {
  test('the Build workspace exposes a usable assistant prompt within its available space', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Build a web app'));
    await page.goto('/build', { waitUntil: 'load' });
    await expect(page.locator('.dev-entry')).toHaveCount(0);
    // VISUAL_R3 §1.3: `/build` is the R3 shell, and on the Project Hub the
    // assistant is a drawer launched from the rail — the old always-visible
    // «KNOuX Assistant» region no longer exists at any width, and at this
    // frame width the rail shows one panel at a time
    // (`@container project-hub`). The real visitor path is therefore:
    // Assistant rail tab → launcher strip → drawer. Every selector below is a
    // live R3 element: the stage is the `.r3-shell` workspace frame (the R3
    // counterpart of the legacy `.dev-shell__stage`), and the composer
    // geometry is measured on the drawer body that actually hosts the prompt.
    // The R3 hub keeps the launcher strip visible when the rail has room;
    // narrower containers move the rail panels behind the `Rail panels`
    // tablist, so the Assistant tab is only selected when the launcher is hidden.
    const launcher = page.locator('[data-region="hub-assistant-launcher"] button');
    const assistantTab = page.getByRole('tab', { name: 'Assistant' });
    await expect(launcher.or(assistantTab).first()).toBeVisible();
    if (!(await launcher.isVisible())) await assistantTab.click();
    await expect(launcher).toBeVisible();
    await launcher.click();
    const assistant = page.getByRole('dialog', { name: 'KNOuX Assistant' });
    await expect(assistant).toBeVisible();
    const stage = await page.locator('.r3-shell').boundingBox();
    // The drawer's single body panel is the first descendant div in document
    // order (the dialog is portaled to <body> and hosts head, chips, composer).
    const composer = await assistant.locator('div').first().boundingBox();
    expect(stage, 'the R3 workspace frame is present').not.toBeNull();
    expect(composer, 'the assistant drawer has measurable geometry').not.toBeNull();
    if (!stage || !composer) throw new Error('Build workspace geometry could not be measured');
    const geometry = {
      stage: stage.width,
      composer: composer.width,
      inside: composer.x >= stage.x && composer.x + composer.width <= stage.x + stage.width,
    };
    expect(geometry.stage).toBeGreaterThan(1440 * .8);
    expect(geometry.composer).toBeGreaterThan(240);
    expect(geometry.inside).toBe(true);
    const prompt = page.getByLabel('Describe what you want to build', { exact: true });
    await expect(prompt).toBeEditable();
    await prompt.fill('Build a customer portal with authenticated project records');
    await expect(prompt).toHaveValue('Build a customer portal with authenticated project records');
    await prompt.focus();
    await expect(prompt).toBeFocused();
    await expect(prompt).toBeInViewport();
  });
  /**
   * One route per test, for the same reason as the geometry measurement.
   *
   * The composition claim is per page as well — this route fills the viewport,
   * and this route has no dead band — so it is measured per page, at the same
   * width, with the same thresholds.
   */
  for (const route of PRIMARY_ROUTES) {
    test(`desktop content uses a meaningful share of the viewport · ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });

      await gotoRoute(page, route);
      await settleLayout(page);

      const geometry = await page.evaluate(() => {
        const main = document.querySelector<HTMLElement>('main, [role="main"]');
        if (!main) return null;
        const doc = document.documentElement;

        /**
         * The width of the main region's *content*.
         *
         * `getBoundingClientRect` on an element with `display: contents` returns
         * a zero rect, because the element generates no box — its children are
         * laid out as if it were not there. The workspace landing route does
         * exactly that, so a straight `rect.width` reported `main is only 0% of
         * the viewport` on a page whose content is 100% of it. The measurement
         * asks the children instead whenever the parent has no box.
         */
        const rect = main.getBoundingClientRect();
        const generated = getComputedStyle(main).display !== 'contents';
        const children = Array.from(main.children).map((child) => child.getBoundingClientRect());
        const contentWidth = generated
          ? rect.width
          : children.reduce((widest, child) => Math.max(widest, child.width), 0);

        return {
          width: contentWidth,
          viewport: doc.clientWidth,
          viewportHeight: doc.clientHeight,
        };
      });

      if (!geometry) return;

      const share = geometry.width / geometry.viewport;
      // A main region narrower than a third of the viewport at desktop width
      // is the "content compressed into a left strip" failure. A shell that is
      // legitimately narrow would announce itself here.
      expect(
        share,
        `${route} main is only ${(share * 100).toFixed(0)}% of the ${geometry.viewport}px viewport`,
      ).toBeGreaterThan(0.33);

      const measureBlankBand = new Function(LARGEST_BLANK_BAND_SOURCE + '; return largestBlankBand();') as () => number;
      const largestBlank = await page.evaluate(measureBlankBand);

      // A blank band taller than half the viewport is a region that neither
      // balances an object, forms a stage, nor creates rhythm — it is a hole.
      // Half a viewport of deliberate negative space is ordinary composition.
      expect(
        largestBlank,
        `${route} has a ${Math.round(largestBlank)}px vertical band with nothing in it`,
      ).toBeLessThan(geometry.viewportHeight * 0.5);
    });
  }

  test('the workspace enters its operational shell without replaying the landing sequence', async ({ page }) => {
    // The entry gate, particle hero and product machine belong to /build. An
    // operational route that replays them is a route that ignored the brief.
    const operational = ['/build/apps', '/build/services', '/build/deployments', '/build/docs', '/build/terminal'];

    for (const route of operational) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const body = await page.locator('body').innerText();
      expect(body, `${route} must not replay the entry gate`).not.toContain('WHAT ARE YOU HERE TO BUILD');
      // Every Build destination is mounted inside the one R3 shell (the legacy
      // `.dev-shell` selector remains accepted for any route still using it).
      await expect(page.locator('.r3-shell, .dev-shell--operational, .dev-shell'), { message: route }).toHaveCount(1);
    }
  });

  test('the product preview renders a same-origin page inside its frame', async ({ page }) => {
    await page.goto('/build/apps');
    if ((page.viewportSize()?.width ?? 1280) < 1100) {
      await page.getByRole('group', { name: 'Application Hub zone' }).getByRole('button', { name: 'Registry' }).click();
    }
    // The shell's own surface switcher (`.dev-shell__views`) also has a PREVIEW
    // button, so an unscoped role query is a strict-mode violation. The button
    // that drives this page's preview lives inside `#main-content`; the shell
    // switcher sits outside it.
    await page.locator('#main-content').getByRole('button', { name: 'PREVIEW', exact: true }).click();
    const frame = page.frameLocator('.dev-app-preview iframe');
    await expect(frame.locator('h1')).toBeVisible();
    await expect(frame.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('a failed project fetch still settles the workspace read', async ({ page }) => {
    const requested: string[] = [];
    // A refused (anonymous) workspace intentionally issues no guarded reads, so
    // this test opts into the Playwright operator session to exercise the read
    // pass itself. API guards never consult the operator cookie.
    await operatorSession(page);
    await page.route('**/api/build/**', async (route) => {
      const path = new URL(route.request().url()).pathname;
      requested.push(path);
      if (path.endsWith('/project')) await route.abort();
      else await route.fulfill({ status: 503, body: '{}' });
    });
    await page.goto('/build/apps');

    /**
     * Synchronise on the reads, not on a label.
     *
     * The sidebar reads "ADAPTER STATE UNKNOWN" before the pass finishes and
     * after it settles, so asserting on it first is a race this suite loses
     * under load. The pass is only finished when all three reads have been
     * attempted and nothing is in flight, and both are observable.
     */
    await expect.poll(() => requested.length, { timeout: 15_000 }).toBeGreaterThanOrEqual(3);
    await page.waitForLoadState('networkidle');

    for (const endpoint of ['/project', '/environment', '/git']) {
      expect(requested, `a failed project read must not abandon ${endpoint}`).toContain(
        `/api/build${endpoint}`,
      );
    }
    // The R3 footer publishes the settled fact projection: the failed reads
    // leave the adapter pending (unknown), never a fabricated status.
    await expect(page.locator('.r3-footer__facts')).toContainText('ADAPTER STATE UNKNOWN');
  });
});

/**
 * Evidence capture.
 *
 * Every route at every class of width, written to the visual record. These are
 * for a human to read alongside the measurements above. No assertion is made
 * about them, because a pixel comparison would fail on every deliberate change
 * this branch contains and would teach the next person to regenerate baselines
 * instead of reading them.
 */
  test.describe('evidence', () => {
    /**
     * Opt-in capture. The merge gate asserts rendering, geometry and
     * accessibility; recording 33 routes x 11 widths of pixels costs ~11 of the
     * 15.5 minutes this file takes on a desktop runner and buys no assertion.
     * Set `E2E_CAPTURE=1` to record the matrix (nightly runs, manual review).
     */
    test.skip(process.env.E2E_CAPTURE !== '1', 'Evidence capture is opt-in: set E2E_CAPTURE=1 to record the visual matrix.');
    for (const size of RESPONSIVE_MATRIX) {
    test(`capture ${size.name}`, async ({ page }) => {
      /**
       * Sized for the work, not for one page.
       *
       * This test walks every route at one width: 33 navigations, each waiting
       * for the network to go quiet and then settling entrance motion, so it
       * needs minutes rather than seconds. `test.slow()` triples the 60s default
       * to 180s, which is still short of the real cost and produced a run that
       * died mid-matrix and left the record incomplete. The budget below is
       * declared from the number of routes in the matrix rather than guessed,
       * so adding a route widens it automatically.
       */
      const perRouteMs = 4_000;
      test.setTimeout(PRIMARY_ROUTES.length * perRouteMs + 60_000);

      await page.setViewportSize({ width: size.width, height: size.height });

      for (const route of PRIMARY_ROUTES) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        /**
         * `networkidle` was the previous wait and it is the wrong one: a page
         * that legitimately keeps a connection open — the workspace polling, a
         * WebGL scene streaming — never reaches idle, so the wait silently fell
         * through to its timeout on every route. `domcontentloaded` plus a
         * fixed settle is both faster and actually terminates.
         */
        await page.waitForLoadState('load').catch(() => undefined);
        // Let entrance motion settle so the capture shows the resting state.
        await page.waitForTimeout(350);
        await page.screenshot({
          path: join(EVIDENCE_DIR, size.class, `${size.name}--${slug(route)}.png`),
          fullPage: false,
        });
      }
    });
  }
});
