import { test, expect } from '@playwright/test';

/**
 * The public sky is the unified CosmicSky (`UnifiedKOSmos` mounts it on every
 * public route; the legacy root StoreStarfield stays in the document for the
 * Build and WordPress shells, and `body:has(.kx-unified-sky) > .store-starfield`
 * hides it where the unified sky is the one sky). This spec pins the shipped
 * sky's motion contract: it animates under no-preference, paints one frozen
 * frame under reduced motion, stops painting while the tab is hidden, resumes
 * when visible again, and never covers an input's interaction layer.
 */
test('the public sky animates, rests for reduced motion, and pauses in a hidden tab', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/contact');
  const sky = page.locator('.kx-unified-sky');
  await expect(sky).toHaveAttribute('data-motion', 'animated');

  // One visible sky on public routes: the unified canvas replaces the legacy
  // root starfield rather than stacking a second full-viewport sky on it.
  expect(
    await page.locator('.store-starfield').evaluate((element) => getComputedStyle(element).display),
  ).toBe('none');

  const sample = () => sky.evaluate((canvas: HTMLCanvasElement) => {
    const bytes = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    let lit = 0;
    for (let i = 3; i < bytes.length; i += 4) {
      hash = Math.imul(hash ^ bytes[i], 16777619);
      if (bytes[i] > 0) lit++;
    }
    return { hash: hash >>> 0, lit, paints: Number(canvas.dataset.paints ?? 0) };
  });

  const first = await sample();
  expect(first.lit).toBeGreaterThan(100);
  await expect.poll(async () => (await sample()).hash).not.toBe(first.hash);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(sky).toHaveAttribute('data-motion', 'stable');
  const quiet = await sample();
  await page.waitForTimeout(350);
  const still = await sample();
  expect(still.hash).toBe(quiet.hash);
  expect(still.paints).toBe(quiet.paints);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(sky).toHaveAttribute('data-motion', 'animated');
  await expect.poll(async () => (await sample()).paints).toBeGreaterThan(still.paints);

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  // Let a frame already handed to the compositor finish before sampling.
  await page.waitForTimeout(250);
  const paused = await sample();
  await page.waitForTimeout(400);
  expect((await sample()).paints).toBe(paused.paints);

  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(async () => (await sample()).paints).toBeGreaterThan(paused.paints);

  // Decorative light cannot cover an input's interaction layer.
  expect(await sky.evaluate((element) => getComputedStyle(element).pointerEvents)).toBe('none');
  const input = page.locator('input[name="name"]');
  await input.fill('Sky readability check');
  await expect(input).toHaveValue('Sky readability check');
});

test('the same unified sky canvas survives native navigation and stays viewport bounded', async ({ page }) => {
  await page.goto('/');
  const sky = page.locator('.kx-unified-sky');
  await expect(sky).toHaveAttribute('data-motion', 'stable');
  await sky.evaluate((element) => element.setAttribute('data-navigation-proof', 'same-sky'));
  await page.locator('footer a[href="/contact"]').first().click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(sky).toHaveAttribute('data-navigation-proof', 'same-sky');
  const geometry = await sky.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { width: rect.width, height: rect.height, viewportWidth: innerWidth, viewportHeight: innerHeight };
  });
  expect(geometry.width).toBe(geometry.viewportWidth);
  expect(geometry.height).toBe(geometry.viewportHeight);
});
