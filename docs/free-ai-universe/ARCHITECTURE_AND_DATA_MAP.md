# Architecture and Data Map
## Existing repository facts and target extension points

This document is based on source/tree inspection during preparation. Revalidate before implementation.

## Current working context

- Project: existing KNOuX Store Base.
- Observed branch: `feat/engineering-golden-redesign`.
- Observed HEAD: `3db6a33814fe95184cb6098e68e40f5f86df4085`.
- Observed remote: `https://github.com/daynightae-cmyk/knoux-store`.
- Existing preview: `http://127.0.0.1:3000` and `http://127.0.0.1:3400`; keep these alive and confirm provenance before use.
- The Base tree already contained valuable untracked audit/evidence and SignatureBoot work. Recount and preserve.

## Visual baseline evidence

Saved outside the source tree to avoid polluting production assets:
- `K:\Knoux Projects\KNOuX Store\refwork\free-ai-universe-baseline-20261213\build.png`
- `...\providers.png`
- `...\ai-models.png`

The live preview returned 200 for all three routes; Playwright recorded no page errors. The current providers page showed 10 provider definitions, 0 connected and 10 needing keys in that anonymous/local preview. These are a point-in-time UI state, not global market metrics. The actual current preview must be rechecked.

## Existing provider/model architecture

| Concern | Existing path | How to extend |
|---|---|---|
| Canonical provider adapters | `src/lib/ai/registry.ts` | Add/repair adapter only where an actual supported provider integration exists. |
| Normalized model contract | `src/lib/ai/types.ts` | `NormalizedModel.catalog.free` is currently boolean or null; use null for unknown and create a richer source-backed offer domain. |
| Curated provider metadata | `src/lib/ai/provider-catalog/` | Add official docs and candidate facts to the existing manifest/candidate folders. Candidate does not equal registered/runnable/free. |
| Provider definitions | `src/lib/ai/provider-os/definitions.ts` | Derived from canonical adapter registry and measured agent inventory. |
| Provider ownership/profile state | `src/lib/ai/provider-os/service.ts`, `repository.ts` | Reuse owner/workspace authorization, profile revisions and audit. |
| Credential encryption | `src/lib/ai/provider-os/secret-store.ts`, `secret-cipher.ts` | Preserve AES-256-GCM and server-only key handling. |
| Per-request provider execution context | `src/lib/ai/provider-os/request-runtime.ts`, `runtime-context.ts` | Reuse authorized user/workspace/provider scoping. |
| Provider UI | `src/components/build/providers/` | Reuse interaction patterns; connect new provider/free-offer screens to same services. |
| Model UI | `src/components/build/ai/AiModelsPage.tsx` | Extend model exploration without a second model registry. |

## Existing API routes

- `GET/POST /api/build/provider-os` — Provider OS snapshot and commands; account-authenticated.
- `POST /api/build/provider-os/credentials/validate` — pre-save validation for the explicitly supported provider IDs.
- `GET /api/build/ai/models` — canonical model discovery/cache projection.
- `POST /api/build/ai/models/refresh` — model sync.
- `GET /api/build/ai/providers` — canonical adapter health.
- `POST /api/build/ai/providers/probe` — explicit provider probe.
- `GET /api/build/ai/usage` — usage.
- `GET /api/build/providers` — provider status and routing decision.
- `POST /api/build/providers/probe` — existing legacy OpenAI-only operator probe. Revalidate whether used.
- `src/app/api/build/provider-os/route.ts` enforces authenticated ownership and does not reflect credential values.
- Existing route code applies origin/CSRF, rate-limiting or bounded-body protections in various paths; retain and standardize when adding APIs.

Do not duplicate these just to create a branded API. Add only missing capabilities, and document their stable contracts.

## Supabase Provider OS

Existing migration:
`supabase/migrations/20261008234936_provider_operating_system.sql`

Existing tables include:
- `knoux_provider_workspaces`
- `knoux_provider_credentials`
- `knoux_provider_profiles`
- `knoux_provider_audit`

