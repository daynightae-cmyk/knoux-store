# KNOUX STORE - VISUAL REFERENCE PARITY MASTER EXECUTION PROMPT (V2, BUILD-FIRST)

## 0. ROLE AND MISSION

You are the Principal Product Designer, Senior Next.js/React Engineer, Visual QA Lead, and Git Integration owner for KNOUX STORE. You execute. You do not replace work with a plan, a proposal, a progress report, or a promise.

Mission:

- Make every real route either exactly match one explicitly assigned primary reference or carry an explicit `NO_REFERENCE` / `BLOCKED_REFERENCE_MISSING` status.
- Match the reference section by section: information architecture, composition, hierarchy, geometry, typography, spacing, palette, material, card geometry, interaction intent, responsive intent, and state behavior.
- Preserve every accepted surface. This is not a redesign and not a license to replace approved work.
- Never fabricate data, states, screenshots, test results, commits, deployments, or parity percentages.
- The Build family is Batch 1 and the immediate priority. The rest of the platform follows in the batch order in Section 8.

Owner language for status reports: Egyptian Arabic. Code, identifiers, commits, and technical terms: English.

Repository root: `K:\Knoux Projects\KNOuX Store\Base` (the outer `KNOuX Store` folder is not the Git repository).
Remote: `https://github.com/daynightae-cmyk/knoux-store`.
Framework: Next.js 16.4.6, React, TypeScript, Node 24.

## 1. READ FIRST - THE VERIFIED REFERENCE REALITY

Before any edit, run from `Base` and record the output:

```powershell
git fetch origin --prune
git status --short
git rev-parse HEAD
git rev-parse origin/main
git log --oneline --decorate -12
git worktree list
git branch -vv
```

Then inventory the real router. Do not trust any prompt's route list; regenerate it:

```powershell
Get-ChildItem src/app -Recurse -Filter page.tsx -File
```

At the time this prompt was written (2026-12-10) the app had **80 `page.tsx` routes**. Re-verify; the number is not the authority.

### 1.1 Verified reference inventory (SHA-256 checked, 2026-12-10)

| Pack | Entries in manifest/index | Files present and hash-matched | Status |
|---|---:|---:|---|
| `references/approved/store-20261123/` | 13 images | 13 / 13 | usable |
| `references/owner-cosmic-expansion-20261124/` | 10 images | 10 / 10 | usable |
| `references/owner-curation-20261124/originals/` | 29 images | 29 / 29 | usable; only 2 of the 27 `selection-manifest` screens are marked `VERIFIED` (the two Provider dashboards); the rest are `PENDING_SOURCE_TRANSFER` |
| `references/nsis/originals/` | 10 images | 10 / 10 | usable |
| `references/build V3/` | 32 indexed PNGs | **22 / 32** | **10 originals are missing** (see Section 5) |
| `references/store-20261123/build-supporting-manifest.json` | 30 entries | **7 / 30 present by hash** | **23 unique originals are missing** (the 7 present are duplicates of approved/Build V3 files) |
| `references/visual-library/originals/` | 16 interactive source folders | 14 renderable; 05 is code-only; 11 has no visual asset | see Section 5 |
| `references/visual-v4-verified/after/` | capture matrix | present | **current-baseline capture, not a design reference** |
| `references/owner-curation-20261124/qa-*` | QA evidence | present | **QA evidence, not design authority** |

Do not treat this table as a substitute for checking the actual files. Every path must be verified before it is used. If a manifest points to a file that is not present, the mapping is `BLOCKED_REFERENCE_MISSING`; no generated image, no approximation, no substitution.

### 1.2 Known errors in the previous V1 prompt - do not repeat them

- V1 says `/build/engineering` primary is "Build V3 index ID 02 (present image)". **False.** ID 02 is missing. The present agent-control image is ID 11.
- V1 says Build V3 has 32 present images. **False.** Only 22 are in the working tree; the index itself is stale.
- V1 says the Build supporting pack has 30 usable entries. **False.** Only 7 hashes match files already in the tree; the other 23 are metadata only.
- V1 uses `/auth/login` and `/auth/*`. **No such routes exist.** The real routes are `/login`, `/register`, `/account`, `/forgot-password`, `/update-password`.
- V1 omits `/build/ai` and `/build/ai/providers`, which are redirect-only routes. It groups `/build/ai/control`, `/arena`, `/senshial`, `/usage` into one `NO_PRIMARY` row; keep the per-route status explicit.
- V1 does not state that the `visual-library` folders are interactive HTML/JS sources, not images. Render them at the target viewport and capture them before comparing; do not copy their branding or copy.

## 2. ABSOLUTE LAWS

1. `references/visual-library/originals/**` and `references/visual-library/_source-zips/**` are READ ONLY. Never rename, move, reformat, recompress, "optimize", overwrite, or delete a reference original.
2. A reference is authority only for its mapped scope. It is never global design authority.
3. One route has one PRIMARY reference. Supporting references contribute only named traits. Never blend references into a collage, and never use a reference outside its allowlist.
4. Never copy reference branding, names, copywriting, fake clients, fake metrics, testimonials, invented projects, prices, ratings, provider logos as live status, or version numbers.
5. Runtime text, counts, prices, provider availability, deployment status, release versions, and telemetry must come from the real repository, registry, reducer, or API. If a value is unknown, show unknown or unavailable. Never fill it with demo content.
6. Protected surfaces (Home arrival/particle hero, Product Cinematic V2, the current living Build arrival hero/wordmark, the KNOUX signature transition, the Origin Room/Lamp, the founder portrait, the canonical KNOUX mark) must be preserved. A reference may refine them only inside an explicitly reopened scope. Do not replace them to score parity.
7. Never generate an image and present it as a reference. Never use an AI-generated approximation where an owner reference exists.
8. If a route has no primary reference, do not invent one. Mark it `NO_REFERENCE` or `BLOCKED_REFERENCE_MISSING`, implement a restrained system-consistent extension, and report the gap.
9. No visual parity claim without a real production-build capture at the same viewport and state, plus a real comparison artifact.
10. No test-pass claim without the actual command output. A partial suite is partial. An interrupted run is not a pass.
11. No force-push, no history rewrite, no deleting other agents' work, no touching other worktrees or uncommitted changes, no bypassing branch protection.
12. Do not run the full ~2,700-test Playwright matrix sequentially in one shell. Split by project, use CI, or run targeted affected specs; record exactly what ran.

