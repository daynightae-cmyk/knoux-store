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
  setOrderStatus,
} from './repository';
import type {
  CheckoutRequest,
  OrderRecord,
  OrderStatus,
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
 *   3. The order — and its stock reservation — is written *before* payment is
 *      started, so a verified webhook can always find the order it settles,
 *      and a provider that fails to start cancels the order, which releases
 *      stock exactly once.
 *   4. The database function `knoux_store_create_order_v2` is idempotent on the
 *      client's key and reports whether it created or replayed the row. A
 *      replay of a settled order never starts payment; a replay of a cancelled
 *      order is refused; a replay of an unpaid order resumes the same payment
 *      with the same provider idempotency key.
 *
 * The stock and coupon reservations are atomic with the insert, so a double
 * submit resolves to one order and two concurrent last-seat checkouts cannot
 * both pass.
 */

const EMAIL_MAX = 254;

/**
 * States in which money has already been collected (or returned) and a new
 * payment attempt is forbidden. `cancelled` is deliberately not settled: a
 * cancelled order holds no payment, and a replay must not try to revive it.
 */
const SETTLED_STATUSES: readonly OrderStatus[] = ['paid', 'processing', 'fulfilled', 'refunded'];

function isSettled(order: OrderRecord): boolean {
  return (
    SETTLED_STATUSES.includes(order.status) ||
    order.paymentStatus === 'succeeded' ||
    order.paymentStatus === 'refunded'
  );
}

/**
 * Describe a replayed order without offering a way to pay it again.
 *
 * This is the only payment result a settled replay may produce. It carries the
 * order's real state, not an optimistic one.
 */
function existingPayment(order: OrderRecord): PaymentStart {
  const state =
    order.status === 'refunded' || order.paymentStatus === 'refunded'
      ? 'refunded'
      : order.status === 'fulfilled'
        ? 'fulfilled'
        : order.status === 'processing'
          ? 'being processed'
          : 'paid';
  return {
    kind: 'existing',
    orderStatus: order.status,
    paymentStatus: order.paymentStatus,
    instructions: `This order already exists and is ${state}. No second payment was started. Keep reference ${order.reference} for your records.`,
  };
}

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
  const created = await createOrder({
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

  // The order — and its stock reservation — exists before any payment is
  // started. A verified webhook can therefore always find the order it settles,
  // and a provider that fails to start cancels the order, which releases stock
  // exactly once.
  const draft = await getOrderById(created.id);
  if (!draft) {
    return { ok: false, code: 'order-persistence-failed', message: 'The order was created but could not be read back.' };
  }

  if (!created.created) {
    // This key already owns an order. A replay must never collect a second
    // payment for a settled order, and must never pretend that a cancelled
    // order can still be paid.
    if (isSettled(draft)) {
      return { ok: true, order: draft, payment: existingPayment(draft) };
    }
    if (draft.status === 'cancelled') {
      return {
        ok: false,
        code: 'order-cancelled',
        message:
          'The previous attempt with this checkout was cancelled before any payment completed and its stock was released. Start a new checkout.',
      };
    }
    // The order is still unpaid, so resuming is the correct action. The same
    // idempotency key is forwarded to the provider, which makes a retried card
    // session the original session rather than a second charge.
  }

  const payment = await beginPayment({
    provider,
    order: draft,
    env,
    fetchImpl: options.fetchImpl,
    idempotencyKey,
  });
  if (payment.kind === 'error') {
    // Only an order this request created may be cancelled here. A replayed
    // order may already have a live payment session; cancelling it would
    // release stock that session still needs.
    if (created.created) await setOrderStatus(created.id, 'cancelled');
    return { ok: false, code: payment.code, message: payment.message, issues: cart.issues };
  }

  await setOrderPaymentProvider(
    created.id,
    provider.id,
    payment.kind === 'redirect' ? payment.providerRef : null,
  );

  const order = await getOrderById(created.id);
  if (!order) {
    return { ok: false, code: 'order-persistence-failed', message: 'The order was created but could not be read back.' };
  }

  // A webhook can settle an order while its session is being created. Report
  // the settled state rather than a payment prompt for money already collected.
  if (isSettled(order)) return { ok: true, order, payment: existingPayment(order) };
  return { ok: true, order, payment };
}
