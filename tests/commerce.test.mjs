import test from 'node:test';
import assert from 'node:assert/strict';
import { enableTypeScriptResolution } from './load.mjs';

enableTypeScriptResolution();

const money = await import('../src/lib/commerce/money.ts');
const catalog = await import('../src/lib/commerce/catalog.ts');
const pricing = await import('../src/lib/commerce/pricing.ts');
const payments = await import('../src/lib/commerce/payments.ts');
const reference = await import('../src/lib/commerce/reference.ts');

const usd = (amountMinor) => money.money(amountMinor, 'USD');

const product = (overrides = {}) => ({
  id: 'p1',
  slug: 'knoux-one',
  kind: 'software',
  name: 'KNOUX ONE',
  summary: 'Windows intelligence suite',
  status: 'active',
  family: 'Windows Intelligence',
  source: 'tests',
  sortOrder: 1,
  variants: [
    { id: 'v1', sku: 'ONE-STD', name: 'Standard', price: usd(4900), stockPolicy: 'unlimited', stockQty: 0, active: true },
  ],
  ...overrides,
});

// ------------------------------------------------------------------ money

test('money refuses an unknown currency instead of assuming two decimals', () => {
  assert.throws(() => money.currencyExponent('XYZ'), /Unsupported currency/);
  assert.throws(() => money.money(100, 'XYZ'), /Unsupported currency/);
  assert.equal(money.currencyExponent('jpy'), 0);
  assert.equal(money.currencyExponent('KWD'), 3);
});

test('toMinor rounds half away from zero at the currency exponent', () => {
  assert.equal(money.toMinor(1.005, 'USD'), 101);
  assert.equal(money.toMinor('49.99', 'USD'), 4999);
  assert.equal(money.toMinor(10, 'JPY'), 10);
  assert.equal(money.toMinor(1.2345, 'KWD'), 1235);
  assert.throws(() => money.toMinor('not-a-number', 'USD'), /Invalid major amount/);
});

test('money addition and multiplication stay in integer minor units', () => {
  assert.equal(money.addMoney(usd(1999), usd(1)).amountMinor, 2000);
  assert.equal(money.multiplyMoney(usd(1999), 3).amountMinor, 5997);
  assert.equal(money.sumMoney([usd(100), usd(250)], 'USD').amountMinor, 350);
  assert.throws(() => money.addMoney(usd(100), money.money(100, 'EUR')), /Cannot combine/);
  assert.throws(() => money.multiplyMoney(usd(100), 1.5), /non-negative integer/);
  assert.equal(money.formatMoney(usd(123456)).includes('1,234.56'), true);
});

// ---------------------------------------------------------------- catalog

test('catalog visibility, filtering and pricing states are honest', () => {
  const draft = product({ id: 'p2', slug: 'draft', status: 'draft' });
  const visible = catalog.visibleProducts([draft, product()]);
  assert.deepEqual(visible.map((entry) => entry.slug), ['knoux-one']);

  assert.equal(catalog.filterProducts(visible, { query: 'windows' }).length, 1);
  assert.equal(catalog.filterProducts(visible, { query: 'nothing' }).length, 0);
  assert.equal(catalog.filterProducts(visible, { kind: 'service' }).length, 0);

  assert.equal(catalog.productPricing(product()).priced, true);
  assert.equal(catalog.productPricing(product()).from.amountMinor, 4900);

  const unpriced = product({
    variants: [{ id: 'v9', sku: 'X', name: 'Quote', price: null, stockPolicy: 'unlimited', stockQty: 0, active: true }],
  });
  assert.equal(catalog.productPricing(unpriced).priced, false);
  assert.equal(catalog.productPricing(unpriced).from, null);
});

test('availability distinguishes priced, made-to-order and sold out', () => {
  assert.equal(catalog.availabilityOf(product().variants[0]), 'in-stock');
  assert.equal(
    catalog.availabilityOf({ id: 'f', sku: 'F', name: 'F', price: usd(100), stockPolicy: 'finite', stockQty: 0, active: true }),
    'out-of-stock',
  );
  assert.equal(
    catalog.availabilityOf({ id: 'q', sku: 'Q', name: 'Q', price: null, stockPolicy: 'unlimited', stockQty: 0, active: true }),
    'request-pricing',
  );
});

// ---------------------------------------------------------------- pricing

