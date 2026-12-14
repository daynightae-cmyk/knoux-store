import { expect, test } from '@playwright/test';

test('Build opens the workspace directly and the One Platform route remains available', async ({ page }) => {
  await page.goto('/build');
  const workspace = page.getByRole('region', { name: 'Build workspace' });
  await expect(workspace).toBeVisible();
  await expect(workspace.getByRole('group', { name: 'Workspace view' })).toBeVisible();
  if ((page.viewportSize()?.width ?? 1280) <= 1024) {
    await page.getByRole('button', { name: 'Open workspace navigation' }).click();
  }
  const destinations = page.getByRole('navigation', { name: 'Workspace destinations' });
  await expect(destinations.getByRole('link', { name: 'Engineering' })).toHaveAttribute('href', '/build/engineering');
  await expect(destinations.getByRole('link', { name: 'Providers' })).toHaveAttribute('href', '/build/providers');

  await page.goto('/build/platform');
  await expect(page.getByRole('heading', { name: 'One Platform' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/build$/);
  await expect(workspace).toBeVisible();
});

test('Build destination cards navigate with the keyboard instead of opening the workspace', async ({ page }) => {
  await page.goto('/build');
  if ((page.viewportSize()?.width ?? 1280) <= 1024) {
    await page.getByRole('button', { name: 'Open workspace navigation' }).click();
  }
  const destinations = page.getByRole('navigation', { name: 'Workspace destinations' });
  const providers = destinations.getByRole('link', { name: 'Providers' });
  await expect(providers).toBeVisible();
  await providers.focus();
  await providers.press('Enter');
  await expect(page).toHaveURL(/\/build\/providers$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('The Build destination opens the workspace without requesting a nonexistent /build/build route', async ({ page }) => {
  const notFound: number[] = [];
  page.on('response', (response) => {
    if (response.url().includes('/build/build')) notFound.push(response.status());
  });
  await page.goto('/build');
  const workspace = page.getByRole('region', { name: 'Build workspace' });
  await expect(workspace).toBeVisible();
  expect(notFound).toEqual([]);
});

test('Explicit Build introduction remains visible under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/build?intro=1');
  const hub = page.locator('[data-scene="build-hero"]');
  await expect(hub).toBeVisible();
  await expect(hub.locator('a[href="/build/providers"]')).toHaveCSS('animation-name', 'none');
  await expect(hub.locator('a[href="#workspace"]')).toHaveCSS('animation-name', 'none');
  await expect.poll(() => hub.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
});
