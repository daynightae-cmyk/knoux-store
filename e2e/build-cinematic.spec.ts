import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const evidence = join(process.cwd(), 'references/build-cinematic/qa');
const routes = ['/build', '/build/apps', '/build/services', '/build/pipeline', '/build/deployments', '/build/docs', '/build/terminal', '/build/powershell', '/build/providers', '/build/settings'];
const widths = [1440, 1280, 1024, 768, 390];
/** The destination label the shared R3 header prints for each real route. */
const headerTitles: Record<string, string> = {
  '/build': 'Project Hub',
  '/build/apps': 'Apps',
  '/build/services': 'Services',
  '/build/pipeline': 'Pipeline',
  '/build/deployments': 'Deployments',
  '/build/docs': 'Docs & Knowledge',
  '/build/terminal': 'Terminal',
  '/build/powershell': 'PowerShell',
  '/build/providers': 'Providers',
  '/build/settings': 'Settings',
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Build a web app with React'));
  mkdirSync(evidence, { recursive: true });
});

for (const width of widths) {
  test(`Build routes retain navigation and fit ${width}px`, async ({ page }, info) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error' && !/status of (401|403)/.test(message.text())) errors.push(message.text()); });
    for (const route of routes) {
      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('#main-content h1')).toHaveCount(1);
      // VISUAL_R3/R4: the shared R3 shell owns every Build destination. The
      // header carries the instrument bar (identity + real fact pills), the
      // destination's own name, and — on /build only — the single "Build
      // surfaces" view switcher. The legacy `.dev-crumb`, `.dev-shell__trail`
      // and `.dev-nav-link` elements no longer exist on any Build route.
      await expect(page.locator('.r3-header')).toBeVisible();
      await expect(page.locator('.r3-header__title')).toHaveText(headerTitles[route]);
      if (route === '/build') {
        await expect(page.getByRole('navigation', { name: 'Build surfaces' })).toBeVisible();
      } else {
        // Every other destination is its own page and must not inherit a
        // second tab row; it names itself in the header and the rail.
        await expect(page.getByRole('navigation', { name: 'Build surfaces' })).toHaveCount(0);
      }
      // One rail for every destination: the active route is marked in the
      // sidebar (the active group auto-expands, so the link is in the DOM at
      // every width).
      await expect(page.locator(`a.r3-nav-link[href="${route}"]`)).toHaveAttribute('aria-current', 'page');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      expect(await page.locator('#main-content').evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
      if (info.project.name === 'desktop' && (route === '/build' || width === 1440 && ['/build/terminal', '/build/powershell', '/build/apps'].includes(route))) {
        if (route === '/build') await expect(page.locator('.dev-living-mark canvas')).toBeAttached();
        const name = route === '/build' ? `build-${width === 1440 ? 'desktop' : width === 768 ? 'tablet' : width === 390 ? 'mobile' : 'desktop'}-${width}.png` : `${route.slice(7)}-1440.png`;
        await page.screenshot({ path: join(evidence, name) });
      }
    }
    expect(errors).toEqual([]);
  });
}

test('R3 assistant drawer accepts real intent starters and the product registry remains interactive', async ({ page }) => {
  await page.goto('/build');
  // R3 keeps the rail panels behind the `Rail panels` tablist only when the
  // launcher strip is hidden (containers <= 1200px). At desktop width the
  // launcher is already in the rail, so the Assistant tab does not exist.
  const launcher = page.getByRole('button', { name: /KNOuX Assistant/ });
  const assistantTab = page.getByRole('tab', { name: 'Assistant', exact: true });
  // The workspace loads into the shell asynchronously; wait for one of the
  // two real entry points instead of racing the first hydration frame.
  await expect(launcher.or(assistantTab).first()).toBeVisible();
  if (!(await launcher.isVisible())) {
    await assistantTab.click();
  }
  await launcher.click();
  const assistant = page.getByRole('dialog', { name: 'KNOuX Assistant' });
  await expect(assistant).toBeVisible();
  const draft = assistant.getByLabel('Describe what you want to build', { exact: true });
  await assistant.getByRole('button', { name: 'DESKTOP APP', exact: true }).click();
  await expect(draft).toHaveValue('Build a desktop app for Windows');
  await expect(draft).toBeFocused();
  await assistant.getByRole('button', { name: 'Close assistant', exact: true }).click();
  await expect(assistant).toHaveCount(0);

  // Registry is a distinct, real R3 surface backed by the canonical product data.
  await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'REGISTRY' }).click();
  const products = page.getByRole('group', { name: 'KNOuX products' }).getByRole('button');
  await expect(products.first()).toBeVisible();
  await products.first().click();
  await expect(products.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.dev-machine__detail h3')).not.toBeEmpty();
});

