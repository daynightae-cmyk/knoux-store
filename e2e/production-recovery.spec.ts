import { expect, test } from '@playwright/test';

/**
 * Switch the site language through whichever language picker is actually on
 * screen. On command surfaces the site header is hidden below 900px and the
 * command bar's own picker is the visible authority; elsewhere it is the
 * header's picker. See growth-studio.spec.ts for the same helper.
 */
async function chooseLanguage(page: import('@playwright/test').Page, value: 'en' | 'ar' | 'ur') {
  const candidates = [
    page.getByRole('dialog', { name: 'WordPress Studio' }).getByRole('combobox', { name: /Language/ }),
    page.locator('.site-header select'),
    page.locator('header[class*="commandBar"] select'),
  ];
  for (const candidate of candidates) {
    if ((await candidate.count()) > 0 && (await candidate.first().isVisible())) {
      await candidate.first().selectOption(value);
      return;
    }
  }
  throw new Error('no visible site language picker on this surface');
}


test('Growth uses the full content track and preserves progressive keyboard choices', async ({ page }) => {
  await page.goto('/growth');
  // v2 patch bay: three panels replace the old goal-fieldset pattern
  // GrowthExperience brief uses data-step="who|market|scope"; GrowthFlow uses "1|2|3".
  // The patch bay is the one with numeric steps and disabled progression.
  const panels = page.locator('fieldset[data-step]');
  await expect(panels).toHaveCount(6);
  const patchBay = panels.filter({ has: page.locator('legend') });
  const steps = page.locator('fieldset[data-step="1"], fieldset[data-step="2"], fieldset[data-step="3"]');
  await expect(steps).toHaveCount(3);
  const first = steps.first().getByRole('button').first();
  await first.focus();
  await first.press('Enter');
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(steps.nth(1).getByRole('button').first()).toBeEnabled();
  await steps.nth(1).getByRole('button').first().click();
  await expect(steps.nth(2).getByRole('button').first()).toBeEnabled();
  const width = page.viewportSize()!.width;
  // v2 patch bay panels are narrower than the old full-width option grid
  // The sockets group should still be a meaningful width
  const grid = await steps.first().locator('[role="group"]').boundingBox();
  expect(grid!.width).toBeGreaterThan(200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.store-starfield')).toHaveCount(1);
});

test('Signal is a primary destination and translates the usable search surface', async ({ page }) => {
  await page.goto('/signal');
  if (page.viewportSize()!.width <= 1100) await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('navigation', { name: page.viewportSize()!.width <= 1100 ? 'Site navigation' : 'Divisions', exact: true }).getByRole('link', { name: /Signal/i })).toBeVisible();
  if (page.viewportSize()!.width <= 1100) await page.getByRole('button', { name: 'Close navigation' }).click();
  /**
   * One language authority governs the site: the header picker. The per-route
   * controls PR #46 shipped (`Switch to Arabic` on the Signal hero, `Switch
   * studio to Arabic` on the WordPress studio, a bare `العربية` button on the
   * Growth hero) were removed by the post-merge recovery because they could
   * disagree with the site-wide system. Switching through the header and
   * asserting document-level direction measures the unified behaviour.
   */
  await chooseLanguage(page, 'ar');
  await expect(page.getByRole('textbox', { name: 'رقم الهاتف' })).toHaveAttribute('placeholder', 'ابحث عن رقم هاتف');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await chooseLanguage(page, 'en');
  await expect(page.getByRole('textbox', { name: 'Phone number' })).toBeVisible();
  await expect(page.locator('.store-starfield')).toHaveCount(1);
});

