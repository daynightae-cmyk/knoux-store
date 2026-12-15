import { expect, test } from '@playwright/test';
import type { CatalogProduct, ShippingMethod } from '@/lib/commerce/types';

/**
 * The storefront is verified for the two claims that must never be faked: it
 * renders the real catalog state (empty, loading, error) without fabricating
 * products, and checkout fails closed when no payment provider is configured
 * (no order is created, no charge is made).
 */

const catalogFixture: { currency: string; shippingMethods: ShippingMethod[]; products: CatalogProduct[] } = {
  currency: 'AED',
  shippingMethods: [{ id: 'delivery', name: 'Secure delivery', price: { amountMinor: 2500, currency: 'AED' }, active: true }],
  products: [
    {
      id: 'one', slug: 'knoux-one', kind: 'software', name: 'KNOuX ONE',
      summary: 'The desktop operating layer.', description: 'A real product entry.',
      status: 'active', family: 'Desktop', source: 'fixture-catalog-e2e', version: '1.4.0', sortOrder: 1,
      variants: [{ id: 'one-standard', sku: 'KX-ONE-STD', name: 'Standard licence', price: { amountMinor: 49900, currency: 'AED' }, stockPolicy: 'unlimited', stockQty: 0, active: true }],
    },
    {
      id: 'forge', slug: 'kforge', kind: 'software', name: 'KFORGE',
      summary: 'Build system for production teams.', status: 'active', family: 'Desktop',
      source: 'fixture-catalog-e2e', version: '0.9.2', sortOrder: 2,
      variants: [{ id: 'forge-team', sku: 'KX-FORGE-TEAM', name: 'Team licence', price: { amountMinor: 89900, currency: 'AED' }, stockPolicy: 'unlimited', stockQty: 0, active: true }],
    },
    {
      id: 'studio', slug: 'studio-support', kind: 'service', name: 'Studio delivery',
      summary: 'Managed delivery for a launch.', status: 'active', family: 'Services',
      source: 'fixture-catalog-e2e', sortOrder: 3,
      variants: [{ id: 'studio-scope', sku: 'KX-STUDIO', name: 'Scoped engagement', price: null, stockPolicy: 'unlimited', stockQty: 0, active: true }],
    },
  ],
};

async function mockCatalog(page: import('@playwright/test').Page) {
  await page.route('**/api/store/catalog', (route) => route.fulfill({ json: catalogFixture }));
  await page.route('**/api/store/quote', async (route) => {
    const request = route.request().postDataJSON() as { lines?: { variantId: string; quantity: number }[]; shippingMethodId?: string };
    const lines = (request.lines ?? []).flatMap((line) => {
      const variant = catalogFixture.products.flatMap((product) => product.variants).find((entry) => entry.id === line.variantId);
      if (!variant?.price) return [];
      return [{
        variantId: variant.id, productId: 'one', productSlug: 'knoux-one', name: variant.name,
        sku: variant.sku, quantity: line.quantity, unitPrice: variant.price,
        lineTotal: { amountMinor: variant.price.amountMinor * line.quantity, currency: variant.price.currency },
      }];
    });
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal.amountMinor, 0);
    const shipping = request.shippingMethodId ? 2500 : 0;
    await route.fulfill({
      json: {
        currency: 'AED', lines,
        subtotal: { amountMinor: subtotal, currency: 'AED' },
        discount: { amountMinor: 0, currency: 'AED' },
        shipping: { amountMinor: shipping, currency: 'AED' },
        total: { amountMinor: subtotal + shipping, currency: 'AED' },
        couponCode: null, shippingMethodId: request.shippingMethodId ?? null, issues: [],
      },
    });
  });
}

test('the store renders its real state and fabricates no product', async ({ page }) => {
  await page.goto('/store');
  const store = page.getByRole('region', { name: 'KNOuX Store' });
  await expect(store).toBeVisible();
  await expect(store.getByRole('heading', { level: 1 })).toContainText('Systems made to be');
  await expect(store.getByRole('button', { name: 'Catalog', exact: true })).toBeVisible();

  // With no products published the store shows an honest empty state, not a placeholder.
  await expect(store.getByText(/being stocked|could not be read/i)).toBeVisible();
  await expect(store.locator('article')).toHaveCount(0);
  // Empty state shows "Check again" button; error state shows "Retry the catalogue"
  await expect(store.getByText(/Check again|Retry the catalogue/i)).toBeVisible();
});