The migration uses row-level security, owner/workspace scopes, and service-role command execution. The credential table stores encrypted JSON envelopes, not cleartext keys. Preserve this.

## Existing UI navigation points

- `src/components/build/dev/DevWorkspaceShell.tsx` — Build shell/navigation.
- `src/components/build/dev/AppsPage.tsx` — AI apps/entry links; currently links Models at `/build/ai/models` and Providers at `/build/providers`.
- `src/components/build/dev/OnePlatformPage.tsx` — product entry destinations.
- `src/app/build/providers/page.tsx`
- `src/app/build/ai/models/page.tsx`

Add a single Free AI Universe destination to the actual shell/app launcher using its existing navigation contract; don't create a parallel shell or duplicate sidebar.

## Older recovery work

- `recovery/software-universe-bafc4ba` / `bafc4ba` is labelled NOT READY.
- Its changes include broad unrelated global CSS/root/product route removals (about 6,642 lines removed). It is unsafe to merge wholesale.
- It contains old Software Universe/Product Universe concepts. Inspect them only for isolated reusable pieces; keep the current source of truth and do not delete or replace existing Store pages.

## Target additive data domains

Recommended domain boundaries (adapt to actual schemas and existing patterns):

1. Provider identity projection — canonical provider ID from current catalog/registry.
2. Model identity projection — canonical providerId + upstream modelId.
3. FreeOffer — provider/model scoped plan facts, classification, quota, duration, account conditions, region constraints and validity period.
4. EvidenceRecord — claim, source URL/type, checkedAt, content hash/version, extractor/reviewer, confidence and review status.
5. ProviderGeoFact — fact type (HQ, supported region, provider-declared hosting region, verified infrastructure location), country/region, coordinates, source and timestamp.
6. DiscoveryRun / SourceRun — bounded scan records, source health, counts, duration, failures and next retry.
7. UserTrialActivation — user-owned activation and per-user expiry only when the offer terms support this.
8. UserOfferSubscription / saved provider — user-owned preferences, saved services and connection references.
9. UserUsage projection — measured provider response/quota usage; preserve source and unknown values.
10. Notification / NotificationPreference — persist owner, read state, source event and consent/preferences only where no existing service can be reused.

Do not duplicate provider identities inside these tables; use foreign keys or stable foreign identities. Use additive migrations. Do not use free-form dynamic JSON as a substitute for validated core fields.

## Free plan type rules

Use:
- `FREE_FOREVER`
- `FREE_TIER`
- `TIME_LIMITED_TRIAL`
- `PROMOTIONAL_CREDITS`
- `OPEN_SOURCE_SELF_HOSTED`
- `COMMUNITY_HOSTED`
- `PAID_ONLY`
- `UNKNOWN`

The current normalized model contract's `catalog.free` is nullable. A null value means unknown, not paid or free. Preserve this semantic. The new data model must retain provenance, granularity and time validity beyond that boolean.

## Geographic contract

Keep these distinct:
- headquarters location;
- supported customer regions;
- provider-declared cloud regions;
- verified infrastructure/data-centre locations.

Each coordinate must have a source and semantic type. The map may render a headquarters pin or regional coverage polygon but must not label either as the AI inference server location unless that is independently verified.

## Discovery and scheduling

No existing dedicated Free AI discovery scheduler/notification route was confirmed during preparation. Inspect all existing scheduled functions, Vercel config, Supabase Edge Functions and deployment settings before implementing a scheduler. Do not create a cron that isn't deployed. Provide actual last-run, next-run and failed-source data.

## KNOUX "Jomine 2.0"

No exact Jomine identifier was found in the source searches executed during preparation. This is not proof that it doesn't exist in a remote Edge Function or deployed configuration. Search the code, migrations, Supabase Functions/configuration and deployment environment safely. Do not disclose environment secret values. Do not assume the user means Gemini 2.0.

## Existing dependencies

The app is Next 16 / React 19 on Node >=24. Existing dependencies already include `three`, `@react-three/fiber`, and `@react-three/drei`. Check whether the current project uses them in a way suitable for the map before adding a mapping library. Avoid unnecessary heavy dependencies.
