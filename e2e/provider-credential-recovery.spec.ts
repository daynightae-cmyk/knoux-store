import { test, expect } from '@playwright/test';
import { openProviderCatalog, providerFixture } from './fixtures/provider-os';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Provider recovery QA'));
});

test('a failed credential save keeps the unsaved value and synchronous duplicate submissions issue one command', async ({ page }) => {
  await providerFixture(page);
  let writes = 0;
  await page.route('**/api/build/provider-os', async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    writes++;
    await new Promise(resolve => setTimeout(resolve, 100));
    await route.fulfill({ status: 503, json: { message: 'CONTRACT FIXTURE refusal: no credential stored.' } });
  });
  await page.goto('/build/providers');
  const catalog = await openProviderCatalog(page);
  await catalog.getByRole('button', { name: /^Open Groq/ }).click();
  await expect(page.locator('[data-provider-connection]')).toContainText('VERIFIED');
  await page.getByRole('navigation', { name: 'Groq profile sections' }).getByRole('button', { name: 'Credentials', exact: true }).click();
  await page.getByLabel('Credential name', { exact: true }).fill('CONTRACT FIXTURE only');
  const secret = page.getByLabel('Secret key', { exact: true });
  await secret.fill('TEST_ONLY_UNSAVED_CREDENTIAL');
  await secret.evaluate(element => {
    const form = element.closest('form')!;
    form.requestSubmit();
    form.requestSubmit();
  });
  await expect(page.getByRole('status').filter({ hasText: 'CONTRACT FIXTURE refusal' })).toContainText('CONTRACT FIXTURE refusal');
  expect(writes).toBe(1);
  await expect(secret).toHaveValue('TEST_ONLY_UNSAVED_CREDENTIAL');
  expect(await page.locator('body').innerText()).not.toContain('TEST_ONLY_UNSAVED_CREDENTIAL');
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain('TEST_ONLY_UNSAVED_CREDENTIAL');
  // Switching provider profile discards the unsaved value: the secret field is
  // bound to one provider profile and never survives a switch.
  await page.getByRole('button', { name: 'Back to catalog', exact: true }).click();
  await page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button', { name: /^Open OpenAI/ }).click();
  await page.getByRole('button', { name: 'Back to catalog', exact: true }).click();
  await page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button', { name: /^Open Groq/ }).click();
  await page.getByRole('navigation', { name: 'Groq profile sections' }).getByRole('button', { name: 'Credentials', exact: true }).click();
  await expect(secret).toHaveValue('');
});
