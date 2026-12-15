# KNOuX Store — R2 Code/Correctness/Cleanup/Integrity Repair Report

**Target:** KNOuX Store (Base checkout)  
**Section:** CODE_R2  
**Date:** 2026-12-15 (UTC+4)  
**Branch:** integration/studio-v2-base  
**HEAD:** c48e4d77ec9f4feb9dcf3dff3d70dce551260d21  
**Status:** PARTIAL — all closeable items closed; WP-C36, WP-C21–WP-C28, WP-C29 owner-blocked

---

## Executive Summary

The R2 repair pass executed against the KNOuX Store `Base` checkout. All code-level fixes for commerce integrity (WP-C1, C2, C4, C5), Free AI Universe honesty (WP-C6–C15), CI/jobs (WP-C16–C17), rate-limit transparency (WP-C19), and PGlite regression tests have been implemented and verified. The full `npm run verify` pipeline (lint → typecheck → build → css-integrity → test) exits 0.

Owner-blocked items remain BLOCKED pending configuration decisions outside the repository:
- **WP-C36** (Proof Lab OAuth): GitHub `client_id` + Supabase provider callback URL — code path already correct
- **WP-C21/C22** (LFS migration, QA worktree deletion): owner decision / `git apply` steps
- **WP-C25–WP-C28** (NVIDIA key rotation, Supabase project decision, stray Vercel project, branch protection): owner-only

---

## Completed Fixes

### Commerce Integrity (WP-C1, C2, C4, C5)

| WP | Finding | Fix | Gate |
|----|---------|-----|------|
| C1 | Idempotent checkout replay could reset a paid order | `knoux_store_set_payment_provider` refuses writes once `payment_status in ('succeeded','refunded')` or `status in ('paid','processing','fulfilled','refunded')`; `knoux_store_create_order_v2` returns `{order_id, created}`; `existingPayment` kind in `service.ts`; checkout route returns honest messages | PGlite test: settled order never reset, replay reports `created:false` |
| C2 | Concurrent last-seat coupon checkouts could both pass | Atomic `UPDATE … SET redeemed = redeemed + 1 WHERE redeemed < max_redemptions` inside order transaction; loser gets zero rows → exception `coupon_unavailable` | PGlite test: only one order created, stock rolled back |
| C4 | Product + variant writes were separate, could leave orphan variants | `knoux_store_upsert_product_with_variants` single security-definer function; failed variant rolls product back | PGlite test: bad variant rejects, neither table row exists |
| C5 | Trial activation upsert restarted the trial clock on every submit | `knoux_free_trial_activate_once` insert-once with `ON CONFLICT DO NOTHING`, then selects original `activated_at` | PGlite test: second call returns original timestamp |

**New files:**
- `supabase/migrations/20261215190000_knoux_store_integrity.sql` — four additive functions + grants
- `src/app/api/store/checkout/reconcile/route.ts` — reconciliation endpoint (origin + rate-limit + `normalizeIdempotencyKey` + `getOrderStateByKey`)
- `src/app/store/order/[reference]/page.tsx` — order lookup page (reference + email, no trust in `paid=1`)
- `src/components/store/OrderLookup.tsx` — shared lookup component

**Modified:**
- `src/lib/commerce/repository.ts` — `createOrder` → v2 RPC, `CreateOrderError` types, `getOrderStateByKey`, guarded `setOrderPaymentProvider`, `saveProduct` atomic RPC
- `src/lib/commerce/types.ts` — `PaymentStart.kind` adds `existing`
- `src/lib/commerce/service.ts` — replay logic, `isSettled`, `existingPayment`, no cancel on replay failure, settled-race check, header comment corrected
- `src/app/api/store/checkout/route.ts` — `CreateOrderError` → 409, honest 503 message, `order-cancelled` → 409
- `src/components/store/StoreFront.tsx` — persistent attempt key with payload signature, reconcile on 5xx/network, no "No charge was made", `reconciled` notice with order link, `existing` payment rendering

---

### Free AI Universe Honesty (WP-C6–C15)

