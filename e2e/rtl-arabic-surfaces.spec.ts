import { expect, test } from '@playwright/test';
import { RETURNING_VISITOR_WITHOUT_LANGUAGE } from './fixtures/visitor';

// Exercise the shipped Arabic-first default: no stored language preference,
// but still a returning visitor, so the V3 first-visit film does not own the
// pointer surface.
test.use({ storageState: RETURNING_VISITOR_WITHOUT_LANGUAGE });

const ARABIC_FEATURES = [
  'استكشف المجموعة',
  'أنشئ موقعك',
  'سرّع مسارك الإبداعي',
  'ارتقِ إلى الاحتراف',
];

const ENGLISH_FEATURES = [
  'Discover',
  'Build',
  'Accelerate',
  'Go Premium',
];

test('WordPress arrival shortcuts and studio journeys render in the visitor language (Arabic-first default) and preserve English + bilingual heading', async ({ page }) => {
  await page.goto('/wordpress');
  // The Arabic-first document receives AR/RTL by default.
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  const featuresNav = page.locator('[data-scene="wordpress-welcome"] nav').last();
  // Feature rail Arabic labels, aria-label, and tooltips must be active and visible.
  await expect(featuresNav).toHaveAttribute('aria-label', 'اختصارات الاستوديو');
  for (const label of ARABIC_FEATURES) {
    await expect(featuresNav).toContainText(label);
  }
  const firstShortcut = featuresNav.locator('a').first();
  await expect(firstShortcut).toHaveAttribute('title', /استكشف المجموعة/);

  // Intentional bilingual arrival header stays intact.
  await expect(page.locator('#wp-welcome-title')).toContainText('ARRIVAL EXPERIENCE');
  await expect(page.locator('[data-scene="wordpress-welcome"]')).toContainText('بوابة الدخول إلى الاستوديو');

  // Switch to English via the persistent picker — the English contract must survive.
  await page.locator('header select:visible').first().selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(featuresNav).toHaveAttribute('aria-label', 'Studio shortcuts');
  for (const label of ENGLISH_FEATURES) {
    await expect(featuresNav).toContainText(label);
  }

  // Back to Arabic for the studio-journey part (Arabic rail names below).
  await page.locator('header select:visible').first().selectOption('ar');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  // Open WordPress Studio and verify Arabic journey rail labels + active state.
  await page.locator('[data-enter-studio]').click();
  const studio = page.getByRole('dialog', { name: 'WordPress Studio' });
  await expect(studio).toBeVisible();
  await studio.getByRole('button', { name: 'رحلات الاستوديو' }).click();
  const journeyNav = studio.getByRole('navigation', { name: 'رحلات الاستوديو' });
  await expect(journeyNav).toContainText('بوابة الوصول');
  await expect(journeyNav).toContainText('ذكاء النطاقات');
  await journeyNav.getByRole('button', { name: 'ذكاء النطاقات' }).click();
  await expect(studio.getByRole('heading', { name: 'ذكاء النطاقات' })).toBeVisible();

  // Keyboard exit returns focus cleanly and preserves arrival state.
  await studio.locator('#wordpress-studio-back').focus();
  await studio.locator('#wordpress-studio-back').press('Enter');
  await expect(studio).toBeHidden();
});

test('Campaign, WordPress, and Creative routes render Arabic RTL with zero horizontal overflow across viewports', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    localStorage.setItem('knoux.sentinel.language', 'ar');
  });

  const viewports: Array<[number, number]> = [
    [1440, 900],
    [820, 1180],
    [390, 844],
    [360, 800],
  ];

  for (const route of ['/command/campaigns', '/wordpress', '/command/creative']) {
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height });
      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response?.status(), `${route} HTTP status`).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

      const metrics = await page.evaluate(() => ({
        overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
        hasArabic: /[\u0600-\u06FF]/.test(document.body.innerText),
      }));
      expect(metrics.hasArabic, `Arabic text missing on ${route} at ${width}x${height}`).toBe(true);
      expect(metrics.overflow, `Horizontal overflow on ${route} at ${width}x${height}`).toBeLessThanOrEqual(1);
    }
  }

  // Verify real interactive state on /command/creative in Arabic RTL.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/command/creative', { waitUntil: 'load' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('استوديو الإبداع');
  const theatre = page.getByRole('region', { name: 'Ad Preview Theatre' });
  await theatre.getByRole('textbox', { name: 'Headline', exact: true }).fill('حملة اختبار عربية');
  await expect(theatre.getByRole('heading', { name: 'حملة اختبار عربية' })).toBeVisible();
});
