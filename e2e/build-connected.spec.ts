import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const evidence = join(process.cwd(), 'references/build-connected/qa');
const routes = ['/build', '/build/apps', '/build/services', '/build/pipeline', '/build/deployments', '/build/docs', '/build/terminal', '/build/powershell', '/build/providers', '/build/settings'];

test.beforeEach(async ({ page }) => {
  mkdirSync(evidence, { recursive: true });
  await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Build a real project'));
});

test('all ten connected routes fit and produce fresh evidence at desktop, tablet and mobile', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'The existing cinematic suite covers each browser profile; capture widths once.');
  test.setTimeout(480_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const route of routes) {
      expect((await page.goto(route))?.status()).toBe(200);
      await expect(page.locator('#main-content h1')).toHaveCount(1);
      const mark = page.locator('.dev-living-mark canvas');
      // The Providers stage paints its own cosmic field, so the shell rests the
      // shared mark there.
      if (route === '/build/providers') await expect(mark).toHaveAttribute('data-loop', 'paused');
      else await expect(mark).toHaveAttribute('data-motion', 'stable');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      await page.screenshot({ path: join(evidence, `${route === '/build' ? 'workspace' : route.split('/').at(-1)}-${width}.png`) });
    }
  }
  expect(errors).toEqual([]);
});

test('launcher, command palette and integration controls expose exact blockers with keyboard access', async ({ page }, info) => {
  await page.goto('/build');
  // DevWorkspaceHome (the launcher listener) mounts through a client-only
  // dynamic chunk; wait for its landmark so the gesture can never be lost.
  await expect(page.locator('#build-workspace')).toBeVisible();
  // On narrow frames the sidebar is a drawer opened by the MENU toggle; on
  // desktop it is an always-visible rail.
  if (page.viewportSize()!.width <= 1024) {
    await page.getByRole('button', { name: /Open workspace navigation/ }).click();
    await expect(page.getByRole('dialog', { name: 'Workspace navigation' })).toBeVisible();
  }
  // The "New build" button is in the R3 sidebar (docked at the bottom).
  await page.getByRole('button', { name: 'New build', exact: true }).click();
  const launcher = page.getByRole('dialog', { name: 'Project launcher' });
  await expect(launcher).toBeVisible();
  await expect(launcher.getByRole('button', { name: 'INSPECT & OPEN' })).toBeDisabled();
  await launcher.getByRole('button', { name: 'IMPORT FROM GITHUB', exact: true }).click();
  await expect(launcher.getByRole('button', { name: 'LIST MY REPOSITORIES' })).toBeDisabled();
  await expect(launcher).toContainText('CLONE BLOCKED');
  await expect(launcher.getByRole('button', { name: 'IMPORT & INSPECT' })).toHaveCount(0);
  if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, 'launcher-github-1440.png') });
  await page.keyboard.press('Escape');
  await expect(launcher).toHaveCount(0);
  // R3Shell binds Ctrl+K internally to open the WorkspaceCommandPalette (not a custom event).
  await page.keyboard.press('Control+k');
  const palette = page.getByRole('dialog', { name: 'Command palette' });
  await expect(palette).toBeVisible();
  // Open Preview requires a readable runtime capability; anonymous workspace blocks it.
  await expect(palette.getByRole('button', { name: /^Open Preview/ })).toBeDisabled();
  await expect(palette.getByRole('button', { name: 'Run Tests', exact: true })).toBeDisabled();
  await palette.getByLabel('Search workspace commands').fill('Providers');
  await palette.getByRole('button', { name: 'Open Providers' }).click();
  await expect(page).toHaveURL(/\/build\/providers/);
  // On /build/providers (legacy shell), provider catalog interactions are unchanged.
  await page.getByRole('button', { name: 'Add Provider', exact: true }).first().click();
  await expect(page.locator('[data-provider-view="catalog"]')).toBeVisible();
  // Every facet is a projection of curated catalog data. An anonymous workspace
  // never offers a control that could write a workspace, and a facet no
  // provider implements is reported as an empty catalog, never invented.
  for (const category of ['ALL', 'INTELLIGENCE', 'CODING_AGENT', 'LOCAL_RUNTIME', 'CUSTOM']) {
    await page.getByLabel('Category').selectOption(category);
    await expect(page.getByRole('button', { name: 'Add workspace +' })).toHaveCount(0);
    if (category === 'CODING_AGENT') await expect(page.getByRole('navigation', { name: 'Provider catalog' })).toContainText('No catalog entry matches these filters.');
    else await expect(page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button').first()).toBeVisible();
    if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, `integration-${category.toLowerCase().replaceAll('_', '-')}.png`) });
  }
  await page.getByLabel('Category').selectOption('ALL');
  await page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button', { name: /^Open OpenAI/ }).click();
  await page.getByRole('navigation', { name: 'OpenAI profile sections' }).getByRole('button', { name: 'Credentials', exact: true }).click();
  // A key is one explicit action now, so the same control stays disabled until
  // there is something to connect, then submits the key itself.
  await expect(page.getByRole('button', { name: 'SAVE KEY & CONNECT', exact: true })).toBeDisabled();
  await page.getByLabel('Secret key').fill('TEST_ONLY_SENTINEL_NOT_SUBMITTED');
  await expect(page.getByRole('button', { name: 'SAVE KEY & CONNECT', exact: true })).toBeEnabled();
  await expect(page.getByLabel('Secret key')).toBeEnabled();
  // Anonymous storage is not writable, so the profile states that exact blocker
  // and refuses the connection instead of claiming one.
  await expect(page.locator('[data-secret-writable="false"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect', exact: true })).toBeDisabled();
  // The Providers page uses the legacy shell; audit the cinematic surface.
  const audit = await new AxeBuilder({ page }).include('.dev-cinematic').analyze();
  expect(audit.violations).toEqual([]);
});