test('Refused access stays honest in the cinematic preview', async ({ page }) => {
  await page.goto('/build');
  await expect(page.locator('.dev-access-note')).toContainText('require an account');
  // VISUAL_R3: the refusal is surfaced in the shell footer, not the old sidebar
  // facts band (`.dev-sidebar__facts` no longer exists on /build).
  await expect(page.locator('.r3-footer')).toContainText('Access refused');
  await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'PREVIEW' }).click();
  // The R3 studio states honestly that no runtime is bound and creates no iframe.
  await expect(page.getByText('No runtime connected')).toBeVisible();
  await expect(page.locator('iframe[title^="Live preview"]')).toHaveCount(0);
});

test('Drawer traps focus, closes on Escape and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/build');
  const toggle = page.getByRole('button', { name: 'Open workspace navigation' });
  await toggle.click();
  // VISUAL_R3: the mobile drawer is the R3 sidebar, promoted to a dialog while
  // open (role/aria-modal are set only when navOpen, so the desktop rail is
  // unaffected). It traps focus, closes on Escape and returns focus to the toggle.
  await expect(page.getByRole('dialog', { name: 'Workspace navigation' })).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('#r3-sidebar'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.locator('.r3-nav-link[href="/build/apps"]').click();
  await expect(page).toHaveURL(/\/build\/apps/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('Entry gate compiles intent, contains keyboard focus and launches projects', async ({ page }) => {
  await page.goto('/build?gate=1');
  const gate = page.getByRole('dialog', { name: 'What are you here to build?' });
  await expect(gate).toBeVisible();
  await page.getByLabel('Your intent', { exact: true }).fill('Build a web app');
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('.dev-entry'))).toBe(true);
  await page.getByRole('button', { name: 'Enter workspace' }).click();
  await expect(gate).toHaveCount(0);
  // The one-shot replay parameter is consumed and the real R3 workspace opens.
  await expect(page).toHaveURL(/\/build#workspace$/);
  // `#workspace` selects the Studio surface, so the shared R3 header names it.
  // The compiled intent itself is the live draft in the composer below.
  await expect(page.locator('.r3-header__title')).toHaveText('Knoux Build Studio');
  await expect(page.getByLabel('Describe what you want to build', { exact: true })).toHaveValue('Build a web app');
  // On /build (R3 shell), the surface switcher is the header navigation
  // "Build surfaces" — the legacy "Workspace view" button group no longer exists.
  await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'BUILD' }).click();
  await expect(page.locator('.r3-header__title')).toHaveText('Project Hub');
  if (page.viewportSize()!.width <= 1024) await page.getByRole('button', { name: 'Open workspace navigation' }).click();
  // The "New build" button lives in the R3 sidebar (desktop) or mobile drawer.
  await page.getByRole('button', { name: 'New build', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Project launcher' })).toBeVisible();
});

test('Build shell and composer pass automated accessibility at desktop and mobile', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/build');
    await expect(page.locator('.dev-access-note')).toBeVisible();
    // VISUAL_R3: /build is the fixed R3 shell (`.r3-shell`); the legacy
    // `.dev-cinematic` wrapper no longer exists on this route (probe-confirmed).
    const result = await new AxeBuilder({ page }).include('.r3-shell').analyze();
    expect(result.violations).toEqual([]);
  }
});

test('Reduced motion paints a stable, nonempty KNOuX particle subject', async ({ page }) => {
  await page.goto('/build');
  const particles = page.locator('.dev-living-mark canvas');
  const signature = () => particles.evaluate((element) => {
    const canvas = element as HTMLCanvasElement;
    const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let opaque = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) opaque++;
    return opaque;
  });
  await expect.poll(signature).toBeGreaterThan(1000);
  const initial = await signature();
  // Waiting two browser frames checks a stopped renderer without a timing sleep.
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(await signature()).toBe(initial);
});

