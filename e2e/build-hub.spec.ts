import { expect, test } from '@playwright/test';

test('Build hub links to the real platform and preserves workspace entry in browser history', async ({ page }) => {
  await page.goto('/build?intro=1');
  const hub = page.getByRole('region', { name: 'Welcome to KNOUX STORE' });
  const platform = hub.getByRole('navigation', { name: 'Build platform' });
  await expect(platform.getByRole('link', { name: 'Verification pipeline' })).toHaveAttribute('href', '/build/pipeline');
  const destinations = hub.getByRole('navigation', { name: 'Build destinations' });
  await expect(destinations.getByRole('link', { name: 'Providers' })).toHaveAttribute('href', '/build/providers');
  await expect(destinations.getByRole('link', { name: 'Models' })).toHaveAttribute('href', '/build/ai/models');
  await expect(destinations.getByRole('link', { name: 'Deployments' })).toHaveAttribute('href', '/build/deployments');

  await platform.getByRole('link', { name: 'One Platform' }).click();
  await expect(page).toHaveURL(/\/build\/platform$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goBack();
  await destinations.getByRole('link', { name: 'Build' }).click();
  await expect(page).toHaveURL(/\/build(\?intro=1)?#workspace$/);
  const workspace = page.getByRole('region', { name: 'Build workspace' });
  await expect(workspace).toBeFocused();
  // SELECTOR_ONLY: R3 calls the real preview pane "Project Preview" or exposes Preview Studio.
  await expect(workspace.getByRole('region', { name: 'Project Preview' })).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  // SELECTOR_ONLY: R3 exposes the same switch as the real navigation "Build surfaces".
  // SELECTOR_ONLY: R3's surface navigation is in the shared shell header, outside the workspace region.
  await expect(page.getByRole('navigation', { name: 'Build surfaces' })).toBeVisible();
  await page.goBack();
  await expect(hub).toBeVisible();
});

test('Build destination cards navigate with the keyboard instead of opening the workspace', async ({ page }) => {
  await page.goto('/build?intro=1');
  const destinations = page.getByRole('navigation', { name: 'Build destinations' });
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
  await page.goto('/build?intro=1');
  const build = page.getByRole('navigation', { name: 'Build destinations' }).getByRole('link', { name: 'Build' });
  await expect(build).toHaveAttribute('href', '#workspace');
  await build.focus();
  await build.press('Enter');
  await expect(page).toHaveURL(/\/build(\?intro=1)?#workspace$/);
  const workspace = page.getByRole('region', { name: 'Build workspace' });
  await expect(workspace).toBeFocused();
  expect(notFound).toEqual([]);
});

test('Build hero is fully static and visible under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/build?intro=1');
  const hub = page.getByRole('region', { name: 'Welcome to KNOUX STORE' });
  await expect(hub).toBeVisible();
  await expect(hub.locator('a[href="/build/providers"]')).toHaveCSS('opacity', '1');
  await expect(hub.locator('a[href="/build/providers"]')).toHaveCSS('animation-name', 'none');
  await expect(hub.locator('a[href="#workspace"]')).toHaveCSS('opacity', '1');
  await expect(hub.locator('a[href="#workspace"]')).toHaveCSS('animation-name', 'none');
  await expect.poll(() => hub.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
});
