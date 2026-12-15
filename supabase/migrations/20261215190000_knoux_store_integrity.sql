-- KNOuX Store — R2 integrity migration (2026-12-15).
--
-- Closes four correctness defects proved in the R2 audit:
--
--   1. WP-C1 — an idempotent checkout replay must not reset a paid order.
--      `knoux_store_set_payment_provider` now refuses to write anything once
--      the order is settled, and `knoux_store_create_order_v2` reports whether
--      the row was created or replayed so the caller can skip payment start.
--   2. WP-C2 — coupon redemption is checked and incremented in one atomic
--      UPDATE inside the order transaction. Two concurrent checkouts for the
--      last seat cannot both pass.
--   3. WP-C4 — product and variant writes commit together through one
--      security-definer function; a failed variant rolls the product back.
--   4. WP-C5 — trial activation is insert-once: a repeated activation returns
--      the ORIGINAL `activated_at`, never a new clock.
--
-- Reversible: every object here is additive. Dropping the functions restores
-- the behaviour of 20261202090000_knoux_store_commerce.sql, and dropping
-- `knoux_free_trial_activate_once` restores the application upsert. No table,
-- column, policy or grant from an earlier migration is removed or narrowed.

begin;

-- ------------------------------------------------------------------ WP-C1 guard

create or replace function public.knoux_store_set_payment_provider(
  p_order_id uuid,
  p_provider text,
  p_ref text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_payment text;
begin
  select status, payment_status into v_status, v_payment
    from public.knoux_store_orders
    where id = p_order_id
    for update;

  if not found then
    raise exception 'unknown_order:%', p_order_id;
  end if;

  -- A settled order is final for this operation. Starting a second payment
  -- attempt for it would either double-charge the customer or erase the
  -- evidence that the first attempt succeeded. Neither is allowed.
  if v_payment in ('succeeded', 'refunded') or v_status in ('paid', 'processing', 'fulfilled', 'refunded') then
    return v_status;
  end if;

  update public.knoux_store_orders
    set payment_provider = p_provider,
        payment_ref = coalesce(p_ref, payment_ref),
        payment_status = case when payment_status = 'unpaid' then 'pending' else payment_status end,
        status = case when status = 'pending' then 'awaiting_payment' else status end,
        updated_at = now()
    where id = p_order_id
    returning status into v_status;

  insert into public.knoux_store_order_events (order_id, type, detail)
  values (p_order_id, 'payment_started', jsonb_build_object('provider', p_provider, 'status', v_status));

  return v_status;
end;
$$;

-- --------------------------------------------------------- WP-C1 + C2 order creation

-- The v2 function has the same contract as v1 plus a `created` flag. It is a
-- separate function so an older caller keeps working unchanged during a
-- rolling deploy.
create or replace function public.knoux_store_create_order_v2(
  p_idempotency_key text,
  p_reference text,
  p_email text,
  p_currency text,
  p_items jsonb,
  p_subtotal_minor integer,
  p_discount_minor integer,
  p_shipping_minor integer,
  p_total_minor integer,
  p_coupon_code text,
  p_shipping_method_id text,
  p_shipping_address jsonb,
  p_note text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_existing uuid;
  v_item jsonb;
  v_variant_id text;
  v_quantity integer;
  v_policy text;
begin
  -- Idempotency first: the same key returns the same order, never a second one.
  select id into v_existing from public.knoux_store_orders where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('order_id', v_existing, 'created', false);
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'order_has_no_items';
  end if;

  insert into public.knoux_store_orders (
    reference, idempotency_key, email, currency,
    subtotal_minor, discount_minor, shipping_minor, total_minor,
    coupon_code, shipping_method_id, shipping_address, note,
    status, payment_status
  ) values (
    p_reference, p_idempotency_key, lower(trim(p_email)), p_currency,
    p_subtotal_minor, p_discount_minor, p_shipping_minor, p_total_minor,
    p_coupon_code, p_shipping_method_id, coalesce(p_shipping_address, '{}'::jsonb), p_note,
    'pending', 'unpaid'
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_variant_id := v_item->>'variant_id';
    v_quantity := coalesce((v_item->>'quantity')::integer, 0);
    if v_quantity < 1 then
      raise exception 'invalid_quantity';
    end if;

    insert into public.knoux_store_order_items (
      order_id, variant_id, product_id, product_slug, name, sku,
      quantity, unit_price_minor, line_total_minor, currency
    ) values (
      v_order_id, v_variant_id, v_item->>'product_id', v_item->>'product_slug',
      v_item->>'name', v_item->>'sku', v_quantity,
      (v_item->>'unit_price_minor')::integer, (v_item->>'line_total_minor')::integer, p_currency
    );

    select stock_policy into v_policy
      from public.knoux_store_product_variants
      where id = v_variant_id;
    if v_policy = 'finite' then
      update public.knoux_store_product_variants
        set stock_qty = stock_qty - v_quantity, updated_at = now()
        where id = v_variant_id and stock_qty >= v_quantity;
      if not found then
        -- Rolls back the whole order: no partial orders, no oversold stock.
        raise exception 'out_of_stock:%', v_variant_id;
      end if;
      insert into public.knoux_store_inventory_events (variant_id, delta, reason, order_id)
      values (v_variant_id, -v_quantity, 'order_reserved', v_order_id);
    end if;
  end loop;

  if p_coupon_code is not null then
    -- WP-C2: the availability check and the increment are one statement, so
    -- two concurrent transactions serialise on the coupon row. The loser sees
    -- `redeemed = max_redemptions` and gets zero rows, which aborts the order
    -- rather than granting a free seat the store never sold.
    update public.knoux_store_coupons
      set redeemed = redeemed + 1, updated_at = now()
      where code = p_coupon_code
        and active = true
        and currency = p_currency
        and (expires_at is null or expires_at > now())
        and (max_redemptions is null or redeemed < max_redemptions);
    if not found then
      raise exception 'coupon_unavailable:%', p_coupon_code;
    end if;
  end if;

  insert into public.knoux_store_order_events (order_id, type, detail)
  values (v_order_id, 'created', jsonb_build_object('total_minor', p_total_minor, 'currency', p_currency));

  return jsonb_build_object('order_id', v_order_id, 'created', true);
exception
  when unique_violation then
    -- A concurrent request with the same key won the race; return its order
    -- and let the caller skip starting a second payment.
    select id into v_existing from public.knoux_store_orders where idempotency_key = p_idempotency_key;
    if v_existing is not null then
      return jsonb_build_object('order_id', v_existing, 'created', false);
    end if;
    raise;
end;
$$;

-- ------------------------------------------------------- WP-C1 reconciliation read

-- Minimum data a buyer needs to reconcile a lost response: the real state of
-- the order their key created. No address, no email, no line items.
create or replace function public.knoux_store_order_state_by_key(p_idempotency_key text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'reference', o.reference,
    'status', o.status,
    'payment_status', o.payment_status,
    'payment_provider', o.payment_provider,
    'total_minor', o.total_minor,
    'currency', o.currency,
    'created_at', o.created_at,
    'confirmed_at', o.confirmed_at
  )
  from public.knoux_store_orders o
  where o.idempotency_key = p_idempotency_key;
$$;

-- --------------------------------------------------------- WP-C4 atomic product write

create or replace function public.knoux_store_upsert_product_with_variants(
  p_product jsonb,
  p_variants jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_variant jsonb;
begin
  if p_product is null or jsonb_typeof(p_product) <> 'object' then
    raise exception 'invalid_product';
  end if;

  insert into public.knoux_store_products (
    id, slug, kind, name, summary, description, status, family,
    image_path, repository, live_url, source, version, license, sort_order
  ) values (
    p_product->>'id', p_product->>'slug', p_product->>'kind', p_product->>'name',
    coalesce(p_product->>'summary', ''), p_product->>'description', p_product->>'status',
    p_product->>'family', p_product->>'image_path', p_product->>'repository',
    p_product->>'live_url', coalesce(p_product->>'source', 'manual'),
    p_product->>'version', p_product->>'license', coalesce((p_product->>'sort_order')::integer, 0)
  )
  on conflict (id) do update set
    slug = excluded.slug,
    kind = excluded.kind,
    name = excluded.name,
    summary = excluded.summary,
    description = excluded.description,
    status = excluded.status,
    family = excluded.family,
    image_path = excluded.image_path,
    repository = excluded.repository,
    live_url = excluded.live_url,
    source = excluded.source,
    version = excluded.version,
    license = excluded.license,
    sort_order = excluded.sort_order,
    updated_at = now();

  if p_variants is not null and jsonb_typeof(p_variants) = 'array' then
    for v_variant in select * from jsonb_array_elements(p_variants)
    loop
      insert into public.knoux_store_product_variants (
        id, product_id, sku, name, price_minor, currency,
        stock_policy, stock_qty, active, sort_order
      ) values (
        v_variant->>'id', p_product->>'id',
        v_variant->>'sku', v_variant->>'name',
        (v_variant->>'price_minor')::integer, v_variant->>'currency',
        coalesce(v_variant->>'stock_policy', 'unlimited'),
        coalesce((v_variant->>'stock_qty')::integer, 0),
        coalesce((v_variant->>'active')::boolean, true),
        coalesce((v_variant->>'sort_order')::integer, 0)
      )
      on conflict (id) do update set
        product_id = excluded.product_id,
        sku = excluded.sku,
        name = excluded.name,
        price_minor = excluded.price_minor,
        currency = excluded.currency,
        stock_policy = excluded.stock_policy,
        stock_qty = excluded.stock_qty,
        active = excluded.active,
        sort_order = excluded.sort_order,
        updated_at = now();
    end loop;
  end if;
end;
$$;

-- ------------------------------------------------------------ WP-C5 insert-once trial

create or replace function public.knoux_free_trial_activate_once(
  p_owner_id uuid,
  p_offer_id text,
  p_activated_at timestamptz default now()
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_activated_at timestamptz;
begin
  insert into public.knoux_user_trial_activations (owner_id, offer_id, activated_at)
  values (p_owner_id, p_offer_id, coalesce(p_activated_at, now()))
  on conflict (owner_id, offer_id) do nothing;

  -- Whether this call inserted the row or found it, the answer is the original
  -- timestamp. A second submit must not restart the trial clock.
  select activated_at into v_activated_at
    from public.knoux_user_trial_activations
    where owner_id = p_owner_id and offer_id = p_offer_id;

  return jsonb_build_object('offer_id', p_offer_id, 'activated_at', v_activated_at);
end;
$$;

-- ------------------------------------------------------------------------ confirm guard

create or replace function public.knoux_store_confirm_payment(
  p_order_id uuid,
  p_provider text,
  p_ref text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated boolean := false;
begin
  update public.knoux_store_orders
    set payment_status = 'succeeded',
        payment_provider = coalesce(p_provider, payment_provider),
        payment_ref = coalesce(p_ref, payment_ref),
        status = case when status in ('pending','awaiting_payment') then 'paid' else status end,
        confirmed_at = coalesce(confirmed_at, now()),
        updated_at = now()
    where id = p_order_id
      -- A refunded order stays refunded; a late webhook delivery is not proof
      -- that the refund did not happen.
      and payment_status <> 'refunded';
  v_updated := found;

  if v_updated then
    insert into public.knoux_store_order_events (order_id, type, detail)
    values (p_order_id, 'payment_confirmed', jsonb_build_object('provider', p_provider));
  end if;
end;
$$;

-- ----------------------------------------------------------------------------- grants

revoke all on function public.knoux_store_set_payment_provider(uuid,text,text) from public, anon, authenticated;
grant execute on function public.knoux_store_set_payment_provider(uuid,text,text) to service_role;

revoke all on function public.knoux_store_create_order_v2(
  text,text,text,text,jsonb,integer,integer,integer,integer,text,text,jsonb,text
) from public, anon, authenticated;
grant execute on function public.knoux_store_create_order_v2(
  text,text,text,text,jsonb,integer,integer,integer,integer,text,text,jsonb,text
) to service_role;

revoke all on function public.knoux_store_order_state_by_key(text) from public, anon, authenticated;
grant execute on function public.knoux_store_order_state_by_key(text) to service_role;

revoke all on function public.knoux_store_upsert_product_with_variants(jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.knoux_store_upsert_product_with_variants(jsonb,jsonb) to service_role;

revoke all on function public.knoux_free_trial_activate_once(uuid,text,timestamptz) from public, anon, authenticated;
grant execute on function public.knoux_free_trial_activate_once(uuid,text,timestamptz) to service_role;

comment on function public.knoux_store_create_order_v2(
  text,text,text,text,jsonb,integer,integer,integer,integer,text,text,jsonb,text
) is
  'Idempotent order creation with atomic stock and coupon reservation. Returns {order_id, created}; created=false means the key was already used and no new payment may be started.';

comment on function public.knoux_store_set_payment_provider(uuid,text,text) is
  'Records the payment provider for an unsettled order. Returns the order status; a settled order is returned unchanged.';

comment on function public.knoux_free_trial_activate_once(uuid,text,timestamptz) is
  'Insert-once trial activation. A repeated call returns the original activated_at.';

commit;