test('priceCart totals priced lines and reports each refusal with a reason', () => {
  const products = [
    product(),
    product({
      id: 'p2',
      slug: 'forge',
      variants: [
        { id: 'v2', sku: 'FORGE', name: 'Forge', price: null, stockPolicy: 'unlimited', stockQty: 0, active: true },
      ],
    }),
    product({
      id: 'p3',
      slug: 'rec',
      variants: [
        { id: 'v3', sku: 'REC', name: 'Rec', price: usd(2500), stockPolicy: 'finite', stockQty: 1, active: true },
      ],
    }),
  ];

  const cart = pricing.priceCart({
    products,
    currency: 'USD',
    lines: [
      { variantId: 'v1', quantity: 2 },
      { variantId: 'v2', quantity: 1 },
      { variantId: 'v3', quantity: 5 },
      { variantId: 'missing', quantity: 1 },
      { variantId: 'v1', quantity: 0 },
    ],
  });

  assert.equal(cart.lines.length, 1);
  assert.equal(cart.lines[0].lineTotal.amountMinor, 9800);
  assert.equal(cart.subtotal.amountMinor, 9800);
  assert.equal(cart.total.amountMinor, 9800);
  const codes = cart.issues.map((issue) => issue.code).sort();
  assert.deepEqual(codes, ['out-of-stock', 'quantity-invalid', 'unknown-item', 'unpriced-item']);
});

test('coupons are validated and can never exceed the subtotal', () => {
  const percent = { code: 'SAVE10', kind: 'percent', value: 1000, currency: 'USD', active: true, minSubtotalMinor: 0, expiresAt: null, maxRedemptions: null, redeemed: 0 };
  assert.equal(pricing.couponDiscount(10000, percent, 'USD').discountMinor, 1000);

  const fixedBig = { ...percent, code: 'BIG', kind: 'fixed', value: 999999 };
  assert.equal(pricing.couponDiscount(10000, fixedBig, 'USD').discountMinor, 10000);

  const expired = { ...percent, code: 'OLD', expiresAt: '2000-01-01T00:00:00.000Z' };
  const result = pricing.couponDiscount(10000, expired, 'USD');
  assert.equal(result.ok, false);
  assert.equal(result.issue.code, 'coupon-invalid');

  const minSpend = { ...percent, code: 'MIN', minSubtotalMinor: 50000 };
  assert.equal(pricing.couponDiscount(10000, minSpend, 'USD').ok, false);

  const capped = { ...percent, code: 'MAX', maxRedemptions: 2, redeemed: 2 };
  assert.equal(pricing.couponDiscount(10000, capped, 'USD').ok, false);
});

test('priceCart applies a coupon and shipping, and rejects an invalid shipping method', () => {
  const coupon = { code: 'SAVE10', kind: 'percent', value: 1000, currency: 'USD', active: true, minSubtotalMinor: 0, expiresAt: null, maxRedemptions: null, redeemed: 0 };
  const shippingMethods = [
    { id: 'std', name: 'Standard', price: usd(500), active: true },
    { id: 'off', name: 'Disabled', price: usd(0), active: false },
  ];

  const priced = pricing.priceCart({
    products: [product()],
    currency: 'USD',
    lines: [{ variantId: 'v1', quantity: 1 }],
    coupon,
    shippingMethods,
    shippingMethodId: 'std',
  });
  assert.equal(priced.subtotal.amountMinor, 4900);
  assert.equal(priced.discount.amountMinor, 490);
  assert.equal(priced.shipping.amountMinor, 500);
  assert.equal(priced.total.amountMinor, 4910);
  assert.equal(priced.couponCode, 'SAVE10');

  const bad = pricing.priceCart({
    products: [product()],
    currency: 'USD',
    lines: [{ variantId: 'v1', quantity: 1 }],
    shippingMethods,
    shippingMethodId: 'off',
  });
  assert.equal(bad.issues.some((issue) => issue.code === 'shipping-invalid'), true);
  assert.equal(bad.total.amountMinor, 4900);
});

// --------------------------------------------------------------- payments

test('no payment provider means checkout fails closed and creates no order', async () => {
  assert.equal(payments.resolvePaymentProvider({}), null);
  const start = await payments.beginPayment({ provider: null, order: {} });
  assert.equal(start.kind, 'error');
  assert.equal(start.code, 'payments-not-configured');
});

test('the offline provider reserves an order but never marks it paid', async () => {
  const provider = payments.resolvePaymentProvider({ KNOUX_STORE_OFFLINE_PAYMENTS: '1' });
  assert.equal(provider.id, 'offline');
  const start = await payments.beginPayment({ provider, order: {} });
  assert.equal(start.kind, 'offline');
  assert.equal(start.orderStatus, 'awaiting_payment');
  assert.equal(start.paymentStatus, 'pending');
  assert.notEqual(start.paymentStatus, 'succeeded');
});

test('stripe is selected only with a key and a public url, and a failure is reported not faked', async () => {
  assert.equal(payments.resolvePaymentProvider({ STRIPE_SECRET_KEY: 'sk_test_x' }), null);
  const provider = payments.resolvePaymentProvider({ STRIPE_SECRET_KEY: 'sk_test_x', KNOUX_STORE_PUBLIC_URL: 'https://knoux.store' });
  assert.equal(provider.id, 'stripe');

  const failing = async () => ({ ok: false, json: async () => ({ error: { message: 'card declined' } }) });
  const order = {
    reference: 'KX-240101-ABCDEF',
    email: 'a@b.co',
    currency: 'USD',
    items: [{ quantity: 1, name: 'One', unitPrice: usd(100) }],
  };
  const start = await payments.beginPayment({
    provider,
    order,
    fetchImpl: failing,
    env: { STRIPE_SECRET_KEY: 'sk_test_x', KNOUX_STORE_PUBLIC_URL: 'https://knoux.store' },
  });
  assert.equal(start.kind, 'error');
  assert.equal(start.code, 'payment-provider-error');
});

