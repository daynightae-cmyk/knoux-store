import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

/**
 * The commerce migration's guarantees are SQL guarantees: an UPDATE guard, a
 * conditional increment and an insert-once unique key. A TypeScript unit test
 * cannot prove them, so these run the real migration in PGlite and call the
 * same functions the repository calls.
 */

const root = new URL('../', import.meta.url);
const migration = (name) => readFileSync(new URL(`supabase/migrations/${name}`, root), 'utf8');

async function database() {
  const db = new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  `);
  // PGlite ships without the pgcrypto extension; gen_random_uuid() is built in
  // on PostgreSQL 13+, which is the only function the foundation needs from it.
  await db.exec(migration('20260928171744_knoux_store_foundation.sql').replace('create extension if not exists pgcrypto;', ''));
  await db.exec(migration('20261202090000_knoux_store_commerce.sql'));
  await db.exec(migration('20261215190000_knoux_store_integrity.sql'));
  await db.exec(migration('20261213120000_free_ai_universe.sql'));
  await db.exec(`
    insert into public.knoux_store_products (id, slug, kind, name, status, source)
    values ('p1', 'knoux-one', 'software', 'KNOUX ONE', 'active', 'tests');
    insert into public.knoux_store_product_variants (id, product_id, sku, name, price_minor, currency, stock_policy, stock_qty, active)
    values ('v1', 'p1', 'ONE-STD', 'Standard', 4900, 'USD', 'finite', 5, true);
    insert into public.knoux_store_coupons (code, kind, value, currency, active, max_redemptions, redeemed)
    values ('LASTSEAT', 'percent', 1000, 'USD', true, 1, 0);

    insert into auth.users (id) values ('11111111-1111-4111-8111-111111111111');

    insert into public.knoux_free_catalog_providers (id, name, provider_type, hosting)
    values ('trial-provider', 'Trial Provider', 'DIRECT_INFERENCE', 'CLOUD');
    insert into public.knoux_free_offers (id, provider_id, classification, access_scope, trial_duration_days, trial_start_semantics)
    values ('trial-offer', 'trial-provider', 'TIME_LIMITED_TRIAL', 'MODEL_ACCESS', 14, 'ACTIVATION');
  `);
  return db;
}

const ITEMS = JSON.stringify([{
  variant_id: 'v1', product_id: 'p1', product_slug: 'knoux-one', name: 'KNOUX ONE', sku: 'ONE-STD',
  quantity: 1, unit_price_minor: 4900, line_total_minor: 4900,
}]);

async function createOrder(db, key, coupon = null) {
  return (await db.query(
    `select public.knoux_store_create_order_v2(
      $1, $2, 'buyer@example.com', 'USD', $3::jsonb,
      4900, 490, 0, 4410, $4, null, '{}'::jsonb, null
    ) as receipt`,
    [key, `KX-261215-${key.slice(-6).toUpperCase()}`, ITEMS, coupon],
  )).rows[0].receipt;
}

test('a settled order is never reset by a second payment attempt', async (t) => {
  const db = await database();
  t.after(() => db.close());

  const receipt = await createOrder(db, 'cart-settled-000001');
  assert.equal(receipt.created, true);

  await db.query(
    `select public.knoux_store_confirm_payment($1::uuid, 'stripe', 'pi_paid_1')`,
    [receipt.order_id],
  );
  // The guard's answer: the order is settled, so the write is a no-op that
  // returns the settled status. This is what stops a replay from turning a paid
  // order back into `awaiting_payment`.
  const status = (await db.query(
    `select public.knoux_store_set_payment_provider($1::uuid, 'other', 'pi_second') as status`,
    [receipt.order_id],
  )).rows[0].status;
  assert.equal(status, 'paid');

  const order = (await db.query(
    'select status, payment_status, payment_provider, payment_ref from public.knoux_store_orders where id = $1::uuid',
    [receipt.order_id],
  )).rows[0];
  assert.deepEqual(order, {
    status: 'paid',
    payment_status: 'succeeded',
    payment_provider: 'stripe',
    payment_ref: 'pi_paid_1',
  });

  const events = (await db.query(
    `select count(*)::int as n from public.knoux_store_order_events where order_id = $1::uuid and type = 'payment_started'`,
    [receipt.order_id],
  )).rows[0].n;
  assert.equal(events, 0, 'a refused second attempt records no payment_started event');

  // Replaying the same idempotency key reports the existing order and creates
  // nothing new; the caller must not start a payment for `created: false`.
  const replay = await createOrder(db, 'cart-settled-000001');
  assert.deepEqual(replay, { order_id: receipt.order_id, created: false });
  assert.equal((await db.query('select count(*)::int as n from public.knoux_store_orders')).rows[0].n, 1);
});

test('the last coupon seat is granted once, and the losing order does not exist', async (t) => {
  const db = await database();
  t.after(() => db.close());

  const first = await createOrder(db, 'cart-coupon-000001', 'LASTSEAT');
  assert.equal(first.created, true);
  assert.equal((await db.query(`select redeemed from public.knoux_store_coupons where code = 'LASTSEAT'`)).rows[0].redeemed, 1);

  await assert.rejects(
    createOrder(db, 'cart-coupon-000002', 'LASTSEAT'),
    /coupon_unavailable/,
  );
  assert.equal((await db.query('select count(*)::int as n from public.knoux_store_orders')).rows[0].n, 1);
  assert.equal((await db.query(`select redeemed from public.knoux_store_coupons where code = 'LASTSEAT'`)).rows[0].redeemed, 1);

  // The failed order reserved a seat before the coupon check, and the whole
  // function rolled back: stock is still 4 (five minus the one paid order), not 3.
  assert.equal((await db.query(`select stock_qty from public.knoux_store_product_variants where id = 'v1'`)).rows[0].stock_qty, 4);
});

test('trial activation is insert-once and returns the original timestamp', async (t) => {
  const db = await database();
  t.after(() => db.close());

  const first = (await db.query(
    `select public.knoux_free_trial_activate_once('11111111-1111-4111-8111-111111111111', 'trial-offer', '2026-12-01T00:00:00Z') as row`,
  )).rows[0].row;
  const second = (await db.query(
    `select public.knoux_free_trial_activate_once('11111111-1111-4111-8111-111111111111', 'trial-offer', '2026-12-15T00:00:00Z') as row`,
  )).rows[0].row;

  assert.equal(new Date(first.activated_at).toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(new Date(second.activated_at).toISOString(), new Date(first.activated_at).toISOString(), 'a replay never restarts the clock');
  assert.equal((await db.query('select count(*)::int as n from public.knoux_user_trial_activations')).rows[0].n, 1);
});

test('product and variant writes commit together or not at all', async (t) => {
  const db = await database();
  t.after(() => db.close());

  const product = JSON.stringify({
    id: 'p-atomic', slug: 'atomic', kind: 'software', name: 'Atomic', status: 'active', source: 'tests', sort_order: 0,
  });
  const badVariants = JSON.stringify([
    { id: 'v-atomic', sku: 'ATOMIC', name: 'Atomic', price_minor: 100, currency: 'USD', stock_policy: 'finite', stock_qty: -1, active: true, sort_order: 0 },
  ]);

  await assert.rejects(
    db.query('select public.knoux_store_upsert_product_with_variants($1::jsonb, $2::jsonb)', [product, badVariants]),
    /check constraint|violates/i,
  );
  assert.equal((await db.query(`select count(*)::int as n from public.knoux_store_products where id = 'p-atomic'`)).rows[0].n, 0);
  assert.equal((await db.query(`select count(*)::int as n from public.knoux_store_product_variants where id = 'v-atomic'`)).rows[0].n, 0);
});

test('order state by key exposes reconciliation fields and no buyer data', async (t) => {
  const db = await database();
  t.after(() => db.close());

  const _receipt = await createOrder(db, 'cart-lookup-000001');
  const state = (await db.query(
    `select public.knoux_store_order_state_by_key('cart-lookup-000001') as state`,
  )).rows[0].state;

  assert.equal(state.reference, 'KX-261215-000001');
  assert.equal(state.status, 'pending');
  assert.equal(state.payment_status, 'unpaid');
  assert.equal(state.total_minor, 4410);
  assert.equal(state.email, undefined);
  assert.equal(state.shipping_address, undefined);
});