test('WordPress studio changes official selection, sizes the screenshot and carries the request', async ({ page }) => {
  await page.goto('/wordpress');
  await page.locator('[data-enter-studio]').click();
  const studio = page.getByRole('dialog', { name: 'WordPress Studio' });
  // The cockpit themes panel is expanded on desktop; on tablet/mobile it
  // collapses into the mobile dock's "Themes" entry, which opens the theme
  // sheet. The old test targeted a "Themes" dialog and a combobox that the
  // current cockpit no longer renders; the sheet is named "Choose a theme"
  // and lists theme buttons instead.
  // The Studio is dynamically imported, so its panels and the mobile dock do
  // not exist at the instant the entry control settles. Wait for the Themes
  // surface before deciding whether this is the wide catalogue or the mobile
  // sheet; zero immediately after the click is not evidence of an outage.
  const themesPanel = studio.getByRole('complementary', { name: 'Themes' });
  let choices = themesPanel.locator('button[data-cockpit-theme]');
  const themesDock = studio.getByRole('button', { name: /^Themes/ });
  // The visible Themes control depends on viewport: the wide panel renders its
  // choices, while tablet/mobile render only the dock entry because the panel
  // itself is hidden. Do not require the hidden panel.
  await expect.poll(async () => (
    (await choices.first().isVisible().catch(() => false))
    || (await themesDock.first().isVisible().catch(() => false))
  ), { timeout: 20_000 }).toBe(true);

  if (!(await choices.first().isVisible().catch(() => false))) {
    if (await themesDock.first().isVisible().catch(() => false)) {
      await themesDock.first().click();
      const themesSheet = page.getByRole('dialog', { name: 'Choose a theme' });
      await expect(themesSheet).toBeVisible();
      choices = themesSheet.locator('button[data-cockpit-theme]');
      const sheetStatus = themesSheet.getByRole('status').filter({
        hasText: /unavailable|could not be reached|No matching entries/i,
      });
      await expect.poll(async () => (await choices.count()) + (await sheetStatus.count()), {
        timeout: 20_000,
      }).toBeGreaterThan(0);
      if ((await choices.count()) === 0) {
        await expect(sheetStatus.first()).toBeVisible();
        await expect(studio.getByRole('link', { name: 'Compose a site request' })).toBeVisible();
        return;
      }
    } else {
      // A live upstream failure is a legitimate state, not a fixture
      // substitute. The expanded panel reports it in its own status.
      await expect(themesPanel).toBeVisible();
      const panelStatus = themesPanel.getByRole('status').filter({
        hasText: /unavailable|could not be reached|No matching entries/i,
      });
      await expect(panelStatus.first()).toBeVisible();
      await expect(studio.getByRole('link', { name: 'Compose a site request' })).toBeVisible();
      return;
    }
  }
  const first = choices.first();
  const name = await first.locator('strong').textContent();
  await first.click();
  const request = studio.getByRole('link', { name: 'Compose a site request' });
  expect(new URLSearchParams((await request.getAttribute('href'))!.split('?')[1]).get('items')).toContain(name!);
  await studio.getByRole('button', { name: 'Studio journeys' }).click();
  await page.getByRole('dialog', { name: 'Studio journeys' }).getByRole('button', { name: 'Live Responsive Canvas' }).click();
  const mobile = studio.getByRole('switch', { name: 'Mobile', exact: true });
  const frame = studio.locator('[data-device=mobile]');
  await expect(mobile).toBeChecked();
  await expect(frame).toBeVisible();
  await mobile.click();
  await expect(mobile).not.toBeChecked();
  await expect(frame).toHaveCount(0);
  await mobile.click();
  await expect(mobile).toBeChecked();
  await expect(frame).toBeVisible();
  await chooseLanguage(page, 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(studio.getByRole('link', { name: /تكوين طلب موقع/ })).toBeVisible();
  await studio.getByRole('link', { name: /تكوين طلب موقع/ }).click();
  await expect(page.getByRole('complementary', { name: 'التركيب المستورد' })).toContainText(name!);
  await expect(page.getByRole('complementary', { name: 'التركيب المستورد' })).toContainText('https://wordpress.org/themes/');
  await page.getByRole('button', { name: 'إزالة هذا التحديد' }).click();
  await expect(page.getByRole('complementary', { name: 'التركيب المستورد' })).toHaveCount(0);
});