test('Real local preview loads, resizes, refreshes and inspects DOM facts', async ({ page, request }, info) => {
  test.setTimeout(180_000);
  const port = Number(process.env.KNOUX_E2E_PORT ?? 3311) + 1;
  const origin = `http://127.0.0.1:${port}`;
  // The existing local access policy authorizes this developer-owned checkout.
  // No API interception or fabricated provider/project state is used.
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], { cwd: process.cwd(), env: { ...process.env, KNOUX_BUILD_ENVIRONMENT: 'local' }, stdio: 'ignore' });
  try {
    await expect.poll(async () => { try { return (await request.get(`${origin}/build`)).status(); } catch { return 0; } }, { timeout: 30_000 }).toBe(200);
    // This test owns a second production server on `origin = baseURL + 2`.
    // The suite's returning-visitor storage (English preference + seen intro)
    // is scoped to the baseURL origin, so seed both for the owned origin too:
    // an unseeded origin replays the first-visit film, which covers the page.
    await page.addInitScript(() => {
      localStorage.setItem('knoux.sentinel.language', 'en');
      localStorage.setItem('knoux_seen', '1');
    });
    await page.goto(`${origin}/build`);
    // On /build (R3 shell), environment facts are in the footer, not the legacy sidebar.
    await expect(page.locator('.r3-footer__facts')).toContainText('LOCAL');
    // The workspace is already active on /build; no "Enter engineering workspace" link.
    // Switch to PREVIEW surface via the R3 header navigation.
    await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'PREVIEW' }).click();
    const iframe = page.locator('iframe[title^="Live preview"]');
    await expect(iframe).toHaveCount(1);
    // In the R3 Studio, viewport selection is a <select> in the preview header.
    // The fixed Studio frame fits the iframe to its pane (a proportionally
    // smaller layout box), so the device's declared width is asserted from the
    // iframe's own data-device-width/-height contract rather than the fitted
    // pixel width of the box.
    await page.locator('[data-region="project-preview"] select[aria-label="Preview device"]').selectOption('phone');
    await expect(iframe).toHaveAttribute('data-device-width', '390');
    await page.locator('[data-region="project-preview"] select[aria-label="Preview device"]').selectOption('tablet');
    await expect(iframe).toHaveAttribute('data-device-width', '768');
    await page.locator('[data-region="project-preview"] select[aria-label="Preview device"]').selectOption('desktop');
    await expect(iframe).toHaveAttribute('data-device-width', '1600');
    // Route selection is also a <select> in the R3 preview header (shown at every
    // width: the phone header stacks it on its own row).
    await page.locator('[data-region="project-preview"] select[aria-label="Preview route"]').selectOption('/products');
    await expect(iframe).toHaveAttribute('src', `${origin}/products`);
    await expect(page.frameLocator('iframe[title^="Live preview"]').locator('h1')).toBeVisible();
    const refresh = page.waitForResponse((response) => response.url() === `${origin}/products` && response.request().resourceType() === 'document');
    // The R3 preview header has a "Refresh" button; the pane also carries a
    // "REFRESH" action chip, so match the header button by its exact casing.
    await page.locator('[data-region="project-preview"]').getByRole('button', { name: 'Refresh', exact: true }).click();
    expect((await refresh).status()).toBe(200);
    // INSPECT is a toggle button in the R3 Studio's PreviewSurface (pane action).
    await page.getByRole('button', { name: 'INSPECT', exact: true }).click();
    // The fitted preview iframe is wider than a phone pane (1440px document
    // scaled to fit), so Playwright's default scroll-into-view centers a point
    // outside the visible stage where the shell header intercepts the click.
    // Dispatch the real click on the h1 inside the same-origin document: the
    // viewer's capture-phase click listener is what arms the DOM inspector.
    const inspected = await page.evaluate(() => {
      const frame = document.querySelector('iframe[title^="Live preview"]') as HTMLIFrameElement | null;
      const h1 = frame?.contentDocument?.querySelector('h1');
      if (!h1) return null;
      h1.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: frame?.contentWindow }));
      return h1.tagName.toLowerCase();
    });
    expect(inspected).toBe('h1');
    // The inspection panel renders under .bo-preview in the preview surface.
    await expect(page.locator('.bo-preview')).toContainText('h1');
    await expect(page.locator('.bo-preview')).toContainText('font-size');
    if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, 'preview-1440.png') });
  } finally { server.kill(); }
});