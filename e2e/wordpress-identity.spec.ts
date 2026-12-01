import { expect, test } from '@playwright/test';

test('Site Identity keeps controls, canvas and inspector in one draft', async ({ page }) => {
  await page.goto('/wordpress#identity');
  const studio = page.getByRole('dialog', { name: 'WordPress Studio' });
  const identity = studio.getByRole('region', { name: 'Site Identity Setup' });
  const save = identity.getByRole('button', { name: 'Save draft' });
  const rail = identity.getByRole('group', { name: 'Identity controls', exact: true });
  const inspector = identity.getByRole('complementary', { name: 'Identity inspector' });
  await expect(identity.getByRole('navigation', { name: 'Preview pages' })).toBeVisible();
  await expect(rail).toBeVisible();
  await expect(inspector).toBeVisible();
  await expect(identity.getByRole('group', { name: 'Pages in the draft' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(1);

  await save.click();
  await expect(rail.getByRole('alert')).toHaveText('Enter a brand name to save the draft.');
  const name = rail.getByRole('textbox', { name: 'Brand name' });
  await expect(name).toBeFocused();
  await name.fill('Orbital Lab QA');
  await rail.getByRole('textbox', { name: 'Tagline' }).fill('Draft preview QA');
  await rail.getByRole('button', { name: 'Leading' }).click();
  await expect(identity.locator('[data-placement]')).toHaveAttribute('data-placement', 'start');
  await expect(identity.getByText('Draft preview QA')).toBeVisible();

  const structure = identity.getByRole('group', { name: 'Pages in the draft' });
  await structure.getByRole('button', { name: 'About', exact: true }).click();
  const modules = identity.getByRole('group', { name: 'Modules in the draft' }).first();
  await modules.getByRole('button', { name: 'Features', exact: true }).click();

  const about = identity.getByRole('navigation', { name: 'Preview pages' }).getByRole('button', { name: 'About', exact: true });
  await about.click();
  await expect(about).toHaveAttribute('aria-current', 'page');
  await save.click();
  await expect(identity.getByRole('status')).toHaveText('Identity draft saved in this tab.');
  await page.reload();
  await expect(about).toHaveAttribute('aria-current', 'page');
  await expect(identity.getByText('Draft preview QA')).toBeVisible();
  await expect(identity.getByRole('list', { name: 'Modules in the draft' })).toContainText('Features');

  const request = inspector.getByRole('link', { name: /Request this identity/ });
  const href = new URL((await request.getAttribute('href'))!, page.url());
  expect(href.pathname).toBe('/contact');
  expect(href.searchParams.get('items')).toContain('name: Orbital Lab QA');
  expect(href.searchParams.get('items')).toContain('pages: Home, About');
});
