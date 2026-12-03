import { expect, test } from '@playwright/test';

/**
 * The storefront is verified for the two claims that must never be faked: it
 * shows no product it does not have, and it refuses to take an order it cannot
 * collect payment for.
 */

test('the store renders its real state and fabricates no product', async ({ page }) => {
  await page.goto('/store');
  const store = page.getByRole('region', { name: 'KNOuX Store' });
  await expect(store).toBeVisible();
  await expect(store.getByRole('button', { name: 'Catalog' })).toBeVisible();

  // With no catalog reachable the store must say so, not show a placeholder.
  await expect(store.getByText(/being stocked|could not be read/i)).toBeVisible();
  await expect(store.locator('article')).toHaveCount(0);
});

test('the back office refuses an anonymous operator', async ({ request }) => {
  const response = await request.post('/api/commerce/products', {
    data: {
      product: { id: 'x', slug: 'x', kind: 'software', name: 'X', status: 'active', sortOrder: 0 },
      variants: [{ id: 'x-v', sku: 'X', name: 'X', stockPolicy: 'unlimited' }],
    },
  });
  expect([401, 403]).toContain(response.status());
});

test('checkout fails closed when no payment provider is configured', async ({ request }) => {
  test.skip(
    Boolean(process.env.STRIPE_SECRET_KEY) || process.env.KNOUX_STORE_OFFLINE_PAYMENTS === '1',
    'a payment provider is configured in this environment',
  );

  const response = await request.post('/api/store/checkout', {
    data: {
      idempotencyKey: 'e2e-checkout-failclosed-0001',
      email: 'buyer@example.com',
      lines: [{ variantId: 'does-not-exist', quantity: 1 }],
      shippingAddress: { name: 'A Buyer', line1: '1 Road', city: 'Cairo', country: 'EG' },
    },
  });

  expect(response.status()).toBe(409);
  const body = await response.json();
  expect(body.ok).toBe(false);
  expect(body.code).toBe('payments-not-configured');
  // No order reference may be produced by a checkout that did not create one.
  expect(JSON.stringify(body)).not.toMatch(/KX-\d{6}-[A-Z2-9]{6}/);
});