test('persistent mark survives route changes and settings apply and persist only display preferences', async ({ page }, info) => {
  await page.goto('/build');
  await expect(page.locator('#build-workspace')).toBeVisible();
  const canvas = await page.locator('.dev-living-mark canvas').elementHandle();
  await expect(page.locator('.dev-living-mark canvas')).toHaveAttribute('data-motion', 'stable');
  // On narrow frames the sidebar is a drawer; on desktop the rail is always visible.
  if (page.viewportSize()!.width <= 1024) {
    await page.getByRole('button', { name: /Open workspace navigation/ }).click();
    await expect(page.getByRole('dialog', { name: 'Workspace navigation' })).toBeVisible();
  }
  // Settings is under "More destinations" (slice(9)) on the R3 rail.
  await page.getByText(/More destinations/).click();
  // On /build (R3 shell), Settings is under "More destinations" on the rail.
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page).toHaveURL(/\/build\/settings/);
  // The mark canvas persists across navigation (it's mounted at the shell level).
  expect(await canvas!.evaluate((element) => element.isConnected)).toBe(true);
  // Settings page uses the legacy shell; preferences UI is unchanged.
  await page.getByLabel('Compact lists & rail').check();
  await expect(page.locator('html')).toHaveClass(/dev-shell--compact/);
  await page.getByLabel('Default viewport').selectOption('phone');
  await page.getByLabel('Particle density').selectOption('low');
  await page.reload();
  await expect(page.getByLabel('Compact lists & rail')).toBeChecked();
  await expect(page.getByLabel('Default viewport')).toHaveValue('phone');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('knoux-dev-preferences')!));
  expect(Object.keys(saved).sort()).toEqual(['compact', 'defaultAgentId', 'density', 'editorWrap', 'evidence', 'executionMode', 'motion', 'showEvidence', 'viewport'].sort());
  if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, 'settings-applied-1440.png') });
  // Activity button in the R3 footer opens the WorkspaceActivity dialog.
  await page.getByRole('button', { name: /^ACTIVITY/ }).click();
  await expect(page.getByRole('dialog', { name: 'Session activity' })).toContainText('Real events in this browser session');
  await page.keyboard.press('Escape');
});