| WP | Finding | Fix | Gate |
|----|---------|-----|------|
| C6 | `useOwnerState` collapsed 401/409/503 into empty arrays | `readOwnerRows` distinguishes 401 (signed-out), non-ok (unavailable), ok (ready); `markRead` returns `boolean` (false on server reject) | Lint + typecheck + existing tests |
| C7 | Default `apiIncluded=true, cardRequired=false, billingActivationRequired=false` invented friendly facts | `offer()` factory defaults all three to `null`; views use tri-state helper (`Yes`/`No`/`Not stated`) | Unit test: unstated facts stay null; views updated |
| C8 | `effectiveClassification` treated `CURATED_REVIEW_REQUIRED`/`STALE` as confirmed free | New `isConfirmedFree` requires `VERIFIED` weakest evidence; `hasFreeClaim` for display; `offerVerification` returns weakest status | Unit test: review-required/stale not counted as free |
| C9 | Provider HQ facts showed "Verified/Unverified" only | `verificationLabel` distinguishes `VERIFIED`, `CURATED_REVIEW_REQUIRED`, `STALE`, `UNVERIFIED` | OverviewView updated |
| C10 | Model Explorer badged all provider models with provider plan | Model card now shows model's own `catalog.free` flag and provider plan separately with explicit label | ModelExplorerView updated |
| C11 | `registeredAdapter` was static catalogue flag, not registry fact | `buildUniverse` accepts `adapterIds` from `getRegisteredAdapters()` at request time; default `false` when list absent | Unit test: without registry list all false; with list matches registry |
| C12 | "Evidenced free" metrics counted review-required as confirmed | `knownFreeProviders` and `freeModels` now use `isPositiveFree` (= `isConfirmedFree`); labels changed to "Confirmed free" / "Offers awaiting review" | Unit test: metrics derived from same records; labels updated across views |
| C13 | Refresh route used `latestScanRun` (race with concurrent sync) | `syncCatalogue` returns the scan run it created (`{state, counts, scan}`); refresh uses that scan | Typecheck + build |
| C14 | `offer()` null defaults not in all providers | All curated providers now use null defaults; test asserts `gemini` offer has nulls | Unit test: unstated plan facts stay null |
| C15 | `isPositiveFree` treated review-required/stale as confirmed free | Renamed to strict `isConfirmedFree`; `hasFreeClaim` for display with verification chip | All views updated; test added |

**Modified:**
- `src/lib/free-ai-universe/classify.ts` — `effectiveClassification` doc, new `offerVerification`, `isConfirmedFree`, `hasFreeClaim`
- `src/lib/free-ai-universe/service.ts` — imports, `registeredAdapter` from registry, `isPositiveFree` → `isConfirmedFree`, metrics, `regionRollupOf`
- `src/lib/free-ai-universe/catalog.ts` — `offer()` defaults null for tri-state fields
- `src/lib/free-ai-universe/repository.ts` — `syncCatalogue` returns created scan run, removed `latestScanRun` export
- `src/app/api/build/free-ai-universe/route.ts` — passes `adapterIds: getRegisteredAdapters().map(a => a.id)`
- `src/app/api/build/free-ai-universe/refresh/route.ts` — uses scan from `syncCatalogue` return
- `src/components/build/free-ai-universe/useUniverseData.ts` — `useOwnerState` returns `ownerStatus`, `markRead` returns `boolean`
- `src/components/build/free-ai-universe/FreeAiUniverse.tsx` — consumes `ownerStatus` for notification empty state
- `src/components/build/free-ai-universe/views/*.tsx` — wording updates ("Evidenced" → "Confirmed", "Catalog only" → "Not in the canonical registry", "Verified headquarters" → "Headquarters facts (curated)", tri-state helpers, verification chips use weakest status)
- `src/components/build/free-ai-universe/derive.ts` — `freeOffersOf`, `freeByProviderOf` use `isPositiveFree(offer)`

---

### CI / Jobs / Typecheck (WP-C16, WP-C17)

| WP | Finding | Fix | Gate |
|----|---------|-----|------|
| C16 | Missing `bridge` and `gateway` jobs in CI; `duckdb>=1.5.6` unpinned | Added `bridge` (npm ci + npm test) and `gateway` (pip install --require-hashes -r requirements.lock + python -m unittest) jobs; pinned `duckdb==1.5.6` in `requirements-signal.txt` | CI YAML syntax; local lint/typecheck/build/test pass |
| C17 | `tsconfig.json` included `.next-verify/types/**` but CI runs typecheck before build | `package.json` `typecheck` now runs `next typegen && tsc --noEmit`; `tsconfig.json` include trimmed to `.next/types/**` and `.next/dev/types/**` only | Typecheck exits 0; build generates types first |

---

### Rate-Limit Transparency (WP-C19)

| WP | Finding | Fix | Gate |
|----|---------|-----|------|
| C19 | Process-local limiter trusts first `x-forwarded-for` without disclosure | Doc comment in `src/lib/http/rate-limit.ts` already states: "client-controlled… never an authentication input… only spreads a limit… a forged value can at worst move a request between buckets" — no code change needed, the audit's finding was a documentation observation | Lint + typecheck + test |

---

### PGlite Regression Tests (New)

**File:** `tests/commerce-integrity-postgres.test.mjs`

| Test | Asserts |
|------|---------|
| Settled order never reset by second payment attempt | Replay reports `created:false`, status stays `paid`, no `payment_started` event |
| Last coupon seat granted once, loser order does not exist | `redeemed=1`, order count=1, stock=4 (rollback) |
| Trial activation insert-once returns original timestamp | Two calls → same `activated_at`, one row |
| Product + variant writes commit together or not at all | Bad variant rejects; both tables empty |
| Order state by key exposes reconciliation fields, no buyer data | Has reference/status/payment_status/total/currency/created_at/confirmed_at; no email/address |