// -------------------------------------------------------------- reference

test('order references and idempotency keys are constrained', () => {
  const ref = reference.createOrderReference(() => 0.5, new Date('2026-12-02T00:00:00Z'));
  assert.match(ref, /^KX-261202-[A-Z2-9]{6}$/);
  assert.equal(reference.isOrderReference(ref), true);
  assert.equal(reference.isOrderReference('KX-bad'), false);

  assert.equal(reference.normalizeIdempotencyKey('cart-abc-123456'), 'cart-abc-123456');
  assert.equal(reference.normalizeIdempotencyKey('short'), null);
  assert.equal(reference.normalizeIdempotencyKey('has space here'), null);
  assert.equal(reference.normalizeIdempotencyKey(42), null);
});

// ------------------------------------------------------------- request parsing

const request = await import('../src/lib/commerce/request.ts');

test('cart lines accept only whole quantities for known shapes', () => {
  assert.deepEqual(request.parseCartLines([{ variantId: 'v1', quantity: 2 }]), [{ variantId: 'v1', quantity: 2 }]);
  assert.equal(request.parseCartLines([]), null);
  assert.equal(request.parseCartLines([{ variantId: 'v1', quantity: 0 }]), null);
  assert.equal(request.parseCartLines([{ variantId: 'v1', quantity: 2.5 }]), null);
  assert.equal(request.parseCartLines([{ variantId: 'v1', quantity: '2' }]), null);
  assert.equal(request.parseCartLines([{ variantId: '', quantity: 1 }]), null);
  assert.equal(request.parseCartLines([{ variantId: 'v1', quantity: 100 }]), null);
});

test('checkout requests require an address, items and an idempotency key', () => {
  const base = {
    idempotencyKey: 'cart-abc-123456',
    email: 'a@b.co',
    lines: [{ variantId: 'v1', quantity: 1 }],
    shippingAddress: { name: 'A', line1: '1 Road', city: 'Cairo', country: 'EG' },
  };
  assert.ok(request.parseCheckoutRequest(base));
  assert.equal(request.parseCheckoutRequest({ ...base, email: '' }), null);
  assert.equal(request.parseCheckoutRequest({ ...base, shippingAddress: { name: 'A' } }), null);
  assert.equal(request.parseCheckoutRequest({ ...base, lines: [] }), null);
});

test('operator product and variant writes reject malformed data', () => {
  const product = { id: 'p1', slug: 'p1', kind: 'software', name: 'P', status: 'active', sortOrder: 1 };
  assert.ok(request.parseProductWrite(product));
  assert.equal(request.parseProductWrite({ ...product, kind: 'nope' }), null);
  assert.equal(request.parseProductWrite({ ...product, status: 'nope' }), null);

  assert.ok(request.parseVariantWrite({ id: 'v1', sku: 'S', name: 'N', stockPolicy: 'unlimited' }, 'p1'));
  assert.ok(request.parseVariantWrite({ id: 'v1', sku: 'S', name: 'N', stockPolicy: 'finite', stockQty: 4 }, 'p1'));
  assert.equal(request.parseVariantWrite({ id: 'v1', sku: 'S', name: 'N', stockPolicy: 'ultimate' }, 'p1'), null);
  assert.equal(request.parseVariantWrite({ id: 'v1', sku: 'S', name: 'N', stockPolicy: 'finite', priceMinor: -1 }, 'p1'), null);
  assert.equal(request.parseVariantWrite({ id: 'v1', sku: 'S', name: 'N', stockPolicy: 'finite', priceMinor: 100 }, 'p1'), null);
  assert.equal(
    request.parseVariantWrite({ id: 'v1', sku: 'S', name: 'N', stockPolicy: 'finite', priceMinor: 100, currency: 'USD' }, 'p1').priceMinor,
    100,
  );
});

test('order patches accept only the three known actions', () => {
  assert.deepEqual(request.parseOrderPatch({ action: 'status', status: 'paid' }), { action: 'status', status: 'paid' });
  assert.equal(request.parseOrderPatch({ action: 'status', status: 'bogus' }), null);
  assert.equal(request.parseOrderPatch({ action: 'confirm-payment' }).action, 'confirm-payment');
  assert.equal(request.parseOrderPatch({ action: 'adjust-stock', variantId: 'v1', delta: 5 }).action, 'adjust-stock');
  assert.equal(request.parseOrderPatch({ action: 'adjust-stock', variantId: 'v1', delta: 5.5 }), null);
  assert.equal(request.parseOrderPatch({ action: 'drop-table' }), null);
});