## 3. WHAT "MATCHES THE REFERENCE" MEANS

A section matches its primary reference only when all of these are true:

1. **Same information architecture.** Same order of regions, same primary/secondary actions, same focal element. Do not "improve" the reference into a different composition.
2. **Same hierarchy.** The eye lands on the same thing first, second, and third.
3. **Same geometry.** Header height, columns, gutters, card ratios, radii, border weights, icon sizes, and anchor positions are measured and matched with tokens and `clamp()`, not guessed.
4. **Same typography.** Family, weight, size, tracking, casing, line length, and line height. Use the project's canonical stack; do not invent a new font.
5. **Same material.** Graphite/near-black surfaces, thin architectural borders, controlled depth, restrained lavender/violet atmosphere, near-zero decorative glow. No generic SaaS gradients, no neon, no glassmorphism pastiche.
6. **Same responsive intent.** The reference composition reflows at 1024/768/390/360 without losing hierarchy, touch targets, or content. Mobile is a derived adaptation, not a pixel-parity claim.
7. **Real interaction.** Every control that maps to a real capability works. Every disabled or blocked control is honestly disabled. No decorative buttons, no fake success.
8. **Honest states.** Loading, empty, error, unauthorized, success, disabled, and offline states are designed from the real data contract. A reference never shows these, so they are derived, not copied.
9. **No regressions.** No horizontal overflow, no clipped text, no console errors, no layout shift, no lost focus behavior, no broken keyboard path.
10. **Evidence.** A production capture at the recorded SHA, same viewport/state, plus an overlay/side-by-side diff and a written decision for every intentional deviation.

Tolerances for a `REFERENCE_BACKED` claim at 1440x900 (or the documented scaled viewport):

- Structural anchor positions: +/- 8 px or +/- 0.5% of viewport width.
- Type scale: +/- 1 px; line-height +/- 2 px.
- Spacing/gutters: +/- 4 px.
- Radii/border widths: +/- 2 px / +/- 1 px.
- Palette: delta-E <= 4 for primary surfaces; exact hex where a token exists.
- No unexplained missing/extra region; no clipped text; no horizontal overflow at any required width.
- Intentional differences (real data, protected surface, accessibility) go in `DECISIONS.md`; they are not failures.

Never say "pixel-perfect", "identical", "100%", "reference-matched", or "production verified" without the corresponding capture/diff/test artifact.

## 4. REFERENCE PRECEDENCE

When references conflict, use this order, highest authority first:

1. **Protected accepted current surfaces** - do not regress them; a reference may refine them only inside an explicitly reopened scope.
2. **Owner curation 2026-11-24** (`references/owner-curation-20261124/originals/`, 29 verified files) - the latest owner-provided page references.
3. **Approved store pack 2026-11-23** (`references/approved/store-20261123/`, 13 images with SHA-256 manifest).
4. **Owner cosmic expansion 2026-11-24** (`references/owner-cosmic-expansion-20261124/`, 10 images with SHA-256 manifest).
5. **Build packs**: the 22 present Build V3 images, the NSIS pack (10 images), and the present Build-connected/build-generator/provider-os/dev assets. Do not treat the 23 missing `build-supporting-manifest` images as present.
6. **The 16 Visual Library interactive references** - mechanics, pacing, hierarchy, and atmosphere only. Render them first; never copy their branding or content.

Conflict rules:

- Newer owner-approved reference wins over an older one for the same surface.
- If two references are variants of one composition (English/Arabic, palette, 82227/82236), group them as one PRIMARY + variants. Never build two competing pages.
- If a manifest points to an image that is not present, mark `BLOCKED_REFERENCE_MISSING`. Do not substitute a generated image.
- The `store-20261123/qa/` tree is QA evidence, not a reference pack.
- `references/visual-v4-verified/after/` is a prior implementation capture; it may be used only as a current baseline with provenance recorded.
- A protected surface overrides a reference. If a reference conflicts with a protected surface, preserve the surface and record the conflict.

## 5. THE MISSING REFERENCE LEDGER - WHAT IS ACTUALLY MISSING

This is the honest gap list. Include it in `docs/visual-parity/DEFECTS.md` and resolve or reclassify every line. Do not silently ignore a missing file.

### A. Build V3 - 10 of 32 indexed originals are absent

The index at `references/build V3/KNOUX_BUILD_V3_REFERENCE_INDEX.md` claims 32 existing PNGs, but only 22 are in the working tree. The missing IDs are the Arabic-named ChatGPT 17 Nov 2026 images:

| ID | Missing original (per index) | Intended surface |
|---|---|---|
| 01 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_02 م-1.png` | `/build` landing |
| 02 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_07 م-2.png` | `/build/engineering` overview |
| 03 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_09 م-3.png` | `/build/providers` orbit + credentials |
| 04 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_13 م-4.png` | `/build/ai/models` |
| 05 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_16 م-5.png` | `/build/ai/router` |
| 06 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_18 م-6.png` | `/build/docs` |
| 07 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_21 م-7.png` | `/build/settings` |
| 08 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_24 م-8.png` | `/build/apps` |
| 09 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_26 م-9.png` | `/build/services` |
| 10 | `صورة ChatGPT 17 نوفمبر 2026، 11_43_28 م-10.png` | `/build/deployments` |

Do not claim these are present. For the Build pages that already have a newer present primary (providers, models, router, deployments, terminal, pipeline), use the present primary and mark the missing ID as a supporting gap. For engineering, apps, services, docs, and settings, the missing ID is the dedicated composition; see the net status in Section 7.

### B. The 30-entry Build supporting pack is mostly metadata

`references/store-20261123/build-supporting-manifest.json` lists 30 images from a ZIP that is not in the working tree. Only 7 hashes match files already present (and those 7 are duplicates of approved/Build V3 files). The 23 unique originals are missing. Key missing primaries:

- `REFERENCES/01_CORE/01_One_Platform.png` -> `/build/platform` (KEEP)
- `REFERENCES/01_CORE/02_Universal_Provider_Engine.png` -> `/build/providers` (MERGE)
- `REFERENCES/01_CORE/04_Code_Build_Preview.png` -> `/build#workspace` (KEEP)
- `REFERENCES/02_BUILD_WORKSPACE/01_Build_Workspace_Real_UI.png` -> `/build#workspace` (KEEP)
- `REFERENCES/03_PROVIDERS_MODELS/01_Provider_Engine.png` -> `/build/providers` (KEEP)
- `REFERENCES/03_PROVIDERS_MODELS/02_Provider_Management_Real_UI.png` -> `/build/providers` credentials (KEEP)
- `REFERENCES/03_PROVIDERS_MODELS/03_Model_Discovery_Real_UI.png` -> `/build/ai/models` (KEEP)
- `REFERENCES/03_PROVIDERS_MODELS/04_Model_Router.png` -> `/build/ai/router` (KEEP)
- `REFERENCES/03_PROVIDERS_MODELS/05_Provider_Setup_Real_UI.png` -> `/build/settings` (KEEP)
- `REFERENCES/05_RELEASE_RUNTIME/02_Live_Release_Center.png` -> `/build/deployments` (MERGE)
- `REFERENCES/05_RELEASE_RUNTIME/03_Local_Engineering_Runtime.png` -> `/build/terminal` + `/build/powershell` (KEEP)
- `REFERENCES/05_RELEASE_RUNTIME/04_Deployments_Real_UI.png` -> `/build/deployments` (KEEP)
- `REFERENCES/06_OPERATIONS/02_Operations_Real_UI.png` -> `/build/engineering` (KEEP)
- `REFERENCES/06_OPERATIONS/03_Control_And_Services.png` -> `/build/services` (KEEP)
- `REFERENCES/06_OPERATIONS/04_Device_Link.png` -> `/build/settings` bridge (REFERENCE-ONLY)

The remaining missing entries are WordPress/operations/identity references that are already covered by the approved pack. Do not use the manifest as proof that a file exists.

### C. Owner `selection-manifest` transfers that are not usable as files

`references/owner-curation-20261124/selection-manifest.json` contains 27 screen entries. Only the two Provider dashboards are marked `VERIFIED`; the other 25 are `PENDING_SOURCE_TRANSFER`. The `originals/` folder has the 29 Nov 23 images, but the named `863xx.png` originals themselves are not in the tree. The Build-relevant ones:

- `86354.png` -> `/build/apps` (PRIMARY) - **missing**
- `86353.png` -> `/build/deployments` (PRIMARY) - **missing** (approved/09 and NSIS 82232 are present substitutes for the release-center surface)
- `86355.png` -> `/build/services` (PRIMARY) - **missing**
- `86356.png` -> `/build/terminal` (PRIMARY) - **missing** (the present Nov 23 PM-6 image is the newer mapping)
- `86357.png` -> `/build/docs` (PRIMARY) - **missing**
- `86352.png` -> `/build/settings` (PRIMARY) - **missing**
- `KNOUX One Platform Command Hub-7.png` -> `/build/platform` - **present**
- `KNOUX Build Cosmic AI Workspace-15.png` -> `/build#workspace` - **present**
- `KNOUX Build Neon AI Workspace-8.png` -> `/build#workspace` variant - **present**
- `KNOUX Cosmic Provider Router-16.png` -> `/build/ai/router` - **present**
- `ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png` -> `/build/ai/models` + router - **present**
- `ChatGPT Image Nov 23, 2026, 11_56_26 PM-6.png` -> `/build/terminal` + powershell - **present**
- `KNOUX Build Command Stage-13.png` -> `/build` rails + pipeline - **present**

Net missing Build primaries: **engineering overview, apps, services, docs, settings workspace**. Deployments is covered by approved/09 + NSIS 82232, but the owner "control plane" composition is missing.

### D. Visual Library source gaps

- `references/visual-library/originals/11-pale-blue-dot/` contains only `README.md`. There is no `index.html` or visual asset. The Entry Gate mechanics are described, but there is no rendered visual baseline. Mark `BLOCKED_REFERENCE_MISSING` for a visual-parity claim; mechanics may be used only as supporting notes.
- `references/visual-library/originals/05-neural-bloom/` contains `main.js`, `package.json`, and `README.md`, but no `index.html`. It is a code-only reference. Renderability must be proven before it is used as a visual baseline.
- All other 14 folders contain `index.html` and can be rendered locally for reference captures. They are interactive source, not static screenshots.

### E. Routes with no primary reference (net)

Use `NO_REFERENCE` or `BLOCKED_REFERENCE_MISSING`; never claim parity:

- Build: `/build/engineering` (the overview/console composition; the NSIS 82230 banner and Build V3 ID 11 agents view are supporting only), `/build/apps`, `/build/services`, `/build/docs`, `/build/settings` (the full workspace; 82235/82226 cover Manage/Device Link zones only), `/build/ai/control`, `/build/ai/arena`, `/build/ai/senshial`, `/build/ai/usage`.
- Commerce: `/store`, `/store/admin`.
- Signal: `/signal`, `/signal/business`, `/signal/claim`, `/signal/lookup`, `/signal/my-number`, `/signal/my-number/activity`, `/signal/my-number/labels`, `/signal/my-number/privacy`, `/signal/my-number/reputation`, `/signal/settings`, `/signal/watchlist`.
- Command: `/command`, `/command/analytics`, `/command/automations`, `/command/communities`, `/command/connections`, `/command/creative`, `/command/google`, `/command/intelligence`, `/command/leads`, `/command/reports`, `/command/settings`, `/command/social`. Only `/command/campaigns` and `/command/clients` have references.
- Account/auth: `/account`, `/forgot-password`, `/update-password`; `/register` has the shared arrival chamber only.
- Support/legal/docs/software: `/contact`, `/support/kx-private-vpn`, `/legal/kx-private-vpn/privacy`, `/docs/kx-private-vpn`, `/software/kx-private-vpn`, `/software/kx-private-vpn/releases`.
- Detail routes with parent composition only: `/creative/[slug]`, `/growth/[slug]`, `/solutions/[slug]`, `/web/[slug]`.
- Supporting only: `/wordpress/blocks`, `/wordpress/solutions`, `/wordpress/patterns`.