test('real local Preview studio observes DOM, console, resource failures, responsive frames and evidence exports', async ({ page, request }, info) => {
  test.setTimeout(180_000);
  const port = Number(process.env.KNOUX_E2E_PORT ?? 3311) + 2;
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], { cwd: process.cwd(), env: { ...process.env, KNOUX_BUILD_ENVIRONMENT: 'local' }, stdio: 'ignore', windowsHide: true });
  try {
    await expect.poll(async () => { try { return (await request.get(`${origin}/build`)).status(); } catch { return 0; } }, { timeout: 30_000 }).toBe(200);
    // The first project snapshot walks and measures the checkout's real files;
    // on a cold filesystem cache this can exceed the default expect timeout.
    // Warm the server-side snapshot through the same real API the page reads.
    await expect.poll(async () => { try { return (await request.get(`${origin}/api/build/project`, { timeout: 120_000 })).status(); } catch { return 0; } }, { timeout: 120_000, intervals: [1_000] }).toBe(200);
    await page.addInitScript(() => { localStorage.setItem('knoux.sentinel.language', 'en'); window.dispatchEvent(new Event('knoux:sentinel-preferences')); });
    await page.goto(`${origin}/build`);
    // On /build (R3 shell), environment facts are in the footer (.r3-footer__facts).
    await expect(page.locator('.r3-footer__facts')).toContainText('LOCAL');
    // Switch to PREVIEW surface via the R3 header navigation (Build surfaces).
    // R3Shell's header tabs dispatch the Redux surface action; DevWorkspaceHome
    // reads the surface from the store and mounts BuildStudio (which contains
    // the live preview iframe). The page may initially server-render in Arabic
    // (default locale); the init script switches to English after hydration,
    // so match either language.
    await page.getByRole('navigation', { name: /Build surfaces|سطوح البناء/ }).getByRole('button', { name: /PREVIEW|معاينة/ }).click();
    const iframe = page.locator('iframe[title^="Live preview"]');
    await expect(iframe).toHaveCount(1);
    await expect(iframe).toBeVisible();
    const contentFrame = await iframe.elementHandle().then((element) => element!.contentFrame());
    await expect(contentFrame!.locator('body')).toBeVisible();
    // Studio tools (INSPECT, Console, Accessibility, Evidence) live in PreviewSurface
    // in the parent document, not inside the iframe. The iframe contains only the
    // previewed webpage.
    await expect(page.getByRole('button', { name: 'INSPECT', exact: true })).toBeEnabled({ timeout: 60_000 });
    // Open the Console tab in PreviewSurface's studio tools (uppercase "CONSOLE").
    await page.getByRole('button', { name: 'CONSOLE', exact: true }).click();
    await expect(page.locator('.bo-label:has-text("Preview console & resource health")')).toBeVisible();
    await page.getByRole('button', { name: 'INSPECT', exact: true }).click();
    // The INSPECT toggle is in the PreviewSurface pane actions (visible in R3 Studio).
    await expect(page.getByRole('button', { name: 'INSPECT', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await contentFrame!.evaluate(() => { console.error('Preview observation token=PRIVATE_CANARY'); const image = new Image(); image.src = '/not-a-real-preview-image.png?token=PRIVATE_CANARY'; document.body.append(image); });
    // Console output is captured in PreviewSurface's Console section.
    await expect(page.locator('.dev-console-line').filter({ hasText: '[REDACTED]' })).toHaveCount(1);
    await expect(page.locator('.dev-console-line').filter({ hasText: 'RESOURCE' })).toContainText('/not-a-real-preview-image.png');
    expect((await page.locator('.dev-console-line').allTextContents()).join(' ')).not.toContain('PRIVATE_CANARY');
    if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, 'preview-console-resource.png') });
    // Accessibility tab
    await page.getByRole('button', { name: 'ACCESSIBILITY', exact: true }).click();
    await expect(page.getByRole('button', { name: 'READ SEMANTIC DOM', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'READ SEMANTIC DOM', exact: true }).click();
    // Wait for semantic rows to populate from the same-origin iframe document.
    await expect.poll(async () => page.locator('.dev-semantic-row').count(), { timeout: 10_000 }).toBeGreaterThan(0);
    const rows = await page.locator('.dev-semantic-row').allTextContents();
    expect(rows.join(' ')).toMatch(/h1|h2|main|nav|button|a/);
    // Evidence capture
    await page.getByRole('button', { name: 'EVIDENCE', exact: true }).click();
    await expect(page.getByRole('button', { name: 'CAPTURE SCREENSHOT TO PROJECT' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'EXPORT EVIDENCE METADATA', exact: true })).toBeEnabled();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'EXPORT EVIDENCE METADATA', exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^knoux-preview-\d+\.json$/);
    const downloadPath = join(evidence, `preview-evidence-${info.project.name}.json`);
    await download.saveAs(downloadPath);
    const exported = JSON.parse(readFileSync(downloadPath, 'utf-8'));
    expect(exported.route).toBe('/');
    expect(exported.viewport.width).toBeGreaterThan(0);
    expect(exported.viewport.height).toBeGreaterThan(0);
    expect(exported.at).toBeDefined();
    // The local adapter reports Git's actual branch identity. Actions checks
    // out pull requests detached, for which rev-parse correctly returns HEAD;
    // a developer checkout reports its checked-out branch name instead.
    const actualCheckoutBranch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
    expect(exported.branch).toBe(actualCheckoutBranch);
    expect(exported.sha).toBeDefined();
    expect(typeof exported.document).toBe('string');
    expect(JSON.stringify(exported).length).toBeGreaterThan(100);
    const metrics = await page.locator('.dev-living-mark canvas').evaluate((element) => ({ particles: Number((element as HTMLElement).dataset.particles), sampleMs: Number((element as HTMLElement).dataset.sampleMs), motion: (element as HTMLElement).dataset.motion }));
    expect(metrics.particles).toBeGreaterThan(1000);
    expect(metrics.particles).toBeLessThanOrEqual(3600);
    writeFileSync(join(evidence, `particle-metrics-${info.project.name}.json`), JSON.stringify(metrics, null, 2));
  } finally { server.kill(); }
});