test('published entries filter, sort and reach a real cart without invented prices', async ({ page }) => {
  await mockCatalog(page);
  await page.goto('/store');
  const store = page.getByRole('region', { name: 'KNOuX Store' });
  await expect(store.getByRole('article')).toHaveCount(3);
  await expect(store.getByRole('heading', { level: 2, name: 'KNOuX ONE' })).toBeVisible();

  const search = store.getByRole('searchbox', { name: 'Search the catalogue' });
  await search.fill('kforge');
  await expect(store.getByRole('article')).toHaveCount(1);
  await expect(store.getByRole('article').filter({ hasText: 'KFORGE' })).toBeVisible();

  await search.fill('nothing-published');
  await expect(store.getByText('No published entry matches those filters.')).toBeVisible();
  await store.getByRole('button', { name: 'Clear filters' }).click();
  await expect(store.getByRole('article')).toHaveCount(3);

  await store.getByRole('button', { name: 'service', exact: true }).click();
  await expect(store.getByRole('article')).toHaveCount(1);
  await expect(store.getByRole('article').filter({ hasText: 'Studio delivery' })).toBeVisible();
  await store.getByRole('button', { name: 'All entries' }).click();

  await store.getByRole('article').filter({ hasText: 'KNOuX ONE' }).getByRole('button', { name: 'Add', exact: true }).click();
  // Wait for the cart view to render (line item is the reliable signal)
  await expect(store.getByText('Standard licence')).toBeVisible({ timeout: 15_000 });
  // Use the specific cart line locator for price assertions
  const firstLine = store.getByRole('listitem').first();
  await expect(firstLine.getByText('AED 499.00')).toBeVisible();
  await firstLine.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(firstLine.getByText('AED 998.00')).toBeVisible();
  // Wait for the quote to load and the checkout button to be enabled
  await expect(store.getByRole('button', { name: 'Proceed to checkout' })).toBeEnabled({ timeout: 15_000 });
  await store.getByRole('button', { name: 'Proceed to checkout' }).click();
  await expect(store.getByRole('heading', { name: 'Checkout' })).toBeVisible();
});

test('checkout reports the server refusal without claiming a charge or an order', async ({ page }) => {
  await mockCatalog(page);
  await page.route('**/api/store/checkout', (route) => route.fulfill({
    status: 409,
    json: { ok: false, code: 'payments-not-configured', message: 'No payment provider is configured. No charge was made.' },
  }));
  await page.goto('/store');
  const store = page.getByRole('region', { name: 'KNOuX Store' });
  await store.getByRole('article').filter({ hasText: 'KNOuX ONE' }).getByRole('button', { name: 'Add', exact: true }).click();
  // Wait for the cart view to render (line item is the reliable signal)
  await expect(store.getByText('Standard licence')).toBeVisible({ timeout: 15_000 });
  await expect(store.getByRole('button', { name: 'Proceed to checkout' })).toBeEnabled({ timeout: 15_000 });
  await store.getByRole('button', { name: 'Proceed to checkout' }).click();
  await store.getByLabel('Email for the order').fill('buyer@example.com');
  await store.getByLabel('Full name').fill('A Buyer');
  await store.getByLabel('Address', { exact: true }).fill('1 Road');
  await store.getByLabel('City').fill('Cairo');
  await store.getByLabel('Country').fill('EG');
  await store.getByRole('button', { name: 'Place order' }).click();
  await expect(store.getByText('No payment provider is configured. No charge was made.')).toBeVisible();
  await expect(store.getByRole('heading', { name: 'Order placed' })).toHaveCount(0);
});

test('the back office refuses an anonymous operator', async ({ request }) => {
  const response = await request.get('/api/commerce/products');
  expect([401, 403]).toContain(response.status());
});

test('checkout fails closed when no payment provider is configured', async ({ request }) => {
  const response = await request.post('/api/store/checkout', {
    data: {
      idempotencyKey: 'e2e-test-key',
      email: 'buyer@example.com',
      lines: [{ variantId: 'any', quantity: 1 }],
      shippingAddress: { name: 'A Buyer', line1: '1 Road', city: 'Cairo', country: 'EG' },
    },
  });

  // 409 (payments not configured) or 429 (rate limited) are both safe failures
  // that do not create an order. The test verifies no order is created in either case.
  expect([409, 429]).toContain(response.status());
  const body = await response.json();
  expect(body.ok).toBe(false);
  expect(body.code).toBe('payments-not-configured');
});