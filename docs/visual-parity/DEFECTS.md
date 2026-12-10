# Visual Parity — Defect and Gap Ledger

Status baseline: HEAD `c30fb943122f06fb34788d4b53d1647f1ed94ef2` on `feat/living-knoux-hero`.

A narrow anonymous production smoke was captured for `/build/providers` at `1440x900`, reduced motion, using `phase0-provider-smoke-revalidated-20261210` (build ID `XcVIuFGDr1wlVYfCfxIrs`): HTTP 200, overflow 0px, 0 page errors, 0 failed requests, 0 unexpected responses, 0 unexpected console records, 5 expected 401 auth refusals.

A two-state production capture was completed at the exact owner-reference viewport `1672x941`, reduced motion, run `provider-two-state-1672-reduced-20261210` (build ID `ucLVMO31k0qF63sh4Ouf6`). Both `/build/providers` states returned HTTP 200, overflow 0px, 0 page errors, 0 unexpected console errors, 0 unexpected responses, 0 failed requests and 0 screenshot failures; each had 5 expected anonymous 401 refusals and 9 hashed provider-logo assets. A further responsive production run `provider-responsive-two-state-20261210` (build ID `X90Nc_OdvWZPRy1HAKt06`) completed all 36 cases: 9 widths (`1440,1366,1280,1024,768,390,360,320,1920`) × 2 states (`constellation`,`catalog`) × 2 motions (`normal`,`reduced`). All 36 returned HTTP 200; overflow, page errors, unexpected console errors/responses, failed requests and screenshot failures were all 0. Each anonymous case recorded 5 expected 401 refusals, 180 total. Both runs completed with exit code 0. This is anonymous route/runtime evidence only, not an authenticated provider-state test.

Same-size reference comparisons were generated for both states using the `page-title` anchor. Constellation: reference anchor `(478,107)`, capture anchor `(463,56)`, translation `(15,51)`, mean absolute RGB error `36.2650/255`, changed pixels `55.2232%`. Intelligence Catalog: reference anchor `(463,99)`, capture anchor `(485,287)`, translation `(-22,-188)`, mean absolute RGB error `45.1721/255`, changed pixels `75.2641%`. These are deterministic sRGB pixel-difference metrics, not perceptual scores. The catalog heading's first `h1` maps to a different vertical composition; the large translation and 75.26% changed-pixel ratio corroborate the visually observed layout gap. Neither state is pixel-parity verified.

Focused Desktop E2E on the same HEAD: `e2e/build-providers-reference.spec.ts` passed 5/5 (orbital field, hover pause, reduced-motion stop, dossier tab switching, 390px overflow). `e2e/provider-os.spec.ts` passed 2/2 selected contract tests (provider connect/catalog discovery; profile switching, disable and write-only credential rotation). These are targeted suites only; no claim is made for the full E2E suite or live external credentials.

A separate multi-route Build batch run was interrupted after 11 partial records; its `run.json` has no `completedAt` or summary and is not a completed baseline. It is retained as partial evidence only. All routes other than `/build/providers`, their state variants, RTL behavior and the broader Batch 1 E2E/unit/typecheck/lint gates remain pending.

## Reference pack integrity

| Pack | Manifest entries | SHA-256 verified | Missing | Mismatch | Result |
|---|---:|---:|---:|---:|---|
| Approved Store 2026-11-23 | 13 | 13 | 0 | 0 | VERIFIED |
| Owner Cosmic Expansion 2026-11-24 | 10 | 10 | 0 | 0 | VERIFIED |
| NSIS originals | 10 | 10 | 0 | 0 | VERIFIED |
| Owner Curation originals 2026-11-24 | 29 | 29 | 0 | 0 | VERIFIED |
| Build V3 index | 32 | 22 present PNGs | 10 | 0 identified | PARTIAL |
| Build Supporting manifest | 30 | 7 present by SHA-256 | 23 | 0 present mismatches | PARTIAL |

The generated REFERENCE_MANIFEST.json contains the computed hashes, expected hashes, paths and per-file results. Do not modify source references to make these rows pass.

## Build V3 missing originals

The source index lists 32 records while this working tree contains 22 PNGs. The 10 absent indexed records are IDs 01–10 (the Arabic-named 17 November 2026 ChatGPT PNGs). The expected filename is preserved in the generated manifest; mark each as BLOCKED_REFERENCE_MISSING. Do not substitute a generated image or an unrelated Build V3 screen.

Affected dedicated views in the master map:
- ID 01 / Build arrival: current accepted arrival remains PROTECTED; a newer owner curation and approved/NSIS imagery supports the current surface.
- ID 02 / Engineering overview: missing; NSIS 82230 is banner-only and ID 11 is Agents-subview-only.
- ID 03 / Providers: missing supporting Build V3 image; present owner-curation Provider Center is the primary.
- ID 04 / Models: missing supporting Build V3 image; present PM-5 owner image is primary.
- ID 05 / Router: missing supporting Build V3 image; present owner Router image is primary.
- ID 06 / Docs: missing dedicated primary.
- ID 07 / Settings: missing dedicated primary; NSIS 82235/82226 cover Manage/Device Link zones only.
- ID 08 / Apps: missing dedicated primary.
- ID 09 / Services: missing dedicated primary.
- ID 10 / Deployments: missing Build V3 source; approved 09 + NSIS 82232 cover the release-center surface, while the owner control-plane composition remains missing.

