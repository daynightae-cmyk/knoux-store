-- Additive KNOUX FREE AI UNIVERSE persistence.
-- Reversible: drop the tables and functions created here; nothing existing is modified.
-- The catalogue is public read; only the service role writes it. User-owned state
-- (trial activations, notifications, preferences) is owner-scoped through RLS.
begin;

create table public.knoux_free_catalog_providers (
  id text primary key,
  name text not null,
  provider_type text not null check (provider_type in ('DIRECT_INFERENCE','GATEWAY','LOCAL_RUNTIME','HOSTED_AGENT','OTHER')),
  hosting text not null check (hosting in ('CLOUD','GATEWAY','LOCAL','HYBRID')),
  tagline text not null default '',
  website_url text, docs_url text, keys_url text,
  auth_methods jsonb not null default '[]'::jsonb,
  registered_adapter boolean not null default false,
  synced_at timestamptz not null default now()
);

create table public.knoux_free_offers (
  id text primary key,
  provider_id text not null references public.knoux_free_catalog_providers(id) on delete cascade,
  model_id text,
  classification text not null check (classification in ('FREE_FOREVER','FREE_TIER','TIME_LIMITED_TRIAL','PROMOTIONAL_CREDITS','OPEN_SOURCE_SELF_HOSTED','COMMUNITY_HOSTED','PAID_ONLY','UNKNOWN')),
  access_scope text not null check (access_scope in ('MODEL_ACCESS','PLATFORM_WIDE','CREDITS','SELF_HOSTED')),
  api_included boolean, card_required boolean, billing_activation_required boolean,
  requests_per_minute integer, requests_per_day integer, requests_per_month integer,
  token_quota bigint, quota_reset_window text,
  credits_granted numeric, credits_currency text,
  max_context_tokens integer, max_output_tokens integer,
  trial_duration_days integer, trial_start_semantics text check (trial_start_semantics is null or trial_start_semantics in ('REGISTRATION','ACTIVATION','FIXED_DATE')),
  summary text not null default '',
  eligibility jsonb not null default '{"regions":[],"accountTypes":[]}'::jsonb,
  updated_at timestamptz not null default now(),
  -- A positive free claim may only be persisted when at least one evidence row exists.
  -- Enforced in the application layer (evidence is a separate table), kept documented here.
  check (token_quota is null or token_quota >= 0),
  check (requests_per_day is null or requests_per_day >= 0)
);
create index knoux_free_offers_provider on public.knoux_free_offers(provider_id);
create index knoux_free_offers_class on public.knoux_free_offers(classification);

create table public.knoux_free_offer_evidence (
  id text primary key,
  offer_id text not null references public.knoux_free_offers(id) on delete cascade,
  claim text not null,
  source_url text not null,
  source_type text not null check (source_type in ('OFFICIAL_PRICING_PAGE','OFFICIAL_DOCS','OFFICIAL_API','OFFICIAL_REPOSITORY','PUBLIC_REGISTRY','CURATED_SOURCE_RECORD')),
  checked_at date not null,
  source_version text,
  captured_by text not null,
  confidence text not null check (confidence in ('HIGH','MEDIUM','LOW','UNKNOWN')),
  status text not null check (status in ('VERIFIED','CURATED_REVIEW_REQUIRED','STALE','UNVERIFIED'))
);
create index knoux_free_evidence_offer on public.knoux_free_offer_evidence(offer_id);

create table public.knoux_provider_geo_facts (
  id text primary key,
  provider_id text not null references public.knoux_free_catalog_providers(id) on delete cascade,
  fact_type text not null check (fact_type in ('HEADQUARTERS','SUPPORTED_REGION','PROVIDER_DECLARED_HOSTING_REGION','VERIFIED_INFRASTRUCTURE_LOCATION')),
  label text not null,
  country_code text, region text,
  latitude double precision, longitude double precision,
  source_url text not null, checked_at date not null,
  verification text not null check (verification in ('VERIFIED','CURATED_REVIEW_REQUIRED','STALE','UNVERIFIED')),
  check (latitude is null or (latitude >= -90 and latitude <= 90)),
  check (longitude is null or (longitude >= -180 and longitude <= 180))
);

create table public.knoux_user_trial_activations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  offer_id text not null references public.knoux_free_offers(id) on delete cascade,
  activated_at timestamptz not null default now(),
  unique (owner_id, offer_id)
);

create table public.knoux_free_ai_notifications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  event text not null, subject text not null, body text not null default '',
  source_event_at timestamptz, read_at timestamptz,
  created_at timestamptz not null default now()
);
create index knoux_free_ai_notifications_owner on public.knoux_free_ai_notifications(owner_id, created_at desc);

create table public.knoux_free_ai_notification_preferences (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  events jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.knoux_free_ai_scan_runs (
  id uuid primary key default gen_random_uuid(),
  source text not null, status text not null check (status in ('RUNNING','SUCCEEDED','FAILED')),
  started_at timestamptz not null default now(), finished_at timestamptz,
  provider_count integer not null default 0, offer_count integer not null default 0,
  evidence_count integer not null default 0, error text
);
create index knoux_free_ai_scan_runs_started on public.knoux_free_ai_scan_runs(started_at desc);

alter table public.knoux_free_catalog_providers enable row level security;
alter table public.knoux_free_offers enable row level security;
alter table public.knoux_free_offer_evidence enable row level security;
alter table public.knoux_provider_geo_facts enable row level security;
alter table public.knoux_user_trial_activations enable row level security;
alter table public.knoux_free_ai_notifications enable row level security;
alter table public.knoux_free_ai_notification_preferences enable row level security;
alter table public.knoux_free_ai_scan_runs enable row level security;

-- Catalogue is public read; only the service role writes it.
grant select on public.knoux_free_catalog_providers, public.knoux_free_offers, public.knoux_free_offer_evidence, public.knoux_provider_geo_facts to anon, authenticated;
grant all on public.knoux_free_catalog_providers, public.knoux_free_offers, public.knoux_free_offer_evidence, public.knoux_provider_geo_facts, public.knoux_free_ai_scan_runs to service_role;
grant select, insert, update, delete on public.knoux_user_trial_activations, public.knoux_free_ai_notifications, public.knoux_free_ai_notification_preferences to authenticated;
grant all on public.knoux_user_trial_activations, public.knoux_free_ai_notifications, public.knoux_free_ai_notification_preferences to service_role;

create policy free_catalog_public_read on public.knoux_free_catalog_providers for select to anon, authenticated using (true);
create policy free_offer_public_read on public.knoux_free_offers for select to anon, authenticated using (true);
create policy free_offer_evidence_public_read on public.knoux_free_offer_evidence for select to anon, authenticated using (true);
create policy provider_geo_fact_public_read on public.knoux_provider_geo_facts for select to anon, authenticated using (true);

create policy trial_activation_owner on public.knoux_user_trial_activations for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy notification_owner on public.knoux_free_ai_notifications for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy notification_preference_owner on public.knoux_free_ai_notification_preferences for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

-- Scan runs are operator/system records: readable by authenticated operators only.
grant select on public.knoux_free_ai_scan_runs to authenticated;
create policy scan_run_authenticated_read on public.knoux_free_ai_scan_runs for select to authenticated using (true);

commit;
