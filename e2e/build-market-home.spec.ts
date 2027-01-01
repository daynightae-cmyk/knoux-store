import { expect, test } from '@playwright/test';

/**
 * Market home: featured template cards must show their whole body.
 *
 * The legacy `.homeFit` one-viewport grid was authored for the retired
 * full-height stage. Inside the R3 content region (817px at 1672×941) it
 * compressed the featured row to ~49px while the card body is 94px tall, so
 * `overflow:hidden` on the card silently cut the category, version and the
 * «View details» link (measured 2027-01-01, Temp/after-dir/market.png).
 * Every non-hub destination scrolls honestly inside the region, so the home's
 * rows must size to their content instead of clipping live controls.
 */
test.describe('Market home /build/market — content is never silently clipped', () => {
  test('featured template cards contain their full body and link at 1672×941', async ({ page }) => {
    await page.setViewportSize({ width: 1672, height: 941 });
    await page.goto('/build/market');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Create. Discover.');

    const cards = page.locator('.r3-warp article').filter({ has: page.locator('a[href^="/build/market/templates/"]') });
    await expect(cards.first()).toBeVisible();
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(4);

    const metrics = await cards.evaluateAll((nodes) =>
      nodes.map((node) => {
        const body = node.querySelector<HTMLElement>('[class*="cardBody"]');
        const link = node.querySelector<HTMLElement>('a[href^="/build/market/templates/"]');
        const cardRect = node.getBoundingClientRect();
        const linkRect = link?.getBoundingClientRect();
        return {
          card: node.clientHeight,
          scroll: node.scrollHeight,
          body: body?.getBoundingClientRect().height ?? 0,
          linkVisible: !!linkRect && linkRect.height > 0 && linkRect.bottom <= cardRect.bottom + 1 && linkRect.top >= cardRect.top - 1,
        };
      }),
    );

    for (const m of metrics) {
      expect(m.body, JSON.stringify(m)).toBeGreaterThan(30);
      // A card shorter than its own scrollHeight is clipping live content.
      expect(m.scroll, JSON.stringify(m)).toBeLessThanOrEqual(m.card + 1);
      expect(m.card, JSON.stringify(m)).toBeGreaterThanOrEqual(m.body);
      expect(m.linkVisible, JSON.stringify(m)).toBe(true);
    }
  });

  test('the featured «View details» action is reachable and the region owns the scroll', async ({ page }) => {
    await page.goto('/build/market');
    expect(await page.locator('.r3-warp').getAttribute('data-scroll')).toBe('page');
    const firstLink = page.locator('.r3-warp a[href^="/build/market/templates/"]').first();
    await firstLink.scrollIntoViewIfNeeded();
    await expect(firstLink).toBeVisible();
    const box = await firstLink.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(8);
    expect(box?.height ?? 0).toBeGreaterThan(8);
  });

  test('the promo row stays reachable inside the scrolling region', async ({ page }) => {
    await page.setViewportSize({ width: 1672, height: 941 });
    await page.goto('/build/market');
    const promo = page.getByRole('link', { name: /Open Remix Lab/i });
    await promo.scrollIntoViewIfNeeded();
    await expect(promo).toBeVisible();
    const contained = await promo.evaluate((element) => {
      const region = element.closest('.r3-warp')?.getBoundingClientRect();
      const rect = element.getBoundingClientRect();
      if (!region) return false;
      return rect.top >= region.top - 1 && rect.bottom <= region.bottom + 1 && rect.left >= region.left - 1 && rect.right <= region.right + 1;
    });
    expect(contained).toBe(true);
  });
});
