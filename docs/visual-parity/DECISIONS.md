# Visual Parity — Decisions and Protected Scope

## Baseline and authority

| Decision | Rationale | Evidence / scope |
|---|---|---|
| Use the real source router as the route inventory | Prompt route counts are not authoritative | Generated from 80 files under `src/app/**/page.tsx`; see ROUTE_MATRIX.md |
| `REFERENCE_BACKED` is mapping status only | A mapped PNG does not prove the live route matches | Each route remains `implementationParity: NOT_ASSESSED` until production capture and image comparison |
| Keep current Build arrival protected | Existing living KNOUX arrival/particle wordmark is accepted product identity | `/build`; current source must not be replaced or simplified |
| One Provider Center, multiple modes, one primary reference | Constellation is the PRIMARY; Intelligence Catalog is a named state VARIANT for the same route | `/build/providers`; manifest stores exactly one primary plus one variant; capture both through the actual UI control; do not create competing Provider pages |
| Treat Build V3 IDs as stable IDs; never infer missing image presence | Index and extracted pack have known source gaps | 32 indexed records; 22 original PNGs present; 10 original files absent |
| Treat supporting pack metadata as references only when file bytes match | A ZIP inventory does not place original bytes into this checkout | 30 entries; 7 hashes found in existing image packs; 23 not present by SHA-256 |
| Visual Library HTML is an interactive source, not a screenshot | Must be rendered before a comparison and cannot lend its branding/copy | 14 folders have index.html; 05 is JS-only and 11 has no visual file |
| Do not touch the parallel integration worktree | It contains uncommitted StoreFront/CSS/E2E work | `K:\Knoux Projects\KNOuX Store\.worktrees\main-integration` remains untouched |
| Preserve all pre-existing uncommitted and untracked QA work | Existing parity artifacts are evidence, not disposable scratch | `qa/build-parity/**` and modified `e2e/build-workspace-reference.spec.ts` remain untouched |
| Keep this task on its current branch | Current branch is 8 commits ahead of origin/main and 0 behind | HEAD and origin/main recorded in generated REFERENCE_MANIFEST.json |

## Protected surfaces

- Home arrival / particle hero.
- Current living Build arrival hero and canonical KNOUX wordmark/mark.
- KNOUX signature transition.
- Product Cinematic V2.
- About Origin Room/Lamp and authentic founder portrait.
- Any accepted page not explicitly reopened by an owner-approved scope.

A reference can refine a protected surface only within an explicitly reopened scope; it cannot replace the accepted composition.

## Mapping and implementation decisions

- A route with no approved primary remains NO_REFERENCE or SUPPORTING_ONLY. Use a restrained system-consistent extension; never invent metrics, runtime states, client names, provider health, products, prices or releases.
- The two redirect aliases under Build stay redirect-only.
- The deployment reference's invented LIVE/version labels must never be copied into runtime.
- The Build terminal and PowerShell pages share one canonical runtime.
- Supporting references contribute only named traits; they cannot be promoted into primary authority.
- Reference originals stay read-only and are never copied into public/shipped assets.

## Capture decisions

- Visual evidence must be produced from `next build` + owned `next start`, never the dev server.
- Every record must bind to the exact Git HEAD and reference SHA.
- Normal-motion and prefers-reduced-motion states are captured separately.
- `/build/providers` has named `constellation` and `catalog` states. The catalog state is entered through the accessible `Open the provider catalog` button; it is not simulated by DOM mutation.
- If a page has no authored visual anchors, the capture records the first `h1` as `page-title` and the `main` element as a region anchor.
- Provider owner-curation image `knoux_provider_constellation_dashboard.png` is the sole primary; `knoux_provider_intelligence_dashboard.png` is a named catalog-state variant. Their original bytes remain read-only.
- DPR is 1 unless a reference explicitly requires another DPR.
- Screenshot comparison reports image dimensions, anchor alignment, MAE and changed-pixel ratio. These are measurements, not subjective parity claims.

## Build visual recovery — 2026-12-10

| Decision | Rationale | Evidence |
|---|---|---|
| The Living K is a shared engine over `knouxMark.ts`, never a redrawn logo | The official geometry is the only permitted mark | `src/components/build/dev/KnouxLivingSignature.tsx` |
| `held` survives reduced motion; only animated states become `still` | A blocked surface must stay muted, and reduced motion only removes motion | component + `e2e/build-living-signature.spec.ts` |
| The live wordmark is no longer the landing subject | It competed with the canonical mark; the reference composition is orbital | `HeroBuild.tsx`; `KnouxWordmark.tsx` kept in the tree but unused |
| The glossy floor fades before the limb | An opaque floor painted the frame's only strong light source out of the composition | `build-hero.module.css` |
| The recovery is committed on `feat/build-living-signature` | The shared working tree had moved to the ops ledger branch before this work committed | six commits on `9a92d8c`; nothing pushed |
