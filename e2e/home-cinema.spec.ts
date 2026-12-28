import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const FILM_ID = 'NOhO02YeGg4';
const FILM_IFRAME = `iframe[title^="KNOuX Store"]`;

test.describe('KNOuX Store film', () => {
  test('sits between the protected hero and divisions', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const order = await page
      .locator('main > section.arrival-rail, main > #knoux-film, main > section.home-divisions')
      .evaluateAll((elements) => elements.map((element) => element.id || element.className));

    expect(order).toEqual(['arrival-rail', 'knoux-film', 'home-divisions shell']);
  });

  test('loads the exact film only after an explicit play action', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const player = page.locator(FILM_IFRAME);
    await expect(player).toHaveCount(0);

    const play = page.getByRole('button', { name: 'Play the film', exact: true });
    await play.click();

    await expect(player).toHaveCount(1);
    await expect(player).toHaveAttribute('src', new RegExp(`youtube-nocookie\\.com/embed/${FILM_ID}\\?`));
    await expect(player).toHaveAttribute('src', /controls=1/);
    await expect(player).toHaveAttribute('allow', /autoplay/);
    await expect(player).toHaveAttribute('allow', /fullscreen/);
    await expect(player).toHaveAttribute('allowfullscreen', '');
  });

  test('keeps the authentic still over the player until the embed loads', async ({ page }) => {
    // Hold the embed request open until the still's pre-load state has been
    // asserted. A fixed 750ms delay raced slower runners: the iframe could
    // finish loading before the first assertion observed data-ready="false".
    let releaseEmbed!: () => void;
    const embedGate = new Promise<void>((resolve) => {
      releaseEmbed = resolve;
    });
    await page.route(`https://www.youtube-nocookie.com/embed/${FILM_ID}?*`, async (route) => {
      await embedGate;
      await route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><title>Still fixture</title></html>',
      });
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await page.getByRole('button', { name: 'Play the film', exact: true }).click();

    const still = page.locator('[data-film-still]');
    await expect(still).toHaveAttribute('data-ready', 'false');
    await expect(still).toHaveCSS('opacity', '1');
    await expect(still).toHaveCSS('background-image', /knoux-store-film-NOhO02YeGg4\.jpg/);

    releaseEmbed();
    await expect(still).toHaveAttribute('data-ready', 'true');
    await expect(still).toHaveCSS('opacity', '0');
    await expect(still).toHaveCSS('visibility', 'hidden');
  });

  test('has no critical or serious automated accessibility violation', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const results = await new AxeBuilder({ page })
      .include('#knoux-film')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const blocking = results.violations.filter(
      (violation) => violation.impact === 'critical' || violation.impact === 'serious',
    );

    expect(blocking).toEqual([]);
  });

  test('closes the film, stops the embed and restores focus', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const play = page.getByRole('button', { name: 'Play the film', exact: true });
    await play.click();
    await expect(page.locator(FILM_IFRAME)).toHaveCount(1);

    await page.getByRole('button', { name: 'Close film', exact: true }).click();
    await expect(page.locator(FILM_IFRAME)).toHaveCount(0);
    await expect(play).toBeFocused();
  });

  test('is keyboard operable and exposes the native player to focus', async ({ page }) => {
    // Exercise a loaded cross-origin document with multiple native controls.
    // YouTube's live control count/loading is external to our focus contract;
    // assuming one Tab always leaves that iframe made the CI result random.
    await page.route(`https://www.youtube-nocookie.com/embed/${FILM_ID}?*`, (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><title>Player focus fixture</title><button>Playback</button><button>Captions</button></html>',
      }),
    );
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const play = page.getByRole('button', { name: 'Play the film', exact: true });
    await play.focus();
    await page.keyboard.press('Enter');

    const player = page.locator(FILM_IFRAME);
    await expect(player).toHaveCount(1);
    const close = page.getByRole('button', { name: 'Close film', exact: true });
    await expect(close).toBeFocused();
    const playback = page.frameLocator(FILM_IFRAME).getByRole('button', { name: 'Playback', exact: true });
    const captions = page.frameLocator(FILM_IFRAME).getByRole('button', { name: 'Captions', exact: true });
    await expect(playback).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(playback).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(captions).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator(FILM_IFRAME)).toHaveCount(0);
    await expect(play).toBeFocused();
  });

  test('links to the canonical YouTube film safely', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const watch = page.getByRole('link', { name: /Watch on YouTube/i });
    await expect(watch).toHaveAttribute('href', `https://youtu.be/${FILM_ID}`);
    await expect(watch).toHaveAttribute('target', '_blank');
    await expect(watch).toHaveAttribute('rel', /noopener/);
    await expect(watch).toHaveAttribute('rel', /noreferrer/);
  });

  test('localizes, mirrors and fits without horizontal overflow', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const cases = [
      { language: 'en', direction: 'ltr', heading: 'The Awakening' },
      { language: 'ar', direction: 'rtl', heading: 'الانطلاقة' },
      { language: 'ur', direction: 'rtl', heading: 'ایک نئی ابتدا' },
    ] as const;

    for (const item of cases) {
      await page.locator('header select').selectOption(item.language);
      await expect(page.locator('html')).toHaveAttribute('dir', item.direction);
      await expect(page.locator('#home-cinema-heading')).toContainText(item.heading);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow in ${item.language}`).toBeLessThanOrEqual(1);
    }
  });
});
