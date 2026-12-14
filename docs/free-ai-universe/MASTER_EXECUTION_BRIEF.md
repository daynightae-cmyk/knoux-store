# MASTER EXECUTION BRIEF

> OWNER OVERRIDE — 2026-12-14: All active work runs directly in K:\Knoux Projects\KNOuX Store\Base, on the current branch, and in the existing KNOuX Store Qwen Work project/task. The old isolated-worktree, separate-project and single-agent-only requirements are superseded. PRs #205, #207, #208, #209 and #210 are already merged. Follow AGENTS.md and the updated ISOLATED_WORKSPACE_HANDOFF.md.
## KNOUX FREE AI UNIVERSE — one-agent, end-to-end product implementation

**Assignment type:** execute an integrated production feature in the existing application.
**Owner directive:** design, code, data, server, APIs, integrations, interactions, tests and responsive behavior are delivered together, one vertical slice at a time.
**This is not a request for a plan, mockup, architecture-only response, or two-agent handoff.**

---

# 1. Product objective

Build **KNOUX FREE AI UNIVERSE**, a first-class section of the existing KNOuX Store / Build ecosystem. It is a continuously maintained global discovery and connection experience for genuinely free AI providers, free hosted models, free tiers, time-limited trials, open-weight/self-hosted models, community inference services and coding agents.

The product must let a signed-in user discover a service, understand the precise free-access terms, inspect the actual models and capabilities, connect through a legitimate provider flow, verify the connection, synchronize available models, and use supported services through the existing KNOUX runtime.

This is not a static links directory. It is a source-backed discovery, verification, connection, monitoring and runtime product.

The owner wants a luminous world map to be a major visual anchor, not a decorative banner. The reference screenshots define the intended direction and page sequence; actual numbers, provider states, model counts, prices, quotas and locations must always come from verified data.

# 2. Shared Base collaborative execution model

All implementation runs in the existing Base checkout and its current branch. Continue in the existing KNOuX Store Qwen Work project/task. Do not create a separate feature project, clone, isolated feature worktree or detached branch.

- Agents may collaborate and delegate independent tasks across frontend, backend, data, API, visual design, accessibility, responsive behavior and tests.
- There is no mandatory single-agent restriction, no forced layer separation and no backend-only or UI-only handoff requirement. Choose the collaboration pattern that delivers the feature efficiently without duplicating work.
- Keep one shared source tree and one current branch. Coordinate file ownership and avoid simultaneous writes to the same files.
- Every slice must be integrated into the real application with actual API behavior, loading/error/empty states and tests. No mockups, fake API success or disconnected handoffs.
- A designated integration owner verifies system consistency, Preview, regression checks, test evidence and Git delivery.
- Preserve local changes, untracked artifacts, screenshots, references, old branches and worktrees until unique content is verified and retained elsewhere.
- Use the normal task permissions required for editing, commands, builds, tests, screenshots and Git. If a specific host permission is missing, request it and continue; do not move the feature into an isolated workspace as a workaround.
- Do not change global Qwen Work model/provider/security settings unless the owner explicitly asks.

# 3. Mandatory preflight — do this before editing

1. Locate and read the root `AGENTS.md`, `CLAUDE.md`, current package scripts and relevant Next.js 16 documentation under the installed Next package. The project's agent instructions explicitly require reading the installed Next documentation because this version has breaking changes.
2. Re-open the actual application Preview before changes. Inspect at least:
   - `/build`
   - `/build/providers`
   - `/build/ai/models`
   - any relevant AI Center / Agents / Apps destination you discover.
3. Capture current desktop and mobile screenshots and record actual route status, page errors, console errors and running process/source provenance where possible.
4. Recheck Git status, HEAD, branch, remotes, remote-tracking refs, PRs, worktrees, stashes, untracked files, active agent sessions, local preview ports and active processes.
5. Preserve all existing work, including untracked files and evidence. Do not clean or overwrite files merely because they are untracked.
6. Do not assume the initial SHAs below are still current. Revalidate them and record the current exact values before proceeding.
7. Compare all relevant local/remote branches, PRs, worktrees, stashes, untracked artifacts and previous attempts against Base. Integrate every unique, compatible and verified item into the shared Base state; preserve the original source until integration is verified. Avoid wholesale integration of unrelated destructive legacy branches, but do not skip useful current feature work merely because it originated in another worktree.
8. Record the preflight in a new feature audit note under this folder. Do not rewrite old audits.