test('animated canonical mark has bounded particles, reuses its pool and pauses outside the render surface', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Measure the animation once; reduced motion is tested across all profiles.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/build');
  const canvas = page.locator('.dev-living-mark canvas');
  await expect(canvas).toHaveAttribute('data-motion', 'animated');
  const before = await canvas.evaluate((element) => ({ sampleMs: (element as HTMLElement).dataset.sampleMs, paints: Number((element as HTMLElement).dataset.paints) }));
  await page.evaluate(() => new Promise<void>((resolve) => { let frames = 0; const next = () => ++frames >= 60 ? resolve() : requestAnimationFrame(next); requestAnimationFrame(next); }));
  const measured = await canvas.evaluate((element) => ({ particles: Number((element as HTMLElement).dataset.particles), paints: Number((element as HTMLElement).dataset.paints), meanPaintMs: Number((element as HTMLElement).dataset.meanPaintMs), sampleMs: Number((element as HTMLElement).dataset.sampleMs) }));
  expect(measured.particles).toBeLessThanOrEqual(3600);
  expect(measured.paints - before.paints).toBeGreaterThan(10);
  expect(Number(before.sampleMs)).toBe(measured.sampleMs);
  const handle = await canvas.elementHandle();
  // On /build (R3 shell), destination links are `.r3-nav-link`.
  await page.locator('.r3-nav-link[href="/build/apps"]').click();
  expect(await handle!.evaluate((element) => element.isConnected)).toBe(true);
  await expect(canvas).toHaveAttribute('data-sample-ms', before.sampleMs!);
  // The mark's own inline style belongs to the product: the placement effect
  // rewrites it whenever the surface moves, so hiding the mark through it
  // races that effect and the mark can come back mid-measurement. The stage
  // is the surface the mark lives in, and nothing else writes to it, so
  // hiding the stage says exactly what the test means -- the surface is not
  // rendered -- and it cannot be undone underneath the measurement.
  await page.locator('.dev-living-mark').evaluate((element) => { ((element as HTMLElement).parentElement as HTMLElement).style.display = 'none'; });
  // The loop reports its own state: the IntersectionObserver callback marks the
  // surface paused before the next draw can run. Wait for that real signal
  // instead of inferring a pause from paint-counter samples, which can settle
  // early on a loaded host before the observer callback is delivered.
  await expect(canvas).toHaveAttribute('data-loop', 'paused', { timeout: 10000 });
  // The loop stops on the IntersectionObserver callback, which is delivered
  // asynchronously and can lag behind layout on a loaded host. Wait until the
  // paint counter has genuinely settled before treating it as the paused
  // baseline, rather than sampling a fixed two frames after hiding the box.
  // Some loaded CI hosts stop issuing compositor frames once the surface is
  // hidden, so sample on a wall-clock interval alongside rAF: three equal
  // samples (frames or 100ms ticks) still prove the loop paused.
  const settled = await canvas.evaluate((element) => new Promise<string>((resolve) => {
    let previous = -1, stableSamples = 0, done = false, timer = 0;
    const finish = (paints: number) => {
      if (done) return;
      done = true; clearInterval(timer); resolve(String(paints));
    };
    const sample = () => {
      if (done) return;
      const paints = Number((element as HTMLElement).dataset.paints);
      stableSamples = paints === previous ? stableSamples + 1 : 0;
      previous = paints;
      if (stableSamples >= 3) finish(paints);
    };
    const frame = () => { sample(); if (!done) requestAnimationFrame(frame); };
    timer = window.setInterval(sample, 100);
    requestAnimationFrame(frame);
  }));
  await page.evaluate(() => new Promise<void>((resolve) => { let frames = 0; const next = () => ++frames >= 20 ? resolve() : requestAnimationFrame(next); requestAnimationFrame(next); }));
  expect(await canvas.getAttribute('data-paints')).toBe(settled);
  await page.locator('.dev-living-mark').evaluate((element) => { ((element as HTMLElement).parentElement as HTMLElement).style.display = ''; });
  await expect.poll(async () => Number(await canvas.getAttribute('data-paints'))).toBeGreaterThan(Number(settled));
  writeFileSync(join(evidence, 'particle-animation-measurement.json'), JSON.stringify({ measuredAt: new Date().toISOString(), source: 'Real browser animation; 60 browser frames, hidden box pause, persistent canvas across route navigation', ...measured }, null, 2));
});