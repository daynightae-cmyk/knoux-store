import { expect, test } from '@playwright/test';

/**
 * /products — the audited software register (v2 §Software).
 *
 * The page is one block: the coin shelf. Seven published systems from
 * src/data/software.ts stand on the shelf as coins carrying their real logo;
 * flipping a coin opens its audited record; the family filter slides other
 * families off the shelf; "What was audited" pulls the repository ledger out
 * from under it. The stacked topology, the recovered ten-item rail and the
 * spotlight repeated the same systems and were removed in favour of this
 * single register.
 */

test('the audited software register is one coin shelf with real facts, families and the ledger drawer', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

  await page.goto('/products');
  const library = page.locator('#register');
  await expect(library).toBeVisible();
  await library.scrollIntoViewIfNeeded();

  await expect(library.getByRole('heading', { level: 2 })).toHaveText(/Seven systems\.\s*One shelf\./);

  const coins = library.locator('ul[dir="ltr"] > li');
  await expect(coins).toHaveCount(7);

  // Every coin carries its real badge asset (one unique source per system).
  const badges = coins.locator('img');
  await expect(badges).toHaveCount(7);
  await expect.poll(
    () => badges.evaluateAll((images) => images.every((image) => {
      const img = image as HTMLImageElement;
      return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
    })),
    { timeout: 15_000, message: 'all seven product badges should finish loading' },
  ).toBe(true);
  const sources = await badges.evaluateAll((images) => images.map((image) => image.getAttribute('src')));
  expect(new Set(sources).size).toBe(7);

  const count = library.getByRole('status');
  await expect(count).toHaveText('07 / 07 ON THE SHELF');

  // Family filter: the shelf narrows to the chosen family and slides the rest off.
  await library.getByRole('button', { name: 'Capture & Media', exact: true }).click();
  await expect(count).toHaveText('02 / 07 ON THE SHELF');
  await expect(library.locator('ul[dir="ltr"] > li:not([data-dim])')).toHaveCount(2);
  await expect(library.locator('ul[dir="ltr"] > li[data-dim]')).toHaveCount(5);

  await library.getByRole('button', { name: 'All families', exact: true }).click();
  await expect(count).toHaveText('07 / 07 ON THE SHELF');
  await expect(library.locator('ul[dir="ltr"] > li:not([data-dim])')).toHaveCount(7);

  // Flip a coin: the record is the audited data from src/data/software.ts.
  // The closed back face is inert and the open face turns away behind the
  // flip, so the states are read through CSS locators rather than role
  // queries (which only see the face that currently belongs to the a11y tree).
  const one = coins.nth(0);
  const face = one.locator('button');
  await expect(face).toHaveAttribute('aria-expanded', 'false');
  await face.click();
  await expect(face).toHaveAttribute('aria-expanded', 'true');

  const record = one.locator('[id^="coin-record-"]');
  await expect(record).toBeVisible();
  await expect(record.locator('a[href="https://github.com/daynightae-cmyk/KNOUX-ONE"]')).toContainText('KNOUX-ONE');
  const dossier = record.locator('a[href="/products/knoux-one"]');
  await expect(dossier).toContainText('Open dossier');
  await expect(record).toContainText('Windows Intelligence');

  await page.keyboard.press('Escape');
  await expect(face).toHaveAttribute('aria-expanded', 'false');

  // What was audited: the drawer under the shelf holds the real ledger.
  const drawerHandle = library.locator('button[aria-controls="ledger-drawer"]');
  await expect(drawerHandle).toContainText('Pull the drawer');
  await drawerHandle.click();
  await expect(drawerHandle).toHaveAttribute('aria-expanded', 'true');
  await expect(drawerHandle).toContainText('Close the drawer');
  const drawer = library.locator('#ledger-drawer');
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText('KNOUX-ONE');
  await expect(drawer).toContainText('Knoux-Quill');
  await expect(drawer).toContainText('Public catalog: 9 of 16');

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(errors).toEqual([]);

  await library.screenshot({ path: testInfo.outputPath('software-register.png') });
});

test('every coin opens its real dossier route', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await page.goto('/products');
  const library = page.locator('#register');
  await expect(library).toBeVisible();

  const dossierHrefs = await library.locator('li [id^="coin-record-"] a[href^="/products/"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
  expect(dossierHrefs).toHaveLength(7);
  expect(new Set(dossierHrefs).size).toBe(7);
  expect(dossierHrefs.every((href) => /^\/products\/[a-z0-9-]+$/.test(href))).toBe(true);

  for (const href of dossierHrefs) {
    const response = await page.request.get(href);
    expect(response.status(), `${href} should resolve`).toBe(200);
  }

  const one = library.locator('ul[dir="ltr"] > li').nth(0);
  await one.locator('button').click();
  await one.locator('a[href="/products/knoux-one"]').click();
  await expect(page).toHaveURL(/\/products\/knoux-one$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/KNOuX\s+ONE/);
});