## Known preparation snapshot — revalidate, do not blindly trust

At preparation time:
- Canonical path: `K:\Knoux Projects\KNOuX Store\Base`
- Repository: `daynightae-cmyk/knoux-store`
- Active branch: `feat/engineering-golden-redesign`
- HEAD: `3db6a33814fe95184cb6098e68e40f5f86df4085`
- Branch tracked its matching origin branch at that SHA.
- Local previews were listening at `127.0.0.1:3000` (PID 14720) and `127.0.0.1:3400` (PID 16424). Their source build/commit provenance was not cryptographically established.
- The 3000 preview returned HTTP 200 for `/build`, `/build/providers`, and `/build/ai/models`; each inspected page had no Playwright page errors.
- Do not stop or restart these listeners without a documented need and safe process-specific confirmation.

## Preserve these already-existing untracked Base items

The preparation snapshot showed 22 untracked entries:
- Five `docs/visual-parity/KNOUX_BUILD_WORKSPACE_...` audit/brief/manifest documents.
- Seven `qa/visual-parity/<sha-or-run>/` evidence directories.
- Eight `qa/visual-parity/engineering-*.mjs` evidence scripts.
- `src/components/build/dev/SignatureBoot.tsx`.
- `src/components/build/dev/signature-boot.module.css`.

Recount on the current tree. Keep all unique work. Do not reset, clean, checkout over, delete, or force-overwrite it.

# 4. Existing architecture to extend — do not duplicate

The project already has a canonical AI and provider architecture. Read the actual current files before changing them.

Important existing paths include:

- `src/lib/ai/registry.ts` — canonical provider adapters, model discovery and provider health.
- `src/lib/ai/types.ts` — normalized model and discovery contracts; `NormalizedModel.catalog.free` is currently nullable and is not by itself a complete free-plan data model.
- `src/lib/ai/provider-catalog/types.ts`
- `src/lib/ai/provider-catalog/index.ts`
- `src/lib/ai/provider-catalog/manifest.json`
- `src/lib/ai/provider-catalog/providers/` and `candidates/`
- `src/lib/ai/provider-os/definitions.ts`
- `src/lib/ai/provider-os/types.ts`
- `src/lib/ai/provider-os/service.ts`
- `src/lib/ai/provider-os/repository.ts`
- `src/lib/ai/provider-os/request-runtime.ts`
- `src/lib/ai/provider-os/runtime-context.ts`
- `src/lib/ai/provider-os/secret-store.ts`
- `src/lib/ai/provider-os/secret-cipher.ts`
- `src/components/build/providers/ProviderStage.tsx`
- `src/components/build/providers/ProviderCatalogView.tsx`
- `src/components/build/providers/ProviderProfileView.tsx`
- `src/components/build/providers/UniversalProviderEngine.tsx`
- `src/components/build/ai/AiModelsPage.tsx`
- `src/app/build/providers/page.tsx`
- `src/app/build/ai/models/page.tsx`
- `src/components/build/dev/DevWorkspaceShell.tsx`
- `src/components/build/dev/AppsPage.tsx`

Existing API routes include:
- `GET/POST /api/build/provider-os`
- `POST /api/build/provider-os/credentials/validate`
- `GET /api/build/ai/models`
- `POST /api/build/ai/models/refresh`
- `GET /api/build/ai/providers`
- `POST /api/build/ai/providers/probe`
- `GET /api/build/ai/usage`
- `GET /api/build/providers`
- `POST /api/build/providers/probe` (legacy OpenAI operator probe; establish whether it remains the canonical route before reusing it).

The existing Provider OS persists owner/workspace-scoped profiles and encrypted provider credentials in Supabase. The existing secret cipher uses AES-256-GCM and a server-only vault key. Reuse this architecture. Do not introduce a second provider registry, second model registry, second credential vault, parallel router or alternate runtime.

Existing migration:
`supabase/migrations/20261008234936_provider_operating_system.sql`

If schema or behavior must expand, make additive, reversible migrations, preserve current contracts, and add tests.

# 5. Previous-work recovery warning

The repo contains a previous recovery branch named `recovery/software-universe-bafc4ba`, commit `bafc4ba`, titled `WIP: backup incomplete route redesign (Creative/Software Universe) - NOT READY`.

Its commit stat includes unrelated high-risk changes such as removing roughly 6,642 lines from `src/app/globals.css` and changing the root page/layout/products/creative routes. **Do not merge or cherry-pick this branch wholesale.** Inspect it only for isolated, relevant reusable ideas or assets; verify each candidate file against the current branch and preserve current site behavior.

