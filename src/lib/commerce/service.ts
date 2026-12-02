import 'server-only';

import { priceCart } from './pricing';
import { storeCurrency } from './catalog';
import { beginPayment, resolvePaymentProvider } from './payments';
import { createOrderReference, normalizeIdempotencyKey } from './reference';
import {
  createOrder,
  getOrderById,
  loadCatalog,
  loadCoupon,
  loadShippingMethods,
  setOrderPaymentProvider,
} from './repository';
import type {
  CheckoutRequest,
  OrderRecord,
  PaymentStart,
  PricedCart,
  PricingIssue,
  RequestedLine,
} from './types';

/**
 * Checkout orchestration.
 *
 * The order of operations is deliberate and load-bearing:
 *
 *   1. A payment provider must be configured, or the checkout refuses before
 *      anything is written. There is no path that creates an order the store
 *      cannot collect payment for.
 *   2. The cart is priced from the server's catalog, never from the request.
 *   3. Payment is started *before* the order row is created, so a provider that
 *      is unreachable produces an error and no order — instead of an order that
 *      needs stock released because payment never began.
 *
 * The database function `knoux_store_create_order` is idempotent on the
 * client's key, so a double submit resolves to one order, and the stock
 * reservation is atomic with the insert.
 */

const EMAIL_MAX = 254;

/**
 * A deliberately simple email check.
 *
 * A single regular expression with adjacent `+` quantifiers over overlapping
 * character classes can backtrack super-linearly; this checks the shape — one
 * `@`, a non-empty local part, a dotted domain, no whitespace — instead. Real
 * deliverability is proven by delivering mail, not by a pattern.
 */
function looksLikeEmail(value: string): boolean {
  if (value.length < 5 || value.length > EMAIL_MAX) return false;
  if (/\s/.test(value)) return false;
  const at = value.indexOf('@');
  if (at <= 0 || at !== value.lastIndexOf('@') || at === value.length - 1) return false;
  const domain = value.slice(at + 1);
  const dot = domain.indexOf('.');
  return dot > 0 && dot < domain.length - 1 && !domain.startsWith('.') && !domain.endsWith('.');
}

export type QuoteInput = {
  lines: readonly RequestedLine[];
  couponCode?: string | null;
  shippingMethodId?: string | null;
  env?: Record<string, string | undefined>;
};

export async function quoteCart(input: QuoteInput): Promise<PricedCart> {
  const env = input.env ?? process.env;
  const currency = storeCurrency(env);
  const [products, shippingMethods] = await Promise.all([loadCatalog(), loadShippingMethods()]);
  const coupon = input.couponCode ? await loadCoupon(input.couponCode) : null;
  return priceCart({
    products,
    lines: input.lines,
    currency,
    coupon,
    shippingMethods,
    shippingMethodId: input.shippingMethodId,
  });
}

export type CheckoutSuccess = { ok: true; order: OrderRecord; payment: PaymentStart };
export type CheckoutFailure = {
  ok: false;
  code: string;
  message: string;
  issues?: readonly PricingIssue[];
};
export type CheckoutResult = CheckoutSuccess | CheckoutFailure;

export async function placeOrder(
  request: CheckoutRequest,
  options: { env?: Record<string, string | undefined>; fetchImpl?: typeof fetch } = {},
): Promise<CheckoutResult> {
  const env = options.env ?? process.env;
  const email = request.email?.trim().toLowerCase() ?? '';
  if (!looksLikeEmail(email)) {
    return { ok: false, code: 'invalid-email', message: 'A valid email address is required to place an order.' };
  }

  const idempotencyKey = normalizeIdempotencyKey(request.idempotencyKey);
  if (!idempotencyKey) {
    return { ok: false, code: 'invalid-idempotency-key', message: 'Checkout must carry a valid idempotency key.' };
  }

  const address = request.shippingAddress;
  if (!address?.name?.trim() || !address?.line1?.trim() || !address?.city?.trim() || !address?.country?.trim()) {
    return { ok: false, code: 'invalid-address', message: 'A name, address, city and country are required for delivery.' };
  }

  if (!Array.isArray(request.lines) || request.lines.length === 0) {
    return { ok: false, code: 'empty-cart', message: 'There is nothing in this order.' };
  }

  const provider = resolvePaymentProvider(env);
  if (!provider) {
    return {
      ok: false,
      code: 'payments-not-configured',
      message: 'Online payment is not configured on this deployment, so no order was created.',
    };
  }

  const currency = storeCurrency(env);
  const [products, shippingMethods] = await Promise.all([loadCatalog(), loadShippingMethods()]);
  const coupon = request.couponCode ? await loadCoupon(request.couponCode) : null;
  const cart = priceCart({
    products,
    lines: request.lines,
    currency,
    coupon,
    shippingMethods,
    shippingMethodId: request.shippingMethodId,
  });

  if (!cart.lines.length) {
    return { ok: false, code: 'empty-cart', message: 'None of the requested items can be ordered.', issues: cart.issues };
  }
  if (cart.issues.length) {
    return { ok: false, code: 'cart-unavailable', message: 'Some items could not be ordered as requested.', issues: cart.issues };
  }

  const reference = createOrderReference();
  const now = new Date().toISOString();
  const draft: OrderRecord = {
    id: 'draft',
    reference,
    status: 'pending',
    paymentStatus: 'unpaid',
    paymentProvider: null,
    currency,
    email,
    customerId: null,
    subtotal: cart.subtotal,
    discount: cart.discount,
    shipping: cart.shipping,
    total: cart.total,
    couponCode: cart.couponCode,
    shippingMethodId: cart.shippingMethodId,
    shippingAddress: address,
    items: cart.lines,
    createdAt: now,
    updatedAt: now,
  };

  const payment = await beginPayment({
    provider,
    order: draft,
    env,
    fetchImpl: options.fetchImpl,
    idempotencyKey,
  });
  if (payment.kind === 'error') {
    return { ok: false, code: payment.code, message: payment.message, issues: cart.issues };
  }

  const orderId = await createOrder({
    idempotencyKey,
    reference,
    email,
    currency,
    items: cart.lines.map((line) => ({
      variantId: line.variantId,
      productId: line.productId,
      productSlug: line.productSlug,
      name: line.name,
      sku: line.sku,
      quantity: line.quantity,
      unitPriceMinor: line.unitPrice.amountMinor,
      lineTotalMinor: line.lineTotal.amountMinor,
    })),
    subtotalMinor: cart.subtotal.amountMinor,
    discountMinor: cart.discount.amountMinor,
    shippingMinor: cart.shipping.amountMinor,
    totalMinor: cart.total.amountMinor,
    couponCode: cart.couponCode,
    shippingMethodId: cart.shippingMethodId,
    shippingAddress: address,
    note: typeof request.note === 'string' ? request.note.slice(0, 1000) : null,
  });

  await setOrderPaymentProvider(
    orderId,
    provider.id,
    payment.kind === 'redirect' ? payment.providerRef : null,
  );

  const order = await getOrderById(orderId);
  if (!order) {
    return { ok: false, code: 'order-persistence-failed', message: 'The order was created but could not be read back.' };
  }
  return { ok: true, order, payment };
}
