import { expect, test } from '@playwright/test';

/**
 * /products — المسبك (The Foundry), Worlds brief §6.5.
 *
 * One scene: a ladle pours into the ring mould and the seven published
 * systems ride the cast sockets as ingots with their real badges. Selecting
 * an ingot pours it again along the time handle (idea → alloy → release) and
 * stops at the stage its real status sits at; the detail plate carries only
 * evidence from the audited registry; the ledger waits behind one drawer.
 *
 * The suite runs with reduced motion (playwright.config.ts), so it also
 * proves the static world: no canvas mounts, the vector fallback is shown,
 * and every control still works.
 */

const SYSTEM_NAMES = [
  'KNOUX ONE',
  'KNOuX Forge',
  'KNOuX Repair',
  'KNOuX SmartOrganizer',
  'KNOuX REC',
  'KNOuX Player X',
  'KNOuX Clipboard AI',
];

test('the foundry casts seven audited systems around one mould', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

  await page.goto('/products');

  const world = page.locator('section[aria-labelledby="foundry-title"]');
  await expect(world).toBeVisible();
  await expect(world.getByRole('heading', { level: 1 })).toHaveText(/Seven ingots\.\s*One melt\./);

  // Seven ingots, each a real button with its accessible name and badge.
  const ingots = world.getByRole('toolbar', { name: 'The seven systems' }).getByRole('button');
  await expect(ingots).toHaveCount(7);
  for (const [index, name] of SYSTEM_NAMES.entries()) {
    await expect(ingots.nth(index)).toHaveAccessibleName(name);
  }
  await expect(ingots.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect(ingots.nth(6)).toHaveAttribute('aria-pressed', 'false');

  // All seven real badges load, one unique source per system.
  await expect.poll(
    () => world.locator('img').evaluateAll((images) => images.every((image) => {
      const img = image as HTMLImageElement;
      return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
    })),
    { timeout: 15_000, message: 'every badge in the foundry should finish loading' },
  ).toBe(true);
  const ingotSources = await ingots.locator('img').evaluateAll((images) => images.map((image) => image.getAttribute('src')));
  expect(ingotSources).toHaveLength(7);
  expect(new Set(ingotSources).size).toBe(7);

  // Reduced motion: the static world stands in for the canvas.
  const stage = world.locator('[data-world-stage="foundry"]');
  await expect(stage).toHaveAttribute('data-world-mode', 'static');
  await expect(stage.locator('[data-world-static="shown"]')).toHaveCount(1);
  await expect(world.locator('canvas')).toHaveCount(0);
  // The mould emblem carries the selected system's own badge.
  await expect(world.locator('img[src*="knoux-one"]').first()).toBeVisible();

  // Detail plate: real facts for the selected system.
  const detail = world.locator('[aria-live="polite"]');
  await expect(detail.getByRole('heading', { level: 2 })).toHaveText('KNOUX ONE');
  await expect(detail).toContainText('SW-01');
  await expect(detail).toContainText('Active');
  await expect(detail.locator('a[href="https://github.com/daynightae-cmyk/KNOUX-ONE"]')).toBeVisible();
  await expect(detail.locator('a[href="https://knoux-one.vercel.app"]')).toBeVisible();
  await expect(detail.locator('a[href="/products/knoux-one"]')).toContainText('Open dossier');
  expect(await detail.locator('ul[aria-label="Stack"] li').count()).toBeGreaterThan(0);

  // Selecting another ingot repours to its real status stage.
  await ingots.nth(6).click();
  await expect(ingots.nth(6)).toHaveAttribute('aria-pressed', 'true');
  await expect(ingots.nth(0)).toHaveAttribute('aria-pressed', 'false');
  await expect(detail.getByRole('heading', { level: 2 })).toHaveText('KNOuX Clipboard AI');
  await expect(detail).toContainText('SW-07');
  await expect(detail).toContainText('Release candidate');
  await expect(detail.locator('a[href="/products/knoux-clipboard-ai"]')).toContainText('Open dossier');

  // A release candidate has not cooled: the handle rests at the alloy stage.
  const handle = page.locator('#foundry-pour');
  await expect(handle).toHaveValue('64');
  await expect(handle).toHaveAttribute('aria-valuetext', 'Alloy');

  // Dragging the handle by hand replays the pour through every stage.
  await handle.fill('0');
  await expect(handle).toHaveValue('0');
  await expect(handle).toHaveAttribute('aria-valuetext', 'Idea');
  await handle.fill('100');
  await expect(handle).toHaveValue('100');
  await expect(handle).toHaveAttribute('aria-valuetext', 'Release');

  // A released system rests at release.
  await ingots.nth(2).click();
  await expect(detail.getByRole('heading', { level: 2 })).toHaveText('KNOuX Repair');
  await expect(detail).toContainText('v2.0.2');
  await expect(handle).toHaveValue('100');

  // The ledger waits behind one drawer.
  const drawerButton = page.getByRole('button', { name: /Pull the drawer|Close the drawer/ });
  await expect(drawerButton).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#foundry-ledger')).toHaveAttribute('inert', '');

  const drawerHeight = () => page.locator('#foundry-ledger').evaluate((node) => {
    const clip = node.parentElement?.parentElement;
    return clip ? clip.clientHeight : -1;
  });
  expect(await drawerHeight()).toBeLessThan(4);

  await drawerButton.click();
  await expect(drawerButton).toHaveAttribute('aria-expanded', 'true');
  await expect(drawerButton).toContainText('Close the drawer');
  await expect(page.locator('#foundry-ledger')).not.toHaveAttribute('inert');
  await expect.poll(drawerHeight, { message: 'the drawer opens' }).toBeGreaterThan(120);
  const ledger = page.locator('#foundry-ledger');
  await expect(ledger).toContainText('KNOUX-ONE');
  await expect(ledger).toContainText('Knoux-Quill');
  await expect(ledger).toContainText('Public catalog: 9 of 16');

  await page.keyboard.press('Escape');
  await expect(drawerButton).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(drawerHeight, { message: 'Escape closes the drawer' }).toBeLessThan(4);

  // The page hands the visitor to the next world.
  await expect(page.locator('a[href="/wordpress"]').filter({ hasText: 'The Living City' })).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(errors).toEqual([]);

  await world.screenshot({ path: testInfo.outputPath('software-foundry.png') });
});