The existing provider catalog commit `4f269b3` and its work/history contain valuable provider definitions, candidate metadata, UI, tests and vault-backed connection behavior; reuse the current integrated equivalents rather than re-adding duplicates.

# 6. Product information architecture

Create one section integrated into the existing Build/AI shell. A route such as `/build/free-ai-universe` may be appropriate only after checking the current routing conventions and route conflicts.

Suggested internal destinations/views, adapt to the existing application shell:

1. **Universe Overview** — primary entry, global map, actual system metrics, current discoveries and high-signal filters.
2. **Provider Discovery** — searchable, filterable catalogue of providers and verified offers.
3. **Model Explorer** — cross-provider model catalogue with capabilities, free eligibility, quotas and evidence.
4. **Provider Detail / Connect** — official onboarding, user-authorized credential connection, connection test and model synchronization.
5. **Coding Agents** — real discovered or locally detected agent inventory, capabilities and connection/permission state.
6. **KNOUX Runtime** — existing KNOUX-managed model experience, only when its true deployed implementation is found and proven.
7. **Usage & Limits** — measured user and provider consumption, limits, quota resets and blockers.
8. **Notifications** — persisted user-visible events and preferences, if no existing notification facility can be extended.

Don't create a competing sidebar. The section must feel native to KNOuX Store/Build.

# 7. Product data and free-offer truth

Model the provider, model, free offer, evidence, geographic coverage, user connection and runtime/usage as distinct records or well-defined typed domains.

At minimum, every provider needs:
- stable provider ID and canonical display name;
- official website, official docs and registration/key-management URL;
- provider type (direct inference vendor, gateway, local runtime, hosted agent, other);
- hosting type and supported authentication methods;
- headquarters location (country/city/coordinates only with evidence);
- supported service regions/countries, separately sourced;
- real API availability and supported transport/capabilities;
- integration state (registered adapter, candidate/prepared, catalog-only, unavailable);
- latest verification timestamp and evidence provenance.

Every model needs:
- stable provider ID and exact upstream model ID;
- display name, lifecycle and model-source type;
- actual capabilities and modalities;
- context/output limits only when published/measured;
- API compatibility and actual adapter status;
- free eligibility that can be true, false or unknown;
- evidence source and last checked time.

Every free offer must use an explicit classification:
- `FREE_FOREVER`
- `FREE_TIER`
- `TIME_LIMITED_TRIAL`
- `PROMOTIONAL_CREDITS`
- `OPEN_SOURCE_SELF_HOSTED`
- `COMMUNITY_HOSTED`
- `PAID_ONLY`
- `UNKNOWN`

Also record (only when substantiated):
- requests/minute, requests/day and requests/month;
- token quota and reset window;
- credits granted and currency;
- max context/output limits;
- offer start/expiry semantics;
- whether the trial duration starts on registration, activation or a fixed date;
- payment card requirement;
- billing activation requirement;
- regional and account eligibility;
- API access included or not;
- source URL, source type, evidence timestamp, verifier, confidence and status.

Never invent exact limits, free status, trial days, reset dates, credit card requirements, model counts, price or availability. Distinguish model access from platform-wide free access. Distinguish downloadable/open-weight from free hosted inference. A paid-only model must not appear as free because an unrelated model on the same provider is free.

For a user-started N-day offer, store the duration and the user's activation timestamp; derive expiry per user. Do not claim a fixed expiry date until known. Keep unknown as unknown, never zero.

Require at least one evidence source for claims presented as verified. If a source is stale, inaccessible or ambiguous, downgrade status and display the uncertainty.

# 8. Worldwide discovery, evidence and background refresh

Implement a modular, policy-compliant ingestion engine using official and lawful sources:
- provider official APIs and model endpoints;
- official pricing/free-plan pages and API docs;
- official provider GitHub repos/releases;
- public model registries with known provenance;
- provider announcements and change logs;
- curated source records reviewed by KNOUX.

Respect terms, authentication, rate limits, robots/access restrictions and service quotas. Never bypass CAPTCHA, login gates or technical protections. Do not treat search snippets as sufficient evidence for a precise quota claim.

Required behavior:
- incremental discovery and refresh;
- scheduled refresh using infrastructure already present/approved;
- idempotent upserts and stable identity;
- deduplication and alias resolution;
- change history for free-plan terms and model availability;
- source-level failures/retries/backoff;
- scan logs and freshness;
- manual review for low-confidence new offers;
- historical offer retention;
- monitoring and operator visibility.

Inspect existing Supabase Edge Functions, Vercel configuration and deployment schedules before selecting a scheduler. Do not silently assume a cron is enabled. Never create an unbounded crawler. Report source coverage and last successful scan honestly. Do not claim worldwide completeness.

# 9. Illuminated global map — required product behavior

Use the first reference image as the overview-map design authority.

The map must be real and driven by the geographic API/data contract, not hand-entered fake pins.

Keep these geographic meanings separate:
- company headquarters;
- provider's supported countries/regions;
- provider-declared infrastructure regions;
- actual inference/data-center locations.

Only display a geographic marker/region when its meaning and source are explicit. Never infer an inference server location from the company headquarters.

Map capabilities:
- dark luminous global map/globe with KNOUX violet, electric blue and restrained cyan highlights;
- verified provider markers or grouped clusters;
- animated arcs only where they communicate a real relationship; decorative arcs must not imply actual network traffic;
- select a country/provider/region and open a data-backed detail panel;
- country/region filtering;
- zoom, pan, accessible keyboard interactions and mobile layout;
- list/table alternative to the map for accessibility and map-load failure;
- loading, empty, stale and API failure states.

A map click must show grounded provider/model/offer counts and last verification. Never copy screenshot metric values. The user's location/Dubai card in a screenshot is a design sample, not permission to infer or display user geolocation without explicit product consent.

# 10. Provider Discovery

Use reference image `02-provider-discovery.png`.

Provide real search/filtering for:
- country/provider region;
- free forever vs free tier vs trial vs credits vs open-source/self-hosted vs community;
- API included / API not included / unknown;
- payment card required/not required/unknown;
- coding agent vs model provider vs gateway vs local runtime;
- modality/capability;
- connection state;
- verification freshness and provider availability.

A provider card must show only grounded metadata: name/type, source-backed free status, actual available models, API state, registration method, last checked and real connection state. Show source/evidence in detail views.

Never label a provider as free because the provider's name appears in a curated list or because one model is open source.

# 11. Model Explorer

Use reference image `03-model-explorer.png`.

Provide cross-provider model discovery with real:
- provider and model name/ID;
- free-eligibility classification and supporting offer;
- capabilities/modalities;
- context window/output limit if grounded;
- model lifecycle and adapter availability;
- latest discovery and evidence;
- actual user's connection status.

Add filters for provider, task/capability, modality, free-plan type, no-card offers, context thresholds and availability.

A model is not runnable merely because its ID exists. Show actual runnable/connected/unavailable/unknown state according to the canonical runtime and adapter. Static metadata or a catalog candidate must not imply tested live generation.

# 12. Secure provider connection

Use reference image `04-provider-connection.png`.

User flow:
1. Open the provider's official website/docs/key-management page.
2. Authenticate with that provider's own supported official OAuth when implemented, or paste the key with explicit user action.
3. Validate via safe official read-only endpoint where available.
4. Save through the existing owner/workspace-scoped encrypted Provider OS.
5. Synchronize models via existing canonical discovery/adapters.
6. Select a discovered model and make it available through existing runtime.
7. Show real success/failure/blocker and last test time.

Critical security:
- KNOuX Google/GitHub sign-in does not automatically authorize provider account/key access.
- Never scrape keys, intercept secrets, retrieve another provider's API keys without official authorization, or claim one-click key extraction.
- Never send plaintext credential to a client log, browser storage, analytics, telemetry, URL or error text.
- Keep encryption/service-role keys server-side only.
- Preserve RLS, CSRF/origin controls, owner/workspace scoping and audit.
- Never use a billable completion as a hidden key test.
- A real generation test that may incur charges needs explicit user acknowledgement.
- Do not return ciphertext or plaintext to browser.
- Credential replacement/revocation invalidates stale connection/discovery evidence according to existing Provider OS behavior.

# 13. Coding Agents

Use reference image `05-coding-agents.png`.

Show separately:
- actual local/installed coding agents measured by the existing `agent-inventory`;
- verified hosted agent platforms with documented evidence and access type;
- agent models, tooling and CLI metadata only where actually discovered;
- supported capabilities and policy grants;
- connection/authentication status;
- execution availability.

Reuse Provider OS agent inventory/profile/permission concepts when appropriate. Do not present a cloud service as a locally installed agent. Do not claim an agent can run a command, access a repository, write files, or use plugins/MCP unless a trusted adapter and permission path actually exist. Default-deny permissions; keep explicit ASK/ALLOW controls and audit.

# 14. KNOUX-managed runtime and the owner's "Jomine 2.0"

The first overview reference includes a side panel labeled "Jomine 2.0" and shows a 24-hour access concept. Treat these as owner requirements/design hints, not proof of technical state.

The exact model identity and implementation have NOT been identified in the source searches performed while preparing this brief. Do not silently assume that "Jomine" means Gemini 2.0 or any other model.

Trace the current deployed implementation across:
- app/client source;
- Next.js server routes;
- Supabase Edge Functions;
- Supabase migrations/tables;
- active Supabase project configuration and deployment;
- runtime/provider adapter identifiers;
- environment variable NAMES only (never output secret values);
- official model endpoint and server logs/health evidence.

Preserve any already-working integration. Do not replace it or add a duplicate route/provider if the real integration is present.

If the exact integration cannot be found or proven, report the discrepancy as a blocker and do not ship a fake Jomine panel, fake streaming response, or invented quota.

Where an actual KNOUX-managed shared inference credential exists, implement secure server-side per-user use:
- user auth;
- explicit entitlement and fair-use policy;
- per-user request/token/concurrency limits;
- abuse/rate protection;
- timeouts and cancellation;
- usage/cost measurement and quota feedback;
- provider quota and availability monitoring;
- safe fallback only to a genuinely configured alternative;
- owner secret never returned to browser.

"24 hours" means service access intent, not unlimited usage or a guarantee of provider uptime. Never promise free unlimited or uninterrupted use unless funded, quota-supported and operationally verified. State real limits.

# 15. Notifications

Use the existing notification/account capabilities if available. Inspect before creating anything new.

Events may include:
- new evidence-verified free offers/models;
- offer/quota terms changed;
- user trial expiration reminders;
- user quota threshold/reset;
- connection failure/recovery;
- model/provider deprecation;
- source freshness degradation.

Persist notifications and preferences. Respect user consent, authentication and account ownership. Never invent activity-feed events or show hardcoded "2 minutes ago" entries.

# 16. Visual and interaction direction

The references are the owner-approved authority for the overall experience.

- Preserve official KNOuX mark, logo assets and parent-brand identity.
- Use the existing KNOuX Store/Build shell; no second app/sidebar.
- Keep the cosmic dark aesthetic with violet/purple identity, luminous blue/cyan map accents, and restrained premium glow.
- The overview map is central and large.
- Use strong page hierarchy, readable metrics and dense but legible detail panels.
- Keep map, cards and data legible at desktop and mobile sizes.
- Match screenshot intent, not exact screenshot sample data.
- Use reusable components, existing motion conventions and existing design tokens.
- Use real motion with reduced-motion support; avoid GPU-heavy perpetual particles.
- No broken-image state, placeholder logo, monogram instead of approved artwork, or false "live" indicator.
- Ensure accessible labels, keyboard focus, touch targets, contrast and screen-reader alternatives.
- No page-level or internal unintended horizontal overflow.

The screenshots are references only. They are not production illustrations to display as a flattened dashboard image; recreate the intended interface with actual React components and live data.

# 17. The implementation sequence — integrated vertical slices

Follow `IMPLEMENTATION_STAGES.md`. Short summary:

**Stage 0 — Forensic baseline and preservation.** Preview, Git/worktrees/PRs, branch state, source map, relevant old work; no product code changes until baseline is recorded.

**Stage 1 — Section shell + truthful live status.** Establish section route/navigation, shared visual frame, real loading/auth/error states and first live provider/model/provider-OS API connection. No fake dashboard counts.

**Stage 2 — Free-offer and evidence vertical slice.** Add additive schemas/validation/repository/API and the actual offers/evidence UI together. Demonstrate source provenance and classification.

**Stage 3 — Overview + interactive map.** Add grounded geo/region contract and geo API together with the map, detail overlays, filters, accessible list alternative and map tests.

**Stage 4 — Provider discovery and detail.** Real provider search/filters/detail, free terms and source-backed provider cards.

**Stage 5 — Model Explorer.** Real normalized models, free eligibility, adapter/routing state, filters and model details.

**Stage 6 — Provider connect.** Existing Provider OS, official links/OAuth or explicit pasted key, vault, safe validation, sync and selection; all user states included.

**Stage 7 — Coding Agents.** Existing measured inventory, separate hosted-agent catalog if evidence exists, policy/capability display and real execution connectors only.

**Stage 8 — KNOUX-managed runtime.** Only after the exact Jomine 2.0 integration is traced and verified; authenticated streaming/runtime, quotas, usage and abuse protection.

**Stage 9 — Monitoring, scheduled refresh and notifications.** Real scheduler/scan records/source changes/quota monitoring and user preferences; verify scheduled service actually runs.

**Stage 10 — Complete regression and rollout.** Accessibility/responsive, integration/E2E, CI, visual review, feature gating, commit/PR/merge/deployment per project rules.

For EACH stage, perform all of the following before advancing:
1. Inspect the matching reference and relevant existing code.
2. Implement the schema/service/API or data source necessary for the slice.
3. Implement the matching page/components/styles/interactions at the same time.
4. Connect every control to real server behavior.
5. Implement truthful loading, error, empty, unavailable, stale, unauthorized and success states.
6. Add/update unit/integration/E2E tests.
7. Run the actual Preview and verify visuals/behavior.
8. Record evidence and update the stage checklist.
9. Preserve working changes in Git before moving on, using safe commits/branches that do not overwrite current work.

# 18. API contract and backend rules

Extend canonical APIs where possible. Reuse the existing route patterns and `providerRequest` authorization boundary as appropriate.

If a new route is needed, document the schema and ownership/authorization requirements. Use pagination, deterministic filtering/sorting, bounded request bodies, no-store for sensitive endpoints, origin checks, rate limits and consistent error shapes.

Possible new domains/endpoints may include:
- public/authenticated free-offer catalogue;
- provider/model details;
- evidence and freshness;
- geographic provider locations/coverage;
- scan status and operator refresh;
- user's connection status and usage;
- notification history/preferences;
- KNOUX runtime conversation endpoint if the real model route does not already exist.

These are capabilities, not permission to create duplicate endpoints. Inspect actual routes before choosing names. Do not duplicate `/api/build/ai/models` or Provider OS just to create a branded parallel API.

# 19. Testing and acceptance

Use installed project scripts and tests. At minimum execute appropriate:
- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run test:e2e` where relevant
- `npm run build`
- relevant CSS/asset/control audits and security tests.

Cover:
- free classification and unknown cases;
- trial activation/expiry/reset calculations;
- evidence provenance and stale data;
- idempotent discovery and duplicate resolution;
- provider/model filtering and pagination;
- geolocation semantic distinctions;
- map interactions and accessible fallback;
- user/workspace ownership;
- CSRF/origin/rate limits;
- secrets never returned/logged;
- credential connect/replace/revoke and model sync;
- real runtime/quota behaviors;
- notification ownership/consent;
- responsive widths and keyboard/accessibility;
- Build/Providers/Models regression.

Use test doubles only in isolated tests. No seeded fake provider records in production and no mocked API success in the real UI.

Test widths at 1920, 1440, 1280, 1024, 768, 430, 390 and 360 px. Inspect browser console/network errors. Verify each screenshot came from the exact build/branch under test.

# 20. Rollout and delivery

Implement behind a safe feature flag or staged route visibility if needed. Do not destabilize the existing providers/models pages.

Do not merge an incomplete section. Follow the repository's branch/PR/CI convention. Before final push:
- inspect Git diff and untracked inventory;
- verify no secrets, screenshots with sensitive information, temp files or unrelated changes were staged;
- preserve the existing 22+ unique user artifacts;
- commit only feature work and intended instructions/reference assets;
- push the correct branch;
- verify remote SHA and CI;
- open/update PR and use normal merge/deploy policy.

No cleanup of existing branches/worktrees/caches is part of this assignment. Do not delete anything without evidence and owner permission.

# 21. Final report must be factual

Report:
- exact initial and final HEAD;
- branch, remote SHA, PR, CI/deployment status;
- feature stages completed and not completed;
- new/changed files and migrations;
- verified provider/offer source coverage;
- actual scheduler and latest completed scan;
- map coordinates source coverage and meaning;
- working connection/test paths;
- actual Jomine discovery result;
- real quota/cost/abuse guard behavior;
- tests/build/preview/screenshots;
- known blockers and remaining work.

Do not call the feature "done", "live", "24/7", "worldwide complete", "free forever" or "production-ready" without evidence supporting that exact claim.

**Start with Stage 0 in the current repository. Execute one complete, tested, integrated vertical slice at a time. The coding, visual design, interaction, data and integration are one responsibility.**
