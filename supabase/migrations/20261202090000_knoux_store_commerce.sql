-- KNOuX Store commerce core.
--
-- Products, inventory, carts and orders for the real storefront.
--
-- Money is stored as an integer count of the currency's minor unit plus an ISO
-- 4217 code — never a float. A product or variant with no price keeps
-- `price_minor` NULL, which the storefront shows as "request pricing"; nothing
-- here invents a price.
--
-- Public data (active products, active variants, active delivery methods) is
-- readable by anonymous visitors. Everything else — carts, coupons, orders,
-- order items, inventory events — is server-only: the browser never holds a
-- grant on those tables, and the server uses the service role to write them.
-- Order creation is a single security-definer function so the order, its items
-- and its stock reservation commit together or not at all.
--
-- Reuses public.set_updated_at() from the foundation migration.

create table if not exists public.knoux_store_products (
  id text primary key,
  slug text not null unique,
  kind text not null check (kind in ('software','service','license','digital')),
  name text not null,
  summary text not null default '',
  description text,
  status text not null default 'draft' check (status in ('draft','active','archived')),
  family text,
  image_path text,
  repository text,
  live_url text,
  source text not null default 'manual',
  version text,
  license text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists knoux_store_products_status_idx
  on public.knoux_store_products(status, sort_order);
create index if not exists knoux_store_products_kind_idx
  on public.knoux_store_products(kind) where status = 'active';

drop trigger if exists knoux_store_products_updated_at on public.knoux_store_products;
create trigger knoux_store_products_updated_at
before update on public.knoux_store_products
for each row execute function public.set_updated_at();

create table if not exists public.knoux_store_product_variants (
  id text primary key,
  product_id text not null references public.knoux_store_products(id) on delete cascade,
  sku text not null unique,
  name text not null,
  price_minor integer check (price_minor is null or price_minor >= 0),
  currency text,
  stock_policy text not null default 'unlimited' check (stock_policy in ('unlimited','finite')),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A price and its currency exist together or not at all.
  constraint knoux_store_variant_price_currency_chk
    check ((price_minor is null) = (currency is null))
);
create index if not exists knoux_store_variants_product_idx
  on public.knoux_store_product_variants(product_id, sort_order);

drop trigger if exists knoux_store_variants_updated_at on public.knoux_store_product_variants;
create trigger knoux_store_variants_updated_at
before update on public.knoux_store_product_variants
for each row execute function public.set_updated_at();

create table if not exists public.knoux_store_inventory_events (
  id uuid primary key default gen_random_uuid(),
  variant_id text not null references public.knoux_store_product_variants(id) on delete cascade,
  delta integer not null,
  reason text not null,
  order_id uuid,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists knoux_store_inventory_variant_idx
  on public.knoux_store_inventory_events(variant_id, created_at desc);

create table if not exists public.knoux_store_coupons (
  code text primary key,
  kind text not null check (kind in ('percent','fixed')),
  -- percent is basis points (100 = 1%); fixed is minor units.
  value integer not null check (value > 0),
  currency text not null,
  active boolean not null default true,
  min_subtotal_minor integer not null default 0 check (min_subtotal_minor >= 0),
  expires_at timestamptz,
  max_redemptions integer check (max_redemptions is null or max_redemptions > 0),
  redeemed integer not null default 0 check (redeemed >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists knoux_store_coupons_updated_at on public.knoux_store_coupons;
create trigger knoux_store_coupons_updated_at
before update on public.knoux_store_coupons
for each row execute function public.set_updated_at();

create table if not exists public.knoux_store_shipping_methods (
  id text primary key,
  name text not null,
  price_minor integer not null default 0 check (price_minor >= 0),
  currency text not null,
  active boolean not null default true,
  eta_note text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists knoux_store_shipping_methods_updated_at on public.knoux_store_shipping_methods;
create trigger knoux_store_shipping_methods_updated_at
before update on public.knoux_store_shipping_methods
for each row execute function public.set_updated_at();

create table if not exists public.knoux_store_carts (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  customer_id uuid references auth.users(id) on delete set null,
  currency text not null,
  status text not null default 'open' check (status in ('open','converted','abandoned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists knoux_store_carts_updated_at on public.knoux_store_carts;
create trigger knoux_store_carts_updated_at
before update on public.knoux_store_carts
for each row execute function public.set_updated_at();

create table if not exists public.knoux_store_cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.knoux_store_carts(id) on delete cascade,
  variant_id text not null references public.knoux_store_product_variants(id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  created_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

create table if not exists public.knoux_store_orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  idempotency_key text not null unique,
  customer_id uuid references auth.users(id) on delete set null,
  email text not null,
  status text not null default 'pending'
    check (status in ('pending','awaiting_payment','paid','processing','fulfilled','cancelled','refunded')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','pending','succeeded','failed','refunded')),
  payment_provider text,
  payment_ref text,
  currency text not null,
  subtotal_minor integer not null default 0 check (subtotal_minor >= 0),
  discount_minor integer not null default 0 check (discount_minor >= 0),
  shipping_minor integer not null default 0 check (shipping_minor >= 0),
  total_minor integer not null default 0 check (total_minor >= 0),
  coupon_code text references public.knoux_store_coupons(code) on delete set null,
  shipping_method_id text references public.knoux_store_shipping_methods(id) on delete set null,
  shipping_address jsonb not null default '{}'::jsonb,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmed_at timestamptz,
  cancelled_at timestamptz
);
create index if not exists knoux_store_orders_status_idx
  on public.knoux_store_orders(status, created_at desc);
create index if not exists knoux_store_orders_email_idx
  on public.knoux_store_orders(lower(email), created_at desc);
create index if not exists knoux_store_orders_customer_idx
  on public.knoux_store_orders(customer_id) where customer_id is not null;

drop trigger if exists knoux_store_orders_updated_at on public.knoux_store_orders;
create trigger knoux_store_orders_updated_at
before update on public.knoux_store_orders
for each row execute function public.set_updated_at();

create table if not exists public.knoux_store_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.knoux_store_orders(id) on delete cascade,
  variant_id text references public.knoux_store_product_variants(id) on delete set null,
  product_id text,
  product_slug text not null,
  name text not null,
  sku text not null,
  quantity integer not null check (quantity > 0),
  unit_price_minor integer not null check (unit_price_minor >= 0),
  line_total_minor integer not null check (line_total_minor >= 0),
  currency text not null,
  created_at timestamptz not null default now()
);
create index if not exists knoux_store_order_items_order_idx
  on public.knoux_store_order_items(order_id);

create table if not exists public.knoux_store_order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.knoux_store_orders(id) on delete cascade,
  type text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists knoux_store_order_events_order_idx
  on public.knoux_store_order_events(order_id, created_at desc);

-- ------------------------------------------------------------------ row level security

alter table public.knoux_store_products enable row level security;
alter table public.knoux_store_product_variants enable row level security;
alter table public.knoux_store_inventory_events enable row level security;
alter table public.knoux_store_coupons enable row level security;
alter table public.knoux_store_shipping_methods enable row level security;
alter table public.knoux_store_carts enable row level security;
alter table public.knoux_store_cart_items enable row level security;
alter table public.knoux_store_orders enable row level security;
alter table public.knoux_store_order_items enable row level security;
alter table public.knoux_store_order_events enable row level security;

drop policy if exists "active products are public" on public.knoux_store_products;
create policy "active products are public"
on public.knoux_store_products for select
to anon, authenticated
using (status = 'active');

drop policy if exists "active variants of public products are visible" on public.knoux_store_product_variants;
create policy "active variants of public products are visible"
on public.knoux_store_product_variants for select
to anon, authenticated
using (
  active = true
  and exists (
    select 1 from public.knoux_store_products p
    where p.id = product_id and p.status = 'active'
  )
);

drop policy if exists "active delivery methods are public" on public.knoux_store_shipping_methods;
create policy "active delivery methods are public"
on public.knoux_store_shipping_methods for select
to anon, authenticated
using (active = true);

drop policy if exists "customers read own orders" on public.knoux_store_orders;
create policy "customers read own orders"
on public.knoux_store_orders for select
to authenticated
using (customer_id = (select auth.uid()));

drop policy if exists "customers read own order items" on public.knoux_store_order_items;
create policy "customers read own order items"
on public.knoux_store_order_items for select
to authenticated
using (
  exists (
    select 1 from public.knoux_store_orders o
    where o.id = order_id and o.customer_id = (select auth.uid())
  )
);

revoke all on public.knoux_store_products from anon, authenticated;
grant select on public.knoux_store_products to anon, authenticated;
revoke all on public.knoux_store_product_variants from anon, authenticated;
grant select on public.knoux_store_product_variants to anon, authenticated;
revoke all on public.knoux_store_shipping_methods from anon, authenticated;
grant select on public.knoux_store_shipping_methods to anon, authenticated;
revoke all on public.knoux_store_orders from anon, authenticated;
grant select on public.knoux_store_orders to authenticated;
revoke all on public.knoux_store_order_items from anon, authenticated;
grant select on public.knoux_store_order_items to authenticated;
revoke all on public.knoux_store_coupons from anon, authenticated;
revoke all on public.knoux_store_carts from anon, authenticated;
revoke all on public.knoux_store_cart_items from anon, authenticated;
revoke all on public.knoux_store_inventory_events from anon, authenticated;
revoke all on public.knoux_store_order_events from anon, authenticated;

-- ------------------------------------------------------------------ order creation

create or replace function public.knoux_store_create_order(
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
returns uuid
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
    return v_existing;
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
    update public.knoux_store_coupons
      set redeemed = redeemed + 1, updated_at = now()
      where code = p_coupon_code;
  end if;

  insert into public.knoux_store_order_events (order_id, type, detail)
  values (v_order_id, 'created', jsonb_build_object('total_minor', p_total_minor, 'currency', p_currency));

  return v_order_id;
exception
  when unique_violation then
    -- A concurrent request with the same key won the race; return its order.
    select id into v_existing from public.knoux_store_orders where idempotency_key = p_idempotency_key;
    if v_existing is not null then
      return v_existing;
    end if;
    raise;
end;
$$;

-- -------------------------------------------------------------- order state changes

create or replace function public.knoux_store_set_order_status(
  p_order_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old text;
  v_item record;
  v_policy text;
begin
  if p_status not in ('pending','awaiting_payment','paid','processing','fulfilled','cancelled','refunded') then
    raise exception 'invalid_status:%', p_status;
  end if;

  select status into v_old from public.knoux_store_orders where id = p_order_id for update;
  if not found then
    raise exception 'unknown_order:%', p_order_id;
  end if;

  -- Cancelling releases reserved stock exactly once, so a product is not lost
  -- to an order that will never ship. The `v_old <> 'cancelled'` guard is what
  -- makes it once.
  if p_status = 'cancelled' and v_old <> 'cancelled' then
    for v_item in
      select variant_id, quantity from public.knoux_store_order_items
      where order_id = p_order_id and variant_id is not null
    loop
      select stock_policy into v_policy from public.knoux_store_product_variants where id = v_item.variant_id;
      if v_policy = 'finite' then
        update public.knoux_store_product_variants
          set stock_qty = stock_qty + v_item.quantity, updated_at = now()
          where id = v_item.variant_id;
        insert into public.knoux_store_inventory_events (variant_id, delta, reason, order_id)
        values (v_item.variant_id, v_item.quantity, 'order_cancelled', p_order_id);
      end if;
    end loop;
  end if;

  update public.knoux_store_orders
    set status = p_status,
        confirmed_at = case when p_status = 'paid' then coalesce(confirmed_at, now()) else confirmed_at end,
        cancelled_at = case when p_status = 'cancelled' then now() else cancelled_at end,
        updated_at = now()
    where id = p_order_id;
  insert into public.knoux_store_order_events (order_id, type, detail)
  values (p_order_id, 'status_changed', jsonb_build_object('from', v_old, 'status', p_status));
end;
$$;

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
begin
  update public.knoux_store_orders
    set payment_status = 'succeeded',
        payment_provider = coalesce(p_provider, payment_provider),
        payment_ref = coalesce(p_ref, payment_ref),
        status = case when status in ('pending','awaiting_payment') then 'paid' else status end,
        confirmed_at = coalesce(confirmed_at, now()),
        updated_at = now()
    where id = p_order_id;
  insert into public.knoux_store_order_events (order_id, type, detail)
  values (p_order_id, 'payment_confirmed', jsonb_build_object('provider', p_provider));
end;
$$;

create or replace function public.knoux_store_adjust_stock(
  p_variant_id text,
  p_delta integer,
  p_note text
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new integer;
begin
  update public.knoux_store_product_variants
    set stock_qty = greatest(0, stock_qty + p_delta), updated_at = now()
    where id = p_variant_id
    returning stock_qty into v_new;
  if not found then
    raise exception 'unknown_variant:%', p_variant_id;
  end if;
  insert into public.knoux_store_inventory_events (variant_id, delta, reason, note)
  values (p_variant_id, p_delta, 'operator_adjustment', p_note);
  return v_new;
end;
$$;

-- Server-only: the browser never calls these directly; the service role does.
revoke all on function public.knoux_store_create_order(
  text,text,text,text,jsonb,integer,integer,integer,integer,text,text,jsonb,text
) from public, anon, authenticated;
grant execute on function public.knoux_store_create_order(
  text,text,text,text,jsonb,integer,integer,integer,integer,text,text,jsonb,text
) to service_role;

revoke all on function public.knoux_store_set_order_status(uuid,text) from public, anon, authenticated;
grant execute on function public.knoux_store_set_order_status(uuid,text) to service_role;

revoke all on function public.knoux_store_confirm_payment(uuid,text,text) from public, anon, authenticated;
grant execute on function public.knoux_store_confirm_payment(uuid,text,text) to service_role;

revoke all on function public.knoux_store_adjust_stock(text,integer,text) from public, anon, authenticated;
grant execute on function public.knoux_store_adjust_stock(text,integer,text) to service_role;

comment on table public.knoux_store_products is
  'KNOuX Store catalog. A real entry; price lives on the variant and may be NULL (request pricing).';
comment on table public.knoux_store_orders is
  'Server-only orders. Created through knoux_store_create_order(); the browser holds no write grant.';
comment on function public.knoux_store_create_order(
  text,text,text,text,jsonb,integer,integer,integer,integer,text,text,jsonb,text
) is
  'Idempotent order creation with atomic stock reservation. Returns the order id.';
