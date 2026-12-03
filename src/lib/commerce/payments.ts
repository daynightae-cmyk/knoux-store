import type { OrderRecord, PaymentStart } from './types';

/**
 * Payment providers.
 *
 * Two rules shape everything here:
 *
 *  1. The store never reports a payment as successful. `beginPayment` can
 *     create a pending order or hand back a redirect URL; only a verified
 *     provider webhook (later) or an operator's explicit confirmation may move
 *     an order to `paid`. "The customer reached the payment page" is not "the
 *     customer paid", and conflating the two is how a store ships goods it was
 *     never paid for.
 *
 *  2. A provider that is not configured is not silently replaced by a fake
 *     one. With no provider enabled, checkout fails closed with an explicit
 *     `payments-not-configured` error and no order is created.
 */

export type PaymentProviderId = 'offline' | 'stripe';

export type PaymentProvider = {
  id: PaymentProviderId;
  label: string;
  /** True when the customer is sent to the provider's own hosted page. */
  redirect: boolean;
  /** Environment variables that must all be present for the provider to be live. */
  envKeys: readonly string[];
};

export const PAYMENT_PROVIDERS: readonly PaymentProvider[] = [
  {
    id: 'offline',
    label: 'Invoice / bank transfer',
    redirect: false,
    // Offline settlement is a real, operator-confirmed method, but it is only
    // offered when the owner has explicitly enabled invoice checkout.
    envKeys: ['KNOUX_STORE_OFFLINE_PAYMENTS'],
  },
  {
    id: 'stripe',
    label: 'Card (Stripe Checkout)',
    redirect: true,
    envKeys: ['STRIPE_SECRET_KEY', 'KNOUX_STORE_PUBLIC_URL'],
  },
];

function providerConfigured(id: PaymentProviderId, env: Record<string, string | undefined>): boolean {
  const provider = PAYMENT_PROVIDERS.find((candidate) => candidate.id === id);
  if (!provider) return false;
  if (id === 'offline') return env.KNOUX_STORE_OFFLINE_PAYMENTS === '1';
  return provider.envKeys.every((key) => Boolean(env[key]?.trim()));
}

/**
 * The single active provider, or null.
 *
 * At most one provider is active at a time so the checkout has no ambiguous
 * branch and the store reports exactly how payment is collected. Stripe wins
 * when both are configured, because card payment is the stronger flow.
 */
export function resolvePaymentProvider(
  env: Record<string, string | undefined> = process.env,
): PaymentProvider | null {
  if (providerConfigured('stripe', env)) return PAYMENT_PROVIDERS.find((p) => p.id === 'stripe')!;
  if (providerConfigured('offline', env)) return PAYMENT_PROVIDERS.find((p) => p.id === 'offline')!;
  return null;
}

const NOT_CONFIGURED: PaymentStart = {
  kind: 'error',
  code: 'payments-not-configured',
  message:
    'Online payment is not configured on this deployment, so no order was created. Enable invoice checkout or add a card provider, then retry.',
};

export type BeginPaymentInput = {
  provider: PaymentProvider | null;
  order: OrderRecord;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  /** Forwarded to the provider so a retried checkout does not create two sessions. */
  idempotencyKey?: string;
};

/**
 * Start collecting payment for an order that has already been priced and
 * persisted in a pending state. Returns a `PaymentStart` that never claims
 * success.
 */
export async function beginPayment(input: BeginPaymentInput): Promise<PaymentStart> {
  const env = input.env ?? process.env;
  if (!input.provider) return NOT_CONFIGURED;

  if (input.provider.id === 'offline') {
    return {
      kind: 'offline',
      orderStatus: 'awaiting_payment',
      paymentStatus: 'pending',
      instructions:
        'Your order is reserved. Complete the bank transfer or settle the invoice, then an operator confirms it and the order is processed. Nothing is charged automatically.',
    };
  }

  return beginStripePayment(input.order, env, input.fetchImpl ?? fetch, input.idempotencyKey);
}

/**
 * Create a Stripe Checkout Session.
 *
 * Stripe receives the integer minor-unit amounts the server already decided;
 * no price is taken from the browser. The success and cancel URLs are built
 * from `KNOUX_STORE_PUBLIC_URL` — server configuration only — so a request
 * cannot redirect the customer to another origin after payment.
 *
 * This path is unreachable without `STRIPE_SECRET_KEY`, so it is exercised
 * only by a deployment that has configured it; it is marked
 * IMPLEMENTED-NOT-VERIFIED in the delivery report until a key exists to run it.
 */
async function beginStripePayment(
  order: OrderRecord,
  env: Record<string, string | undefined>,
  fetchImpl: typeof fetch,
  idempotencyKey?: string,
): Promise<PaymentStart> {
  const key = env.STRIPE_SECRET_KEY?.trim();
  const publicUrl = env.KNOUX_STORE_PUBLIC_URL?.trim();
  if (!key || !publicUrl) return NOT_CONFIGURED;

  const body = new URLSearchParams();
  body.set('mode', 'payment');
  body.set('success_url', `${publicUrl.replace(/\/$/, '')}/store/order/${order.reference}?paid=1`);
  body.set('cancel_url', `${publicUrl.replace(/\/$/, '')}/store/order/${order.reference}?paid=0`);
  body.set('client_reference_id', order.reference);
  body.set('customer_email', order.email);
  // The reference is echoed on the payment intent as well, so a
  // payment_intent.* event can still be matched to its order.
  body.set('metadata[knoux_reference]', order.reference);
  body.set('payment_intent_data[metadata][knoux_reference]', order.reference);
  order.items.forEach((item, index) => {
    body.set(`line_items[${index}][quantity]`, String(item.quantity));
    body.set(`line_items[${index}][price_data][currency]`, order.currency.toLowerCase());
    body.set(`line_items[${index}][price_data][unit_amount]`, String(item.unitPrice.amountMinor));
    body.set(`line_items[${index}][price_data][product_data][name]`, item.name);
  });

  try {
    const response = await fetchImpl('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        'content-type': 'application/x-www-form-urlencoded',
        ...(idempotencyKey ? { 'idempotency-key': idempotencyKey } : {}),
      },
      body,
      signal: AbortSignal.timeout(15_000),
      cache: 'no-store',
    });
    const payload = (await response.json().catch(() => null)) as
      | { id?: string; url?: string; error?: { message?: string } }
      | null;
    if (!response.ok || !payload?.url || !payload.id) {
      return {
        kind: 'error',
        code: 'payment-provider-error',
        message: payload?.error?.message ?? 'The card provider did not accept this order.',
      };
    }
    return { kind: 'redirect', url: payload.url, providerRef: payload.id };
  } catch {
    return {
      kind: 'error',
      code: 'payment-provider-unreachable',
      message: 'The card provider could not be reached. No order was charged.',
    };
  }
}