test('every ingot opens its real dossier route', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await page.goto('/products');
  const world = page.locator('section[aria-labelledby="foundry-title"]');
  await expect(world).toBeVisible();

  const ingots = world.getByRole('toolbar', { name: 'The seven systems' }).getByRole('button');
  const detail = world.locator('[aria-live="polite"]');
  const hrefs: string[] = [];

  for (let index = 0; index < 7; index += 1) {
    await ingots.nth(index).click();
    await expect(ingots.nth(index)).toHaveAttribute('aria-pressed', 'true');
    const href = await detail.locator('a[href^="/products/"]').getAttribute('href');
    expect(href, `ingot ${index} should link to its dossier`).toMatch(/^\/products\/[a-z0-9-]+$/);
    hrefs.push(href as string);
  }

  expect(new Set(hrefs).size).toBe(7);
  for (const href of hrefs) {
    const response = await page.request.get(href);
    expect(response.status(), `${href} should resolve`).toBe(200);
  }

  await ingots.nth(0).click();
  await detail.locator('a[href="/products/knoux-one"]').click();
  await expect(page).toHaveURL(/\/products\/knoux-one$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/KNOuX\s+ONE/);
});

test('a shared ?system link opens the foundry on that system', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await page.goto('/products?system=knoux-clipboard-ai');
  const world = page.locator('section[aria-labelledby="foundry-title"]');
  const detail = world.locator('[aria-live="polite"]');
  await expect(detail.getByRole('heading', { level: 2 })).toHaveText('KNOuX Clipboard AI');
  await expect(detail).toContainText('Release candidate');
  await expect(world.getByRole('button', { name: 'KNOuX Clipboard AI' })).toHaveAttribute('aria-pressed', 'true');
  // The founding pour lands on the selected system's real status stage.
  await expect(page.locator('#foundry-pour')).toHaveValue('64');

  // An unknown slug falls back to the first system instead of an empty world.
  await page.goto('/products?system=not-a-system');
  await expect(detail.getByRole('heading', { level: 2 })).toHaveText('KNOUX ONE');
  await expect(world.getByRole('button', { name: 'KNOUX ONE' })).toHaveAttribute('aria-pressed', 'true');
});

test.describe('with motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the foundry mounts one canvas on screen and pauses it off screen', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the canvas lifecycle is proven once on desktop');
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

    await page.goto('/products');
    const stage = page.locator('[data-world-stage="foundry"]');
    await expect(stage).toHaveAttribute('data-world-mode', 'webgl', { timeout: 20_000 });
    await expect(stage.locator('canvas')).toHaveCount(1);
    await expect(stage).toHaveAttribute('data-world-active', 'true');
    await expect(stage.locator('[data-world-static]')).toHaveAttribute('data-world-static', 'hidden');

    // The pour runs, and real selection still drives the HTML truth and the handle.
    await stage.getByRole('button', { name: 'KNOuX Clipboard AI' }).click();
    const detail = page.locator('section[aria-labelledby="foundry-title"] [aria-live="polite"]');
    await expect(detail).toContainText('Release candidate');
    await expect(page.locator('#foundry-pour')).toHaveValue('64');

    // Leaving the viewport stops drawing; returning resumes it.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(stage).toHaveAttribute('data-world-active', 'false');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(stage).toHaveAttribute('data-world-active', 'true');

    expect(errors).toEqual([]);
  });
});