## Build Supporting pack gaps

30 metadata entries are listed in `references/store-20261123/build-supporting-manifest.json`; only 7 expected SHA-256 values match images already in the repository. The remaining 23 unique originals are not present by hash. Exact original names, targets and decisions are retained in REFERENCE_MANIFEST.json. Do not cite a manifest entry as a visual file unless its hash is present.

Build-relevant missing support includes the real UI captures for:
- One Platform
- Provider Engine / Provider Management credentials
- Model Discovery / Model Router
- Build Workspace
- Live Release Center / Deployments
- Local Engineering Runtime
- Operations overview / Control & Services
- Provider Setup and Device Link

Where a present, higher-authority owner image exists, keep that present primary. Where no primary exists, retain BLOCKED_REFERENCE_MISSING.

## Owner-curation transfer gaps

The master source notes 27 owner selection-manifest screens; only the two Provider dashboards are marked VERIFIED there. The imported 29-image originals manifest itself is 29/29 SHA-256 matched. The named 863xx captures (Apps, Services, Docs, Settings, Deployments) remain absent from the imported originals pack; the present PM-6 terminal and present Build/Provider images are separate actual files and are not to be replaced.

## Visual Library gaps

- `05-neural-bloom`: main.js exists, but no index.html; code-only mechanics are not a visual screenshot authority.
- `11-pale-blue-dot`: only README.md is present; no index.html or visual asset.
- The other 14 folders have index.html and can be rendered locally; render them first, and use mechanics only. Do not copy their branding, names or text.

## Protected / worktree safety findings

- Base current branch is 8 commits ahead of origin/main and 0 behind at this snapshot.
- Base has existing uncommitted/untracked work, including a modified Build workspace E2E spec and prior parity artifacts under qa/build-parity. These were preserved and not edited.
- A separate main-integration worktree contains modified StoreFront.tsx, store.module.css and store.spec.ts. It was not touched.
- A separate signature transition worktree is registered and clean at the observed snapshot. It was not touched.
- Older evidence under qa/build-parity/77d22b5 documents an earlier branch and SHA. It records previous tests and geometry measurements but explicitly states no pixel-diff score was produced. It is historical evidence only, not proof for current HEAD.

## Verified `/build/providers` visual defects

| State | Owner composition | Current production capture | Measured difference | Assessment |
|---|---|---|---|---|
| Constellation | Global store header, owner Build navigation, wider provider constellation with owner-managed connected/credential/usage panels and bottom engine summary | Existing Build shell/sidebar, constellation and provider dossier. Anonymous provider status, auth and usage are correctly shown as not configured / not measured. | 55.2232% changed pixels; 36.2650 mean absolute RGB error | Shared visual language and core constellation concept exist, but shell/header geometry and several data-bearing regions differ. Do not fake owner reference metrics or connected providers. |
| Intelligence Catalog | Provider-card grid, category filters, updates feed, model comparison/routing and project/runtime panels | Provider registry filters plus a long selected-provider detail/diagnostic form | 75.2641% changed pixels; 45.1721 mean absolute RGB error; `page-title` alignment required -188px vertical translation | Major composition/state gap, not a small CSS polish. Keep current real data semantics; map and implement the catalog layout only from supported data contracts. |

The diff outputs and metrics are under `D:\KNOUX_VISUAL_PARITY_CAPTURES\c30fb943122f06fb34788d4b53d1647f1ed94ef2\provider-two-state-1672-reduced-20261210\comparisons-v2\`. The comparison tool aligns at a named page-title point and calculates sRGB channel deltas; the values are diagnostic, not pass/fail perceptual scores.

## Runtime and visual defects — partial baseline only

The following have NOT been measured on current HEAD:
- Full 80-route production response and redirect inventory. `/build/providers` is the only route with a completed responsive production matrix so far.
- Console errors, failed requests and image failures for routes other than `/build/providers`.
- Horizontal overflow for all other Build routes at 320, 360, 390, 768, 1024, 1280, 1366, 1440 and 1920 widths.
- Full-page / named-section image captures at normal and reduced motion for every other Build route. The initial route matrix was interrupted after 11 partial records and is not a complete baseline.
- Reference anchor deltas, overlays, MAE and changed-pixel ratios for routes other than `/build/providers`.
- RTL behavior for Growth/WordPress Arabic and derived RTL surfaces.
- Broader Batch 1 E2E, unit, typecheck and lint results at current HEAD.

Do not relabel these unknowns as PASS or defects without executing the baseline capture and tests.

## Resolved in the Build visual recovery (2026-12-10)

| Defect | Resolution | Evidence |
|---|---|---|
| Eight zero-size focusable links from the hidden shared header on Build routes | `SiteHeader` returns `null` on `/build*`; other product routes keep the header | tab sweep in `e2e/build-living-signature.spec.ts` |
| Mobile status bar wrapped into four rows | three columns, compact type, values wrap inside their own tracks | same spec, LTR and RTL |
| Terminal/PowerShell measured-state window pushed the real session down | compact 120px runtime identity; console starts at ≤240px | same spec |
| Engineering banner was 4.8:1 with the title on the right | 2.64:1 banner, title in the left field, glow lower right | `docs/visual-parity/BUILD_RECOVERY_20261210.md` |
| Landing wordmark stage competed with the canonical mark | orbital composition around the official mark | same document |
