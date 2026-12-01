import { expect, test } from '@playwright/test';

// The composer sets `align-items: flex-end` inline. Newer Chromium serializes
// the computed value of flex-end as the equivalent logical `flow-end`, so the
// end-alignment assertion accepts both spellings of the same computed result.
const END_ALIGNED = /^(flex-end|flow-end)$/;

test('Composer applies, reorders, saves and includes real sections in a project request', async ({ page }) => {
  await page.goto('/wordpress#launch');
  const composer = page.getByRole('region', { name: 'Visual Website Composer', exact: true });
  const canvas = composer.getByRole('region', { name: 'Composed preview' });
  const gallery = canvas.locator('[data-type="gallery"]');
  const undo = composer.getByRole('button', { name: 'Undo', exact: true });

  await expect(composer.getByRole('dialog')).toHaveCount(0);
  await expect(undo).toBeDisabled();
  const palette = composer.getByRole('complementary', { name: 'Components', exact: true });
  const layers = composer.getByRole('complementary', { name: 'Pages and layers', exact: true });
  const inspector = composer.getByRole('complementary', { name: 'Composer inspector', exact: true });
  await expect(palette).toBeVisible();
  await expect(layers).toBeVisible();
  await expect(inspector).toBeVisible();

  await composer.getByRole('searchbox', { name: 'Search components' }).fill('gallery');
  await palette.getByRole('button', { name: /Gallery/ }).click();
  await expect(gallery).toBeVisible();

  await undo.click();
  await expect(gallery).toHaveCount(0);
  await composer.getByRole('button', { name: 'Redo', exact: true }).click();
  await gallery.click();
  await inspector.getByRole('button', { name: 'End', exact: true }).click();
  await expect(gallery).toHaveCSS('align-items', END_ALIGNED);

  await layers.getByRole('listitem').filter({ hasText: 'Gallery' }).getByRole('button', { name: 'Move up' }).click();
  await expect(canvas.locator('[data-type]').last()).not.toHaveAttribute('data-type', 'gallery');

  await composer.getByRole('button', { name: 'Request this layout' }).click();
  const request = composer.getByRole('dialog', { name: 'Project scope' }).getByRole('link', { name: /Request these|Start a WordPress request/i });
  const href = new URL((await request.getAttribute('href'))!, page.url());
  expect(href.pathname).toBe('/contact');
  expect(href.searchParams.get('items')).toContain('gallery (end');
  await page.reload();
  await expect(gallery).toHaveCSS('align-items', END_ALIGNED);
});
