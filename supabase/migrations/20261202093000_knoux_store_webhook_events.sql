-- Stripe webhook support.
--
-- Two additions:
--
--   knoux_store_webhook_events  deduplicates provider events. Stripe may deliver
--                               the same event more than once; the primary key
--                               is the provider event id, so a redelivery is a
--                               no-op rather than a second settlement.
--   mark_payment_failed         records a failed attempt without cancelling the
--                               order, so the customer can retry.
--
-- The events table is server-only: the browser holds no grant on it.

create table if not exists public.knoux_store_webhook_events (
  id text primary key,
  provider text not null,
  type text not null,
  received_at timestamptz not null default now()
);
create index if not exists knoux_store_webhook_events_received_idx
  on public.knoux_store_webhook_events(received_at desc);

alter table public.knoux_store_webhook_events enable row level security;
revoke all on public.knoux_store_webhook_events from anon, authenticated;

create or replace function public.knoux_store_record_webhook_event(
  p_id text,
  p_provider text,
  p_type text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inserted boolean;
begin
  insert into public.knoux_store_webhook_events (id, provider, type)
  values (p_id, p_provider, p_type)
  on conflict (id) do nothing
  returning true into v_inserted;
  return coalesce(v_inserted, false);
end;
$$;

create or replace function public.knoux_store_delete_webhook_event(p_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.knoux_store_webhook_events where id = p_id;
end;
$$;

create or replace function public.knoux_store_mark_payment_failed(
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
    set payment_status = 'failed',
        payment_provider = coalesce(p_provider, payment_provider),
        payment_ref = coalesce(p_ref, payment_ref),
        updated_at = now()
    where id = p_order_id;
  insert into public.knoux_store_order_events (order_id, type, detail)
  values (p_order_id, 'payment_failed', jsonb_build_object('provider', p_provider));
end;
$$;

revoke all on function public.knoux_store_record_webhook_event(text,text,text) from public, anon, authenticated;
grant execute on function public.knoux_store_record_webhook_event(text,text,text) to service_role;
revoke all on function public.knoux_store_delete_webhook_event(text) from public, anon, authenticated;
grant execute on function public.knoux_store_delete_webhook_event(text) to service_role;
revoke all on function public.knoux_store_mark_payment_failed(uuid,text,text) from public, anon, authenticated;
grant execute on function public.knoux_store_mark_payment_failed(uuid,text,text) to service_role;

comment on table public.knoux_store_webhook_events is
  'Provider webhook dedupe. Server-only; a redelivered event id is a no-op.';