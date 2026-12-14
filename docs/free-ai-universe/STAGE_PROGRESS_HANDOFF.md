> ARCHIVED HISTORICAL RECORD — 2026-12-14. This file describes the previous isolated-worktree workflow and is evidence only; it is not a current instruction. All active work runs from Base on the shared branch. Follow AGENTS.md and the updated ISOLATED_WORKSPACE_HANDOFF.md.

# KNOUX FREE AI UNIVERSE — Implementation Progress & Handoff

Date: 2026-12-13
Execution root: `K:\Knoux Projects\KNOuX Store\.worktrees\free-ai-universe-isolated`
Branch: `feat/free-ai-universe-isolated`
Base commit: `062acb8ef649b04b2f4c067927304987832a0fca`

## What is implemented

Route: `/build/free-ai-universe` (Build shell destination "Free AI Universe").

Five reference-aligned views, driven by real endpoints:

1. Overview — hero, six measured stat tiles, region explorer, filter rail,
   illuminated dot-matrix world map (clustered headquarters markers),
   region/provider detail, latest evidence list, provider tabs + cards,
   and an honest "KNOUX Runtime — integration not verified" panel.
2. Provider Discovery — filter pills, provider cards, right detail workspace
   (Overview / Offers / Free plan / Setup guide / Statistics).
3. Model Explorer — capability chips, eligibility segments, canonical model
   list joined to provider free classification, runtime preview panel.
4. Connection — provider hero with verification badge, tabs, Provider Overview /
   Free plan / Connect (4 numbered steps) cards, available models, sources.
5. Coding Agents — measured inventory only, pipeline, create-agent panel,
   performance, active agents, bindings, templates.

Data & backend:

- `src/lib/free-ai-universe/{types,classify,catalog,service,repository}.ts`.
- Curated, evidence-backed catalogue: 16 providers, 17 offers, HQ geo facts.
- Evidence-downgrade rule: a positive free classification without a source is
  presented as UNKNOWN (`effectiveClassification`).
- Nullable quota/trial fields kept `null` (unknown), never `0`.
- Additive Supabase migration
  `supabase/migrations/20261213120000_free_ai_universe.sql`
  (offers, evidence, geo facts, trial activations, notifications,
  preferences, scan runs; RLS; owner-scoped user tables; public-read catalogue).
- APIs:
  - `GET /api/build/free-ai-universe` (rate-limited, no-store, optional owner connections)
  - `GET /api/build/free-ai-universe/providers/[providerId]` (404 on unknown)
  - `POST /api/build/free-ai-universe/refresh` (origin check + build guard, idempotent upsert)

## Evidence captured

- `npm run typecheck` — PASS (exit 0).
- `eslint` on all new files — PASS (0 problems).
- Feature tests `tests/free-ai-universe.test.mjs` — 16/16 PASS.
- Targeted regression (`build-routing`, `css-integrity`, `design-tokens`,
  `build-connected`) — 47/47 PASS.
- Full suite `npm test` — 1400 pass / 14 fail; all 14 failures are the
  production-server tests that require a `.next` production build (see blockers).
- Preview on port 3411 (`next dev --webpack`): `/build/free-ai-universe` HTTP 200;
  `/api/build/free-ai-universe` HTTP 200; screenshots captured for all five views;
  no component console errors (only environmental 409/503 from provider-os/models
  endpoints with no service-role key configured).

## Local preview

- Command (isolated, no shared config touched):
  `KNOUX_WORKSPACE_ROOT=<worktree> NEXT_DIST_DIR=.next-free-ai-universe next dev --webpack --port 3411`
- Ports 3000 and 3400 were not touched.

## Production build (blockers resolved)

`npm run build` now completes with exit 0 and all four Free AI Universe routes
are in the production route table (`/build/free-ai-universe` and the three
`/api/build/free-ai-universe*` endpoints).

What was fixed, each change inside this worktree only:

1. **CSS-module "pure selector" errors.** Six selectors in four modules targeted
   elements owned by other components (the document, the shell chrome, the
   companion launcher, the runtime console), so they had no local class and
   were rejected at build time. They moved verbatim into a small global
   stylesheet, `src/components/build/dev/dev-companion-overrides.css`, imported
   by `src/app/build/layout.tsx`; the rules stay scoped to their own surfaces.
   Files touched: `one-platform.module.css`, `release-center.module.css`,
   `runtime-hero.module.css`, plus the two files already scoped for the Preview
   (`preview-workspace.module.css`, `SentinelSpotlight.module.css`).
2. **Turbopack cannot resolve `next` through the `node_modules` junction.**
   Turbopack stops at the worktree→`Base\node_modules` junction and reports
   `Could not find the Next.js package`. The only root Turbopack accepts for that
   layout is the shared `Base` checkout, which this task must not write into.
   `package.json`'s `build` script now runs `scripts/build.mjs`: it detects the
   shared-junction layout and builds with webpack, which resolves the same
   packages through the junction and writes only into the worktree. On a normal
   checkout (real `node_modules`) it builds with the default Turbopack bundler,
   so nothing changes for CI or production.
3. **Production-server tests.** With a real `.next` build present, the full suite
   now runs end to end.

### Evidence after the fix

- `npm run build` — exit 0, webpack bundler selected for this junction layout.
- `npm test` — **1414 / 1414 pass, 0 fail** (was 1400 pass / 14 fail before the
  build existed).
- `npm run typecheck` — exit 0. `eslint scripts/build.mjs` and the feature
  sources — exit 0.

## Explicitly not done / not claimed

- No provider/model/quota/geo fact was fabricated; every positive free claim has
  at least one official-source evidence record.
- The KNOUX managed runtime identity ("Jomine 2.0") remains unverified; no fake
  runtime panel, streaming or quota was shipped.
- No credentials were read, copied or logged. No dependency was installed.
- No merge/cherry-pick into Base or the Market branch was performed.