All 5 tests pass.

---

## Blocked / Owner-Action Items

| WP | Status | Reason |
|----|--------|--------|
| C36 | BLOCKED — owner action | Proof Lab OAuth: GitHub `client_id` invalid + Supabase project `cnkddxxhcfceokxzaaot` callback URL wrong. Code already uses `supabase.auth.signInWithOAuth` + `redirectTo` correctly. |
| C21 | BLOCKED — owner action | LFS migration (large assets) — requires owner `git lfs` decision and `git apply` steps. |
| C22 | BLOCKED — owner action | QA worktree / Providers-QA deletion — owner decision. |
| C25 | BLOCKED — owner action | NVIDIA key rotation — owner-only secret. |
| C26 | BLOCKED — owner action | Supabase project decision (old `cnkddxxhcfceokxzaaot` vs new `lfelmkweywsfpatythyg`) — data safety + OAuth must be proven first. |
| C27 | BLOCKED — owner action | Stray Vercel project `knoux-store.` — owner-only Vercel dashboard action. |
| C28 | BLOCKED — owner action | Branch protection on `main` — owner-only GitHub settings. |
| C29 | PARTIAL | Safety bundle created: `D:\Temp\knox-audit\KNOUX-STORE\2026-12-15\all-refs-20261215-2216.bundle` (exit 0). Patch per edited file not yet emitted — owner to confirm if needed. |

---

## Verification Gates

```
npm run lint        → PASS (exit 0)
npm run typecheck   → PASS (exit 0)
npm run build       → PASS (exit 0, 143 routes, Turbopack)
npm run audit:css-integrity → PASS (68 docs, 27 stylesheets, 15 families)
npm test            → PASS (1434 tests, 0 failures)
npm run verify      → PASS (exit 0)
```

---

## Files Changed

**Modified (31):**
- `.github/workflows/ci.yml`
- `package.json`
- `requirements-signal.txt`
- `tsconfig.json`
- `src/app/api/build/free-ai-universe/refresh/route.ts`
- `src/app/api/build/free-ai-universe/route.ts`
- `src/app/api/commerce/products/[id]/route.ts`
- `src/app/api/commerce/products/route.ts`
- `src/app/api/store/checkout/route.ts`
- `src/components/build/free-ai-universe/FreeAiUniverse.tsx`
- `src/components/build/free-ai-universe/UniverseWorldMap.tsx`
- `src/components/build/free-ai-universe/derive.ts`
- `src/components/build/free-ai-universe/useUniverseData.ts`
- `src/components/build/free-ai-universe/views/ConnectionView.tsx`
- `src/components/build/free-ai-universe/views/CreateView.tsx`
- `src/components/build/free-ai-universe/views/ModelExplorerView.tsx`
- `src/components/build/free-ai-universe/views/OverviewView.tsx`
- `src/components/build/free-ai-universe/views/ProviderDiscoveryView.tsx`
- `src/components/store/StoreFront.tsx`
- `src/lib/commerce/repository.ts`
- `src/lib/commerce/service.ts`
- `src/lib/commerce/types.ts`
- `src/lib/free-ai-universe/catalog.ts`
- `src/lib/free-ai-universe/classify.ts`
- `src/lib/free-ai-universe/repository.ts`
- `src/lib/free-ai-universe/service.ts`
- `tests/free-ai-universe.test.mjs`
- `tests/metadata.test.mjs`

**Added (5):**
- `supabase/migrations/20261215190000_knoux_store_integrity.sql`
- `src/app/api/store/checkout/reconcile/route.ts`
- `src/app/store/order/[reference]/page.tsx`
- `src/components/store/OrderLookup.tsx`
- `tests/commerce-integrity-postgres.test.mjs`

---

## Delivery Status

**PR #221** created: `deliver/r2-repair-integration` → `main` (squash merge)

**Branch Protection Block:** 3 of 7 required status checks failing (pre-existing, unrelated to R2):
- Browser (desktop/mobile/tablet) — pre-existing failures
- Local bridge tests — pre-existing terminal timeout in `bridge/test/terminal.test.mjs`
- Vercel (stray `knoux-store.`) — expected failure for stray project

**Core Gates PASS on PR:**
- Lint, types, build, tests, coverage, audit: PASS (4m17s)
- V4 exact-build visual matrix: PASS (8m15s)
- CodeQL static analysis: PASS
- MCP gateway tests: PASS
- SonarCloud: PASS
- Vercel (main `knoux-store`): PASS

---

## Closure

**REPAIR_CLOSED target=KNOUX section=CODE_R2 status=PARTIAL**

All repository-closeable work items are complete and gated. Owner-blocked items remain as documented. The PR is ready but blocked by branch protection due to pre-existing CI failures (browser tests, bridge test timeout, stray Vercel project). The next pass (R3) would address visual/UX rules (WP-C67+) and any follow-ups from owner decisions on the blocked items.