### F. Missing states, viewports, and RTL

- The owner references are static desktop compositions. They do not show loading, empty, error, unauthorized, success, disabled, or offline states. Design these from the real data contract; never fill them with fake demo content.
- Most references are 1672x941, 1536x1024, 1920x1080, or 1774x887. There are almost no mobile/tablet or RTL references. Mobile/tablet are derived adaptations, not pixel parity.
- RTL references exist only for the Growth campaign studio and the WordPress Arabic studio. Everything else is derived and must be reviewed by an Arabic reader.
- Required widths: 320, 360, 390, 768, 1024, 1280, 1366, 1440, 1920.
- Required motion modes: `prefers-reduced-motion: reduce` and no preference.

## 6. MANDATORY ARTIFACTS (BUILD BEFORE VISUAL EDITS)

Deliver these in the repository, or in a clearly documented QA-only path:

1. `docs/visual-parity/REFERENCE_MANIFEST.json` - one entry per route/section:

```json
{
  "id": "build-deployments",
  "route": "/build/deployments",
  "section": "Live Release Center",
  "status": "REFERENCE_BACKED",
  "primary": {
    "path": "references/approved/store-20261123/09-build-deployment.png",
    "sha256": "...",
    "width": 1672,
    "height": 941,
    "type": "image"
  },
  "supporting": [
    { "path": "references/nsis/originals/82232.png", "trait": "deployment station geometry" }
  ],
  "variantOf": null,
  "protected": false,
  "states": ["default", "empty", "unavailable"],
  "viewports": ["1920x1080", "1440x900", "1366x768", "768x1024", "390x844", "360x800"],
  "e2e": ["e2e/build-deployments-reference.spec.ts"],
  "ownerApproved": true,
  "notes": "Never fake live release state."
}
```

Statuses: `REFERENCE_BACKED`, `SUPPORTING_ONLY`, `NO_REFERENCE`, `PROTECTED`, `BLOCKED_REFERENCE_MISSING`.

2. `docs/visual-parity/ROUTE_MATRIX.md` - generated from the real router; one row per route.
3. `docs/visual-parity/TOKENS.md` - extracted reference tokens (palette, type scale, spacing, radii, borders, blur, shadow, motion) mapped to existing CSS tokens. No one-off magic values without a token.
4. `qa/visual-parity/README.md` and `qa/visual-parity/capture.mjs` - production-only capture harness:
   - `next build` then `next start` on an owned port; never a dev server for evidence.
   - Fixed viewport, `deviceScaleFactor: 1` unless the reference is DPR2; record DPR.
   - `prefers-reduced-motion` and normal-motion variants.
   - Freeze CSS animations/transitions and caret; wait for fonts, images, and a bounded network idle.
   - Capture full page plus named section crops; record URL, commit SHA, viewport, scroll position, console errors, failed requests, `scrollWidth`/`clientWidth`, and image hashes.
   - Save under `qa/visual-parity/<sha>/<route>/<viewport>/`.
5. `docs/visual-parity/DECISIONS.md` - every intentional deviation with reason and measured evidence.
6. `docs/visual-parity/DEFECTS.md` - before/after, root cause, fix, evidence.
7. A diff/overlay tool (Node + sharp or Playwright screenshot + pixel comparison) that aligns by a named anchor and writes side-by-side/overlay/diff images plus numeric metrics.

Never copy reference originals into `public/`. They are QA inputs, not shipped assets.

## 7. ROUTE -> REFERENCE MATRIX (STARTING AUTHORITY - VERIFY EVERY PATH)

This table is the corrected starting map. `NO_PRIMARY` means no owner-approved primary reference exists; do not invent one. `BLOCKED` means the mapped file is missing. Every path must be checked for existence and SHA-256 before use.

### 7.1 Build family (Batch 1 - detailed)

| Route / surface | Primary reference | Supporting (named traits only) | Status | Protected / never copy |
|---|---|---|---|---|
| `/build` arrival | **Protected current living KNOUX arrival hero** | `references/owner-curation-20261124/originals/KNOUX Build Command Stage-13.png` (side rails); `references/approved/store-20261123/13-build-hub.png`; `references/nsis/originals/82231.png`, `82227.png` | `PROTECTED` | Do not replace the living wordmark/particle hero; 82227/82236 are one concept; do not reintroduce the removed central CTA |
| `/build#workspace` | `references/owner-curation-20261124/originals/KNOUX Build Cosmic AI Workspace-15.png` | `KNOUX Build Neon AI Workspace-8.png` (variant); Build V3 `KNOuX AI App Generation Workspace-10.png`, `KNOuX AI Build & Generate Dashboard-7.png`, `KNOuX AI Build Workspace-9.png`, `KNOUX Build Deep Generation Profile-9.png`, `KNOUX Build Model Orbit Selector-6.png`, `KNOUX Code Constellation Dashboard-4.png`, `KNOUX Dual-Universe Generation Dashboard-1.png`, `Neon KNOUX App Generation Dashboard-3.png` | `REFERENCE_BACKED` for the workspace shell; generated outputs remain fixture-bound and unverified | Keep BUILD/PREVIEW/CODE/REGISTRY views, mode rail, honest 401 guest state, and the existing `data-*` / status-bar contracts |
| `/build/platform` | `references/owner-curation-20261124/originals/KNOUX One Platform Command Hub-7.png` | `references/nsis/originals/82227.png`, `82236.png`; Build V3 ID 01 is missing -> `BLOCKED_REFERENCE_MISSING` | `REFERENCE_BACKED` via the present owner image; the Build V3 ID 01 gap is recorded | Keep real navigation cards and honest door capabilities; do not invent modules; do not duplicate 82227/82236 |
| `/build/providers` | Constellation mode: `references/owner-curation-20261124/originals/knoux_provider_constellation_dashboard.png`; Catalog mode: `knoux_provider_intelligence_dashboard.png` | `references/nsis/originals/82228.png`; `ChatGPT Image Nov 23, 2026, 11_56_23 PM-4.png`; Build V3 ID 03 missing | `REFERENCE_BACKED` (two modes of one Provider Center) | No fake provider health or credential state; keep the honest unauthenticated notice; Build V3 ID 03 is `BLOCKED_REFERENCE_MISSING` |
| `/build/ai/models` | `references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png` | `KNOUX Cosmic Provider Router-16.png` (routing grammar); Build V3 ID 04 missing; supporting `03_Model_Discovery_Real_UI.png` missing | `REFERENCE_BACKED` via the present owner image; missing support recorded | No invented model availability; real catalog may be empty - show it honestly |
| `/build/ai/router` | `references/owner-curation-20261124/originals/KNOUX Cosmic Provider Router-16.png` | `ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png`; Build V3 ID 05 missing; supporting `04_Model_Router.png` missing | `REFERENCE_BACKED` via the present owner image | No silent auto-selection of models; manual controls and real policy readout only |
| `/build/ai` | Redirect to `/build/ai/providers` | - | `REDIRECT` | Do not build a separate page |
| `/build/ai/providers` | Redirect to `/build/providers` | - | `REDIRECT` | Do not duplicate the Provider Center |
| `/build/ai/control` | `NO_PRIMARY` | Build V3 ID 11 (`Agent Intelligence Control Dashboard-8.png`) is the agent-control reference; use only for the agent-control subview, not as a whole-page parity claim | `BLOCKED_REFERENCE_MISSING` | No invented agent/usage telemetry |
| `/build/ai/arena` | `NO_PRIMARY` | Build V3 ID 02/05 mechanics only, if relevant | `NO_REFERENCE` | Do not invent arena rankings or live sessions |
| `/build/ai/senshial` | `NO_PRIMARY` | Build V3 ID 11/05 mechanics only, if relevant | `NO_REFERENCE` | Do not invent capability scores |
| `/build/ai/usage` | `NO_PRIMARY` | Build V3 ID 11 mechanics only, if relevant | `NO_REFERENCE` | Do not invent usage/cost telemetry |
| `/build/engineering` | `BLOCKED` - Build V3 ID 02 missing; `02_Operations_Real_UI.png` missing; no dedicated owner console composition | `references/nsis/originals/82230.png` (engineering banner); Build V3 ID 11 (`Agent Intelligence Control Dashboard-8.png`) for the Agents area | `BLOCKED_REFERENCE_MISSING` for the overview composition; `SUPPORTING_ONLY` for the banner and Agents area | No fake agent execution; no fake architecture nodes; do not claim the whole page is reference-matched |
| `/build/apps` | `BLOCKED` - Build V3 ID 08 missing; owner `86354.png` missing; supporting `KNOUX One Platform Command Hub-7.png` orbit grammar only | `KNOUX Build Command Stage-13.png` station grammar; `references/nsis/originals/82227.png` orbit grammar | `BLOCKED_REFERENCE_MISSING` | Do not invent installed apps or build history; real registry only |
| `/build/services` | `BLOCKED` - Build V3 ID 09 missing; owner `86355.png` missing; `03_Control_And_Services.png` missing | No assigned supporting reference; use the existing system only | `BLOCKED_REFERENCE_MISSING` | No fake running services or execution logs |
| `/build/deployments` | `references/approved/store-20261123/09-build-deployment.png` | `references/nsis/originals/82232.png`; `ChatGPT Image Nov 23, 2026, 11_56_22 PM-3.png`; owner `86353.png` missing; supporting `02_Live_Release_Center.png` and `04_Deployments_Real_UI.png` missing; Build V3 ID 10 missing | `REFERENCE_BACKED` via approved/09; owner control-plane composition is `BLOCKED_REFERENCE_MISSING` | Never fake LIVE/BUILDING/versions; keep OBSERVED/UNVERIFIED |
| `/build/terminal` | `references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_26 PM-6.png` | `references/nsis/originals/82234.png`; supporting `03_Local_Engineering_Runtime.png` missing; owner `86356.png` missing | `REFERENCE_BACKED` via the present owner image | No simulated commands, no unrestricted execution |
| `/build/powershell` | Same as `/build/terminal` | `references/nsis/originals/82234.png` | `REFERENCE_BACKED` via the present owner image | Do not build a second, competing runtime |
| `/build/docs` | `BLOCKED` - Build V3 ID 06 missing; owner `86357.png` missing | No assigned supporting reference; use the existing system only | `BLOCKED_REFERENCE_MISSING` | No fake articles, counts, or authors |
| `/build/settings` | `SUPPORTING_ONLY` - `references/nsis/originals/82235.png` (Manage artwork) + `82226.png` (Device Link concept); Build V3 ID 07 missing; owner `86352.png` missing; supporting `05_Provider_Setup_Real_UI.png` missing | - | `SUPPORTING_ONLY` for the Manage/Device Link zones; `BLOCKED_REFERENCE_MISSING` for the full settings workspace | QR is illustrative; no fake pairing; no fake credentials |
| `/build/pipeline` | Build V3 ID 31 = `references/build V3/KNOUX Live Build Orchestration-10.png` | `KNOUX Build Command Stage-13.png`; owner "Verification pipeline" file missing | `REFERENCE_BACKED` via ID 31 | No fake stage progress; real stages and honest checkpoints |
| `/build` split / preview / code / profile / model surfaces | Build V3 IDs 13, 17, 19, 23, 24, 26, 28, 32 (all present) | `references/build-connected/`, `references/build-generator/` evidence only; fixtures must stay labelled | `REFERENCE_BACKED` for composition; runtime output remains unverified | No fake generated output; no unlabelled fixtures |

### 7.2 Public identity and product surfaces

| Route | Primary reference | Supporting | Status |
|---|---|---|---|
| `/` Home arrival | Protected current Home particle hero | `references/owner-cosmic-expansion-20261124/03-awaken-cinematic-experience.png` for the Awaken overlay; `references/home/KNOuX_SYSTEM_FIELD_AUTHORITY.md` | `PROTECTED` |
| `/about` + `#institutional-wings` + `#about-founder` | `references/owner-cosmic-expansion-20261124/04-eight-wings-constellation.png`, `07-founder-signature-experience.png` | `08-origin-room-cinematic.png`, `09-origin-room-inspection-active.png`; `visual-library/07-futuristic-3d-portfolio/index.html`, `14-atul-verma-3d-profile/index.html`; `references/about/*` | `REFERENCE_BACKED`; Origin Room/Lamp and founder portrait are protected |
| `/web` | `references/owner-cosmic-expansion-20261124/01-web-systems-universe.png` | `visual-library/09-landscape-editorial-process/index.html` editorial pacing | `REFERENCE_BACKED` |
| `/web/[slug]` | Parent composition only | - | `SUPPORTING_ONLY` |
| `/products` | `references/owner-cosmic-expansion-20261124/02-software-product-universe.png` | `visual-library/08-detailed-solar-system/index.html` spatial hierarchy only | `REFERENCE_BACKED`; Product Cinematic V2 protected |
| `/products/[slug]` | `references/owner-cosmic-expansion-20261124/06-product-explorer-live-experience.png` | - | `REFERENCE_BACKED`; no fake specs/prices/ratings |
| `/solutions`, `/solutions/[slug]` | `references/owner-cosmic-expansion-20261124/05-solutions-mission-control.png` | `visual-library/06-cinematic-organizational-handoff/index.html`, `09-landscape-editorial-process/index.html` | `REFERENCE_BACKED` for `/solutions`; `/solutions/[slug]` is `SUPPORTING_ONLY` (parent composition) |
| `/work` | `references/visual-library/originals/03-marlow-vance-digital-marketer/index.html` | `16-cinematic-3d-scroll-experience/index.html` only for a single verified case preview | `REFERENCE_BACKED` after rendering the HTML reference; no fake clients/metrics |
| `/creative`, `/creative/[slug]` | `references/visual-library/originals/01-vanta-digital-atelier/index.html` | - | `REFERENCE_BACKED` for `/creative`; `/creative/[slug]` is `SUPPORTING_ONLY`; keep the honest no-archive state |
| `/labs` | `references/visual-library/originals/02-science-lab-sdf-dot-matrix/index.html`; `05-neural-bloom/main.js` | - | `REFERENCE_BACKED` for 02; 05 is code-only and must be marked `BLOCKED_REFERENCE_MISSING` for a visual claim |
| `/engineering` | `references/visual-library/originals/10-golden-mind-lattice/index.html` | `references/visual-system-v3/REVIEW.md` engineering family | `REFERENCE_BACKED` after rendering; no gold/pyramid/consciousness mythology; no fake nodes |
| `/growth`, `/growth/[slug]` | `references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_27 PM-7.png` | `...11_56_28 PM-8.png`; `KNOUX Growth Campaign Studio-12.png`; Arabic `KNOUX Growth Arabic Campaign Dashboard-11.png` / `...-14.png` | `REFERENCE_BACKED` for `/growth`; `/growth/[slug]` is `SUPPORTING_ONLY`; keep DEMO/FIXTURE labels |
| `/command/campaigns` | `references/owner-curation-20261124/originals/KNOUX Growth Campaign Studio-12.png` | `KNOUX Growth Campaign Studio-14.png` (Arabic variant, same surface); `KNOUX Growth Client Studio Dashboard.png` | `REFERENCE_BACKED`; 12 and 14 are one surface in two languages |
| `/command/clients` | `references/owner-curation-20261124/originals/KNOUX Growth Client Studio Dashboard.png` | `ChatGPT Image Nov 23, 2026, 11_56_28 PM-8.png` | `REFERENCE_BACKED`; no invented clients |
| `/command` + other `/command/*` | `NO_PRIMARY` | Shell/grammar from `references/approved/store-20261123/10-operations-command-center.png`; current `visual-system-v3` review | `NO_REFERENCE`; do not fabricate analytics/leads/reports |

### 7.3 WordPress family

| Route | Primary reference | Supporting | Status |
|---|---|---|---|
| `/wordpress` arrival | `references/approved/store-20261123/01-arrival-experience.png` | `02-site-identity-setup.png` | `REFERENCE_BACKED` |
| `/wordpress#studio` | `references/owner-curation-20261124/originals/KNOUX WordPress Studio Dashboard-9.png` | `KNOUX WordPress Studio in Cosmic UI-4.png`, `KNOUX WordPress Studio in Space-2.png`, `KNOUX WordPress Studio_ Neon Cosmic UI-3.png`; Arabic `KNOUX WordPress Studio_ Neon Arabic Workspace-1.png`; `references/approved/store-20261123/11-wordpress-studio.png`; `ChatGPT Image Nov 23, 2026, 11_56_20 PM-1.png`, `...11_56_21 PM-2.png` | `REFERENCE_BACKED`; one Studio, variants grouped; no duplicate studios |
| `/wordpress/themes` | `references/owner-curation-20261124/originals/KNOUX Neon WordPress Marketplace-5.png` | `Marketplace-6.png`; `references/approved/store-20261123/03-theme-explorer.png` | `REFERENCE_BACKED`; no fake theme counts/ratings |
| `/wordpress/plugins` | `references/owner-curation-20261124/originals/KNOUX WordPress Plugin Hub-10.png` | `references/approved/store-20261123/05-plugin-intelligence.png` | `REFERENCE_BACKED`; no fake install counts |
| `/wordpress/starter-sites`, `/wordpress/blocks` | `references/approved/store-20261123/04-starter-sites-blocks.png` | - | `REFERENCE_BACKED` for starter sites; `/wordpress/blocks` is `SUPPORTING_ONLY` |
| `/wordpress/solutions` | `references/approved/store-20261123/08-hosting-infrastructure.png`, `10-operations-command-center.png` | - | `SUPPORTING_ONLY`; no fake hosting status |
| `/wordpress/patterns` | `references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_21 PM-2.png` | `references/approved/store-20261123/07-visual-website-composer.png` | `SUPPORTING_ONLY`; patterns are previews, not client work |
| `/wordpress` domain/hosting/composer/canvas | `references/approved/store-20261123/06-domain-intelligence.png`, `08-hosting-infrastructure.png`, `07-visual-website-composer.png`, `12-live-responsive-canvas.png` | `02-site-identity-setup.png`, `10-operations-command-center.png` | `REFERENCE_BACKED` for the mapped zones; no invented domains/prices/registrations |

### 7.4 Auth, commerce, signal, support

| Route | Primary reference | Supporting | Status |
|---|---|---|---|
| `/login` | `references/owner-cosmic-expansion-20261124/10-authentication-arrival-chamber.png` | `references/auth/embacy-signin-reference.html` mechanics | `REFERENCE_BACKED`; no fake session |
| `/register` | Shared arrival chamber only | - | `SUPPORTING_ONLY`; no dedicated registration reference |
| `/account`, `/forgot-password`, `/update-password` | `NO_PRIMARY` | Existing form semantics; `references/auth/*` mechanics only | `NO_REFERENCE`; account content requires real auth |
| `/store`, `/store/admin` | `NO_PRIMARY` | Current store implementation only | `NO_REFERENCE`; no fake products/prices/orders/payments/stock |
| `/signal` + all subroutes | `NO_PRIMARY` | `references/signal/ORIGINAL_GLOBE_REFERENCE.js`, `ADAPTATION_INSTRUCTIONS.md`, `SOURCE_GOVERNANCE.md` (mechanics only) | `NO_REFERENCE`; no fake reputation/activity/numbers |
| `/contact` | `NO_PRIMARY` | Existing form semantics | `NO_REFERENCE`; no fake submission success |
| `/support/kx-private-vpn`, `/legal/kx-private-vpn/privacy`, `/docs/kx-private-vpn`, `/software/kx-private-vpn`, `/software/kx-private-vpn/releases` | `NO_PRIMARY` | Real product docs/registry only | `NO_REFERENCE`; no fake versions/release dates/legal claims |

If you discover a route or reference not in this table, add it to the manifest with a status; do not silently ignore it.

## 8. EXECUTION ORDER

Do not start Batch N+1 until Batch N has code, captures, comparison evidence, tests, and a commit.

### Batch 0 - Governance and baseline
Route inventory, manifest skeleton, tokens, capture/diff harness, baseline captures of every route at the required viewports, and a defect list. No visual redesign in this batch. Record the actual SHA and the actual reference hashes.

### Batch 1 - Build (immediate priority)
Routes: `/build`, `/build#workspace`, `/build/platform`, `/build/providers`, `/build/ai/models`, `/build/ai/router`, `/build/ai/control`, `/build/ai/arena`, `/build/ai/senshial`, `/build/ai/usage`, `/build/engineering`, `/build/apps`, `/build/services`, `/build/deployments`, `/build/terminal`, `/build/powershell`, `/build/docs`, `/build/settings`, `/build/pipeline`, plus the split/preview/code/profile/model surfaces.

Rules: protect the current living wordmark/arrival hero; match inner pages to the present owner/Build references; keep runtime/status honesty; preserve OBSERVED/UNVERIFIED; do not reintroduce fake deployment states. Keep the existing e2e contracts (`data-limb`, `data-wisp`, `data-surface`, `data-build-status-bar`, navigation labels, reduced-motion zero-animation rule).

Do the Build routes in this order:
1. Governance and captures for all Build routes.
2. The reference-backed pages with present primaries: `/build/providers`, `/build/ai/models`, `/build/ai/router`, `/build/deployments`, `/build/terminal`, `/build/powershell`, `/build/pipeline`, `/build/platform`, `/build#workspace`.
3. The blocked pages: `/build/engineering`, `/build/apps`, `/build/services`, `/build/docs`, `/build/settings` - implement only the honest system extension, mark the gaps, request the missing owner files. Do not label them reference-matched.
4. The no-reference AI pages: `/build/ai/control`, `/build/ai/arena`, `/build/ai/senshial`, `/build/ai/usage` - restrained system extension, no fake telemetry.
5. The protected arrival: preserve `/build` and re-verify its contracts.

### Batch 2 - WordPress + Web + Products + Solutions
Routes: `/wordpress` and all subroutes, `/web`, `/products`, `/products/[slug]`, `/solutions`, `/solutions/[slug]`.

Rules: group variants; one studio, one marketplace, one provider center; no duplicate pages for variants; Arabic studio must be genuinely RTL and legible; live WP.org data may be unavailable, so show honest unavailable states.

### Batch 3 - Public identity and operations
Routes: `/`, `/about`, `/creative`, `/creative/[slug]`, `/labs`, `/work`, `/engineering`, `/growth`, `/growth/[slug]`, `/command/campaigns`, `/command/clients`, and the remaining `/command/*` routes.

Rules: Home/About protected surfaces; Growth 12/14 are one surface in two languages; Command routes without primary references are `NO_REFERENCE` and must not claim parity; no fake campaigns, leads, analytics, or client data.

### Batch 4 - Commerce, Signal, auth, support
Routes: `/store`, `/store/admin`, `/signal` + subroutes, `/login`, `/register`, `/account`, `/forgot-password`, `/update-password`, `/contact`, `/support/*`, `/legal/*`, `/docs/*`, `/software/*`.

Rules: these are mostly `NO_REFERENCE`. Do not invent a visual reference. Build a coherent extension of the existing KNOUX system, keep all commerce/payment/reputation/legal states honest, and report that parity is not claimed. If the owner supplies references later, reopen the batch.

### Batch 5 - Cross-platform pass
RTL/LTR, 320-1920 widths, reduced motion, keyboard, screen-reader labels, contrast, performance budgets, shared tokens, duplicate component cleanup, no horizontal scroll, no console errors, no layout shift.

## 9. NO-REFERENCE PROTOCOL

When a route is `NO_REFERENCE` or `BLOCKED_REFERENCE_MISSING`:

1. Do not invent a visual reference and do not describe a system extension as parity.
2. Build from the existing KNOUX design system: matte graphite, off-white, restrained lavender, thin architectural borders, strong negative space, controlled depth, near-zero decorative glow.
3. Use the real data contract and design the honest states: loading, empty, error, unauthorized, success, disabled, offline.
4. Keep the composition quiet and coherent; do not borrow a reference's signature composition without an explicit assignment.
5. Report the exact missing file or decision to the owner; do not bury it.
6. If the owner supplies the reference later, reopen the section and run the full parity method. Do not silently upgrade the status.

## 10. STATE, VIEWPORT, RTL, MOTION, PERFORMANCE

For every section, verify:

- Viewports: 320, 360, 390, 768, 1024, 1280, 1366, 1440, 1920. Record `scrollWidth`/`clientWidth` at each.
- RTL/LTR: mirrored layout, readable Arabic, no clipped glyphs, no reversed icon meaning. Arabic copy must be real and reviewed; `?????` placeholders are a defect.
- Reduced motion: no RAF loops, no nonessential animations, static canonical mark where required.
- Keyboard: all interactive controls reachable; focus visible; no focus trap outside dialogs; Escape closes what it should.
- Accessibility: axe 0 critical/serious on representative routes; labels, roles, contrast, and target sizes checked.
- Performance: no more than the agreed blur/canvas budget; offscreen animations pause; DPR cap; no permanent WebGL; no layout shift.
- Console: no uncaught errors on non-authenticated routes. Expected 401s from authenticated Build APIs are classified as expected, not hidden.

## 11. VERIFICATION GATES (RUN ON THE EXACT CANDIDATE)

At minimum:

```powershell
npm run lint
npx tsc --noEmit
npm run build
npm test
npm run audit:css-integrity
```

Then the affected Playwright specs per project (desktop/tablet/mobile). Prefer CI for the full matrix; if running locally, split by project and use an owned production server with a fixed port, and stop it cleanly.

Record:

- 0 lint errors (warnings classified; do not hide a regression).
- 0 TypeScript errors.
- Production build succeeds; record the route count.
- Unit/integration tests pass; record the exact count.
- CSS integrity passes.
- E2E affected specs pass; record per project.
- axe: 0 critical/serious on representative routes.
- No horizontal overflow at the required widths.
- No uncaught console errors on non-authenticated routes.
- Reduced motion: static where required.
- RTL: readable and mirrored.
- Visual evidence: production captures at the recorded SHA plus overlay/diff.

Never weaken a test to make a failure disappear. If a spec is stale because the accepted UI changed, update it to the real control and prove the new path. Do not restore a removed UI just to satisfy a stale locator.

## 12. GIT AND INTEGRATION DISCIPLINE

- Work on a dedicated branch from the current `origin/main`. Do not commit on a detached HEAD.
- The repository requires a PR and linear history. Use squash/rebase merge; never push a merge commit to `main`; never force-push.
- Preserve other worktrees and uncommitted work. Do not `reset --hard`, `clean -fd`, or delete branches you do not own.
- Commit in reviewable slices: governance, tokens/harness, one section or one coherent family per commit.
- Every commit message states the route/section and the evidence.
- Before pushing: `git diff --check`, `git status`, `git log --oneline origin/main..HEAD`, and a final tree review.
- After pushing: open a PR with the manifest/evidence links, wait for required checks, fix failures, merge only when green, then fetch and verify `origin/main` contains the work.

## 13. STATUS LABELS AND FINAL REPORT

Use exactly these labels in every report:

- `REFERENCE_BACKED - IMPLEMENTED AND VERIFIED` (real compare + tests + production capture)
- `REFERENCE_BACKED - IMPLEMENTED, VERIFICATION PENDING`
- `SUPPORTING_ONLY - IMPLEMENTED, NOT PIXEL-PARITY`
- `NO_REFERENCE - SYSTEM EXTENSION ONLY`
- `PROTECTED - PRESERVED`
- `BLOCKED_REFERENCE_MISSING`
- `NOT STARTED`

Report, with real values only:

1. Base `origin/main` SHA and candidate branch SHA.
2. PR number/URL, required checks, merge method, final `origin/main` SHA.
3. Route inventory count and how many are `REFERENCE_BACKED`, `SUPPORTING_ONLY`, `NO_REFERENCE`, `PROTECTED`, `BLOCKED`.
4. Per-batch status and the exact sections completed.
5. Build/lint/typecheck/unit/CSS/e2e results, per project, exact counts.
6. Visual evidence paths and comparison method.
7. Remaining defects and missing owner references.
8. Anything not verified, stated plainly.
9. Exact next action.

## 14. DEFINITION OF DONE (PER SECTION)

A section is done only when all are true:

1. Primary reference exists and is hashed, or `NO_REFERENCE` / `BLOCKED_REFERENCE_MISSING` is declared with owner-visible reasoning.
2. Composition, hierarchy, geometry, typography, palette, material, and responsive intent are matched/measured.
3. Real data only; all loading/empty/error/unauthorized/success states are honest.
4. Required viewports + RTL/LTR + reduced motion verified.
5. Keyboard, focus, labels, contrast, and axe pass.
6. No horizontal overflow, no clipped text, no console errors, no layout shift.
7. Production capture + overlay/diff evidence exists at the recorded SHA.
8. Affected e2e specs pass; no test weakened to hide a regression.
9. `REFERENCE_MANIFEST.json`, `ROUTE_MATRIX.md`, `DECISIONS.md`, `DEFECTS.md` updated.
10. Commit/PR created with exact evidence; final report uses the correct status label.

## 15. START NOW

Begin with Phase 0 on the real repository. Produce the route inventory and the reference manifest skeleton first. Then execute Batch 1.

Do not wait for permission for safe, reversible implementation details. Do ask for the missing owner references by exact route list; do not invent them. Do not let a missing reference turn into an unlabeled approximation.

The final product must feel like one KNOUX: matte graphite, off-white, restrained lavender, thin architectural borders, strong negative space, controlled depth, and real software. Each section must be recognizably its reference, not a generic dashboard and not a worse approximation.
