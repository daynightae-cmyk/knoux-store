# KNOuX Store — Commerce (M06)

Status date: 2026-12-02. Canonical checkout: `K:\Knoux Projects\KNOuX Store\Base`.

## What this covers

The real storefront: catalog, server-priced cart, checkout, orders, stock, and
the operator back office that is the only management path for real product data.
It does **not** invent products, prices, stock, ratings or images. Where a value
does not exist, the store says so — an unpublished catalog, "request pricing",
or a checkout that refuses.

## Where it lives

- Domain (pure, tested): `src/lib/commerce/money.ts`, `pricing.ts`, `payments.ts`,
  `catalog.ts`, `request.ts`, `reference.ts`, `types.ts`.
- Persistence + orchestration (server-only): `src/lib/commerce/repository.ts`,
  `service.ts`, `admin-guard.ts`.
- Database: `supabase/migrations/20261202090000_knoux_store_commerce.sql`.
- Public API: `src/app/api/store/{catalog,quote,checkout,orders}`.
- Payment webhook: `src/app/api/store/webhooks/stripe` +
  `src/lib/commerce/stripe-webhook.ts` (HMAC verification, event parsing,
  settlement mapping).
- Operator API: `src/app/api/commerce/{products,orders}`.
- UI: `/store` (`src/components/store/StoreFront.tsx`), `/store/admin`
  (`StoreAdmin.tsx`).
- Tests: `tests/commerce.test.mjs` (unit), `e2e/store.spec.ts` (browser).

## Verified in this repository

- `npx tsc --noEmit`, `eslint`, `npm run build`: clean; `/store` and
  `/store/admin` are static.
- `npm test`: 1232 pass, including 16 commerce tests (money rounding, pricing
  refusals, coupon caps, fail-closed payments, references, request parsing).
- `npm run audit:css-integrity` PASS (68 emitted documents);
  `npm run audit:assets` PASS.
- `e2e/store.spec.ts`: the storefront shows no fabricated product; the back
  office refuses an anonymous caller; checkout returns `409
  payments-not-configured` and produces no order.

## Guarantees encoded in the code

- **Prices are server-only.** The browser sends variant ids and quantities; the
  server recomputes every line and total. A tampered client cannot set a price.
- **Payments never self-report success.** `beginPayment` returns a pending
  offline order or a provider redirect; only an operator confirmation (or a
  future verified webhook) settles an order.
- **Checkout fails closed.** With no provider configured, `placeOrder` returns
  `payments-not-configured` and writes nothing.
- **One order per key.** `knoux_store_create_order` is idempotent on the
  client's idempotency key and reserves finite stock atomically; cancellation
  releases it exactly once.
- **The order exists before payment starts.** Checkout writes the order (and
  reserves stock) first, then starts the provider; a provider failure cancels
  the order and releases stock. A verified webhook therefore always finds its
  order.
- **Webhooks are signed and deduplicated.** `Stripe-Signature` is verified with
  a constant-time HMAC and a replay window; only a paid checkout settles an
  order; a redelivered event id is a 200 no-op, and a failed processing attempt
  is un-recorded so Stripe's retry is honoured.

## Blockers (not fixed here)

1. **Database target is the production project.** The store runs against
   `cnkddxxhcfceokxzaaot`, confirmed on 2026-12-19 by the live production
   `/api/health` (`services.supabase=true`, `sources.supabase=environment`), the
   production CSP `connect-src`, the deployment `.env.local` host (host only),
   `src/lib/supabase/config.ts`, `src/lib/security/headers.ts` and
   `tests/supabase-target.test.mjs`. The previously recorded target and
   destination projects are retired and must not be configured, resumed,
   restored or billed.
2. **Payment provider still absent.** `KNOUX_STORE_OFFLINE_PAYMENTS`,
   `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are unset, so the honest
   state is a closed checkout.
3. **No real product data entered.** Products, prices and stock are entered by
   an operator; none is fabricated.

## Operator runbook

```bash
# 1. Apply any new migration to the production project; never link a retired
#    project.
npx supabase link --project-ref cnkddxxhcfceokxzaaot
npx supabase db push

# 2. Enable a payment method (choose one).
KNOUX_STORE_OFFLINE_PAYMENTS=1            # invoice / bank transfer
# or
STRIPE_SECRET_KEY=sk_live_...             # card via Stripe Checkout
STRIPE_WEBHOOK_SECRET=whsec_...           # signs /api/store/webhooks/stripe
KNOUX_STORE_PUBLIC_URL=https://knoux.store

# 3. Set the store currency (optional; defaults to USD).
KNOUX_STORE_CURRENCY=USD
```

Then sign in as an operator listed in `KNOUX_BUILD_OPERATOR_IDS`, open
`/store/admin`, and create the real products, variants, prices and stock.

## Explicit non-claims

- The store runtime target is `cnkddxxhcfceokxzaaot`; the store catalog is empty
  until an operator adds real products.
- No order has been placed against a real database.
- Stripe is IMPLEMENTED-NOT-VERIFIED (no key to run it).
- No shipping carrier, notification or customer-account order history is wired.
