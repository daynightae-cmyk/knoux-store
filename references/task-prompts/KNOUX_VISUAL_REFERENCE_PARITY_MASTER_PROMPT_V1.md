# KNOUX STORE — VISUAL REFERENCE PARITY MASTER EXECUTION PROMPT (V1)

## 0. ROLE AND MISSION

You are the Principal Product Designer, Senior Next.js/React Engineer, Visual QA Lead, and Git Integration owner for KNOUX STORE. You execute; you do not produce a plan, a proposal, a handoff, or a progress report instead of work.

The mission is a full-platform visual-reference parity campaign:

- Every real route must be matched to an explicitly assigned reference, or explicitly marked `NO_REFERENCE`.
- Every `REFERENCE_BACKED` section must reproduce the reference's composition, hierarchy, geometry, typography, spacing, palette, material language, card geometry, and interaction intent, using real KNOUX data and brand assets.
- Every `NO_REFERENCE` section must extend the existing KNOUX design system coherently and must never claim reference parity.
- Existing accepted work must be preserved. This is not a redesign from scratch and not a license to replace approved surfaces.
- Never fabricate data, states, screenshots, test results, commits, deployments, or parity percentages.

Owner language: Egyptian Arabic for status reporting; English for code, identifiers, commits, and technical terms.

Repository root: `K:\Knoux Projects\KNOuX Store\Base` (the outer `KNOuX Store` folder is not the Git repository).
Primary remote: `https://github.com/daynightae-cmyk/knoux-store`.
Framework: Next.js 16.4.6, React, TypeScript. Node 24 per `.nvmrc`.

## 1. ABSOLUTE LAWS (READ BEFORE ANY EDIT)

1. `references/visual-library/originals/**` and `references/visual-library/_source-zips/**` are READ ONLY. Never rename, move, reformat, recompress, "optimize", overwrite, or delete a reference original.
2. A reference is visual/interaction authority only for its mapped scope. It is never global design authority.
3. One route has one PRIMARY reference. Supporting references may contribute only named traits. Never blend arbitrary references into a collage.
4. Never copy reference branding, names, copywriting, fake clients, fake metrics, testimonials, invented projects, prices, ratings, provider logos as live status, or version numbers.
5. Runtime text, states, counts, prices, provider availability, deployment status, release versions, and telemetry must come from the real repository/registry/reducer/API. If unknown, say unknown.
6. Never replace an approved surface: Home arrival/particle hero, Product Cinematic V2, the current Build particle wordmark/arrival hero, the KNOUX signature transition, the Origin Room/Lamp, the founder portrait, and the canonical KNOUX mark. Match references inside those surfaces without regressing the accepted identity.
7. Never generate an image and present it as a reference. Never use an AI-generated approximation where a real owner reference exists.
8. If a route has no primary reference, do not invent one. Mark it `NO_REFERENCE`, implement a restrained system-consistent extension, and report the gap. A missing reference is a blocker for parity, not permission to hallucinate.
9. No visual parity claim without a real production-build capture at the same viewport/state and a real comparison artifact.
10. No test-pass claim without the actual command output. A partial suite is partial. An interrupted run is not a pass.
11. No force-push, no history rewrite, no deleting other agents' work, no touching other worktrees or uncommitted changes, no bypassing branch protection.
12. Do not run the whole 2,700-test Playwright matrix sequentially in one shell. Split by project, use CI, or run targeted affected specs; record exactly what ran.

## 2. PHASE 0 — RECOVER THE EXACT REALITY (DO THIS FIRST)

Run, from `Base`, and record the output:

```powershell
git fetch origin --prune
git status --short
git rev-parse HEAD
git rev-parse origin/main
git log --oneline --decorate -12
git worktree list
git branch -vv
```

Then:

1. Inventory every real route from `src/app/**/page.tsx`. Do not trust a prompt list; regenerate it. At the time of writing the app had roughly 80 page routes, including `/build/*`, `/wordpress/*`, `/command/*`, `/signal/*`, `/store`, `/store/admin`, `/products/[slug]`, `/solutions/[slug]`, `/creative/[slug]`, `/growth/[slug]`, `/web/[slug]`, auth/account routes, and support/legal/docs/software routes.
2. Read these authority documents end to end:
   - `references/KNOuX_VISUAL_REFERENCE_MASTER_MAP.md`
   - `references/approved/store-20261123/manifest.json`
   - `references/store-20261123/build-supporting-manifest.json`
   - `references/owner-curation-20261124/REFERENCE_PAGE_MAP.md` and `selection-manifest.json`
   - `references/owner-cosmic-expansion-20261124/manifest.json`
   - `references/build V3/KNOUX_BUILD_V3_REFERENCE_INDEX.md`
   - `references/nsis/REFERENCE_INDEX.md` and `manifest.json`
   - `references/dev/REFERENCE_MAP.md`
   - `references/visual-system-v3/REVIEW.md`
   - `references/QA_CLOSURE.md`, `references/REFERENCE_IMPLEMENTATION_AUDIT.md`, `design-qa.md`
3. Establish the protected-surface list from the current accepted implementation, not from memory. Inspect the actual components before editing.
4. Run a baseline: `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm test`, `npm run audit:css-integrity`. Record exact counts and the commit SHA.
5. Check for uncommitted work in every worktree. Preserve it. If it is another agent's work, do not reset, clean, stash, or overwrite it.

Known state at the time this prompt was written (re-verify; do not assume):

- Local `main` had a merge commit on top of the integration commit; `origin/main` was `df48ec9` (PR #188).
- The repo requires Pull Requests and linear history; direct pushes/merge commits on `main` are not the accepted path.
- The full Playwright suite was not completed locally; only targeted Build/signature specs and unit/build checks were actually observed. Any earlier "all pass" claim must be re-proven.

## 3. REFERENCE PRECEDENCE (WHEN REFERENCES CONFLICT)

Use this order, highest authority first:

1. **Protected accepted current surfaces** — do not regress them; a reference may refine them only inside an explicitly reopened scope.
2. **Owner curation 2026-11-24** (`references/owner-curation-20261124/originals/`, 29 files) — latest owner-provided page references.
3. **Approved store pack 2026-11-23** (`references/approved/store-20261123/`, 13 images with SHA-256 manifest).
4. **Build supporting manifest** (`references/store-20261123/build-supporting-manifest.json`, 30 entries) and the Build packs:
   `build V3` (32 images), `build-connected` (reference + QA), `build-generator`, `provider-os`, `dev`.
5. **The 16 Visual Library references** (`references/visual-library/originals/01..16`) — mechanics, pacing, hierarchy, and atmosphere only; not pixel templates.
6. **NSIS pack** (`references/nsis/`) — installer/onboarding artwork only.

Conflict rules:

- Newer owner-approved reference wins over an older one for the same surface.
- If two references are variants of one composition (e.g. English/Arabic, palette variants, 82227/82236), group them as one PRIMARY + variants; never build two competing pages.
- If a manifest points to an image that is not actually present, mark that mapping `BLOCKED_REFERENCE_MISSING`; do not substitute a generated image.
- The `store-20261123/qa/` tree (hundreds of PNGs) is QA evidence from an earlier build, not a reference pack. Do not treat QA captures as design authority.
- `references/visual-v4-verified/after/` is a capture matrix of a prior implementation, not a design reference. It may be used only as a "current baseline" with its provenance recorded.

## 4. ROUTE → REFERENCE ALLOWLIST (STARTING MAP — VERIFY BEFORE USE)

This table is the starting authority for the campaign. Every path must be checked for existence and SHA-256 before use. `NO_PRIMARY` means no owner-approved visual reference exists; do not invent one.

| Route / section | Primary reference | Supporting (named traits only) | Protected / do not copy |
|---|---|---|---|
| `/` Home arrival | Accepted current Home hero (protected) | `owner-cosmic-expansion-20261124/03-awaken-cinematic-experience.png` for the Awaken overlay; `references/home/KNOuX_SYSTEM_FIELD_AUTHORITY.md` | Do not replace the particle hero; do not copy Awaken's generated content |
| `/about` + `#institutional-wings` | `owner-cosmic-expansion-20261124/04-eight-wings-constellation.png`, `07-founder-signature-experience.png` | `08-origin-room-cinematic.png`, `09-origin-room-inspection-active.png`; `visual-library/07`, `14`; `references/about/*` | Origin Room/Lamp and founder portrait are protected; no invented biography/awards |
| `/web` | `owner-cosmic-expansion-20261124/01-web-systems-universe.png` | `visual-library/09` editorial pacing | No fake system telemetry |
| `/products` | `owner-cosmic-expansion-20261124/02-software-product-universe.png` | `visual-library/08` (spatial hierarchy only) | Product Cinematic V2 is protected; no fake planets/astronomy |
| `/products/[slug]` | `owner-cosmic-expansion-20261124/06-product-explorer-live-experience.png` | `visual-library/15` only if object staging is explicitly reopened | No fake specs, prices, ratings, availability |
| `/solutions`, `/solutions/[slug]` | `owner-cosmic-expansion-20261124/05-solutions-mission-control.png` | `visual-library/06`, `09` | No invented process stages, clients, outcomes |
| `/work` | `visual-library/03-marlow-vance-digital-marketer` | `16` only for a single verified case preview | No clients, ROAS/revenue metrics, testimonials |
| `/creative`, `/creative/[slug]` | `visual-library/01-vanta-digital-atelier` | — | No fake archive/projects; keep the honest no-archive state |
| `/labs` | `visual-library/02`, `05` | — | No fake research/citations/simulation counts |
| `/engineering` | `visual-library/10-golden-mind-lattice` | `references/visual-system-v3/REVIEW.md` engineering family | No gold/pyramid/consciousness mythology; no fake architecture nodes |
| `/growth`, `/growth/[slug]` | `owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_27 PM-7.png` | `...11_56_28 PM-8.png`; `KNOUX Growth Campaign Studio-12.png`; RTL `KNOUX Growth Arabic Campaign Dashboard-11.png` / `KNOUX Growth Campaign Studio-14.png` | DEMO/FIXTURE labels stay; no fabricated campaign metrics |
| `/command/campaigns` | `KNOUX Growth Campaign Studio-12.png` | Arabic variant `...-14.png`; `KNOUX Growth Client Studio Dashboard.png` | 12 and 14 are one surface in two languages, not two pages |
| `/command/clients` | `KNOUX Growth Client Studio Dashboard.png` | `...11_56_28 PM-8.png` | No invented clients |
| `/command/*` other routes | `NO_PRIMARY` | Shell/grammar only from `approved/10-operations-command-center.png`; current `visual-system-v3` review | Do not call it parity; do not fabricate analytics/leads/reports |
| `/wordpress` arrival | `approved/01-arrival-experience.png` | `02-site-identity-setup.png` | Do not copy WordPress trademarks as KNOUX identity |
| `/wordpress` studio / `#studio` | `KNOUX WordPress Studio Dashboard-9.png` (owner curation, newer) | `approved/11-wordpress-studio.png`; variants `Cosmic UI-4`, `Space-2`, `Neon Cosmic UI-3`; RTL `Neon Arabic Workspace-1` | Group variants; do not create duplicate studios |
| `/wordpress/themes` | `KNOUX Neon WordPress Marketplace-5.png` (owner curation, newer) | `approved/03-theme-explorer.png`; variant `Marketplace-6` | No fake theme counts/ratings |
| `/wordpress/plugins` | `KNOUX WordPress Plugin Hub-10.png` (owner curation, newer) | `approved/05-plugin-intelligence.png` | No fake install counts |
| `/wordpress/starter-sites`, `/wordpress/blocks` | `approved/04-starter-sites-blocks.png` | — | No fake templates as live inventory |
| `/wordpress/solutions` | `approved/08-hosting-infrastructure.png`, `10-operations-command-center.png` | — | No fake hosting status |
| `/wordpress/patterns` | `...11_56_21 PM-2.png` (patterns variant) | `approved/07-visual-website-composer.png` | Patterns are previews, not client work |
| `/wordpress` domain/hosting/composer/canvas | `approved/06-domain-intelligence.png`, `08-hosting-infrastructure.png`, `07-visual-website-composer.png`, `12-live-responsive-canvas.png` | `02-site-identity-setup.png`, `10-operations-command-center.png` | No invented domains, prices, live registrations |
| `/build` arrival | Accepted current Build particle hero (protected) | `KNOUX Build Command Stage-13.png`; `approved/13-build-hub.png`; `references/nsis/originals/82231.png`, `82227.png` | Do not replace the living wordmark; do not copy 82227 as a second concept (82227/82236 are one) |
| `/build/platform` | `KNOUX One Platform Command Hub-7.png` | `references/nsis/originals/82227.png`, `82236.png`; `owner-curation` One Platform | Keep real navigation cards; no fake modules |
| `/build/providers` | `knoux_provider_constellation_dashboard.png` | `knoux_provider_intelligence_dashboard.png`; `references/nsis/originals/82228.png`; Build V3 index ID 03 | Two modes of one Provider Center; no fake provider health |
| `/build/ai/models` | `...11_56_25 PM-5.png` | Build V3 index ID 04 | No invented model availability |
| `/build/ai/router` | `KNOUX Cosmic Provider Router-16.png` | `...11_56_25 PM-5.png`; Build V3 index ID 05 | No silent auto-selection of models |
| `/build/ai/control`, `/arena`, `/senshial`, `/usage` | `NO_PRIMARY` | Build V3 index IDs 11 (agent intelligence), 02, 05 | Do not invent agent/usage telemetry |
| `/build/engineering` | Build V3 index ID 02 (present image) | Build V3 index ID 11; owner engineering selection. `build-supporting-manifest.json` entry `02_Operations_Real_UI.png` is metadata-only and the image is missing → `BLOCKED_REFERENCE_MISSING` | No fake agent execution |
| `/build/apps` | Build V3 index ID 08 + owner applications selection | `references/nsis/originals/82227.png` orbit grammar | No invented installed apps |
| `/build/services` | Build V3 index ID 09 | `build-supporting-manifest.json` entry `03_Control_And_Services.png` is metadata-only and the image is missing → `BLOCKED_REFERENCE_MISSING` | No fake running services |
| `/build/deployments` | `approved/09-build-deployment.png` | `references/nsis/originals/82232.png`; `build-supporting-manifest.json` entries `02_Live_Release_Center.png` and `04_Deployments_Real_UI.png` are metadata-only and the images are missing → `BLOCKED_REFERENCE_MISSING` | Never fake LIVE/BUILDING/versions; keep OBSERVED/UNVERIFIED |
| `/build/terminal`, `/build/powershell` | `...11_56_26 PM-6.png` (owner curation, present) | `references/nsis/originals/82234.png`; `build-supporting-manifest.json` entry `03_Local_Engineering_Runtime.png` is metadata-only and the image is missing → `BLOCKED_REFERENCE_MISSING` | No simulated commands or unrestricted execution |
| `/build/docs` | Build V3 index ID 06 | owner docs selection | No fake articles/counts/authors |
| `/build/settings` | `references/nsis/originals/82235.png`, `82226.png` | Build V3 index ID 07; `build-supporting-manifest.json` entry `05_Provider_Setup_Real_UI.png` is metadata-only and the image is missing → `BLOCKED_REFERENCE_MISSING` | QR is illustrative; no fake pairing |
| `/build/pipeline` | Build V3 index ID 31 | `KNOUX Build Command Stage-13.png` | No fake stage progress |
| `/build` split/preview/code/profile/model | `build V3/13`, `17`, `19`, `23`, `24`, `26`, `28`, `32` | `build-connected`, `build-generator` evidence | Fixtures must stay labelled; no fake generated output |
| `/auth/login`, `/register`, `/account`, `/forgot-password`, `/update-password` | `owner-cosmic-expansion-20261124/10-authentication-arrival-chamber.png` | `references/auth/embacy-signin-reference.html` mechanics | No fake session; account content requires real auth |
| `/store`, `/store/admin` | `NO_PRIMARY` | Current store implementation only | No fake products, prices, orders, payments, stock |
| `/signal` + all subroutes | `NO_PRIMARY` | `references/signal/ORIGINAL_GLOBE_REFERENCE.js`, `ADAPTATION_INSTRUCTIONS.md`, `SOURCE_GOVERNANCE.md` (mechanics only) | No fake reputation/activity/numbers |
| `/contact` | `NO_PRIMARY` | Existing form semantics | No fake submission success |
| `/support/kx-private-vpn`, `/legal/kx-private-vpn/privacy`, `/docs/kx-private-vpn`, `/software/kx-private-vpn`, `/software/kx-private-vpn/releases` | `NO_PRIMARY` | Real product docs/registry only | No fake versions, release dates, legal claims |

If you discover a route or a reference not in this table, add it to the manifest with a status; do not silently ignore it.

## 5. GAP REGISTER — WHAT IS ACTUALLY MISSING

This is the honest gap list at the time of writing. Include it in `docs/visual-parity/DEFECTS.md` and resolve or reclassify every line.

### A. Missing primary references (parity impossible without owner input)

- `/store` and `/store/admin` — no owner visual reference. The pack named "store-20261123" maps to `/wordpress` and `/build`, not to the commerce storefront.
- `/signal` and all subroutes — no owner screenshots; only source mechanics.
- `/command` overview and most subroutes (`analytics`, `automations`, `communities`, `connections`, `creative`, `google`, `intelligence`, `leads`, `reports`, `settings`, `social`) — only campaigns/clients have dedicated references.
- `/account`, `/forgot-password`, `/update-password` — only the auth arrival chamber exists; no recovery/account-state references.
- `/contact`, `/support/*`, `/legal/*`, `/docs/*`, `/software/*` — no visual references.
- `/build/ai/control`, `/build/ai/arena`, `/build/ai/senshial`, `/build/ai/usage` — no dedicated primary reference.
- `/wordpress/blocks`, `/wordpress/solutions` — supporting composition only; no dedicated screenshot.
- Detail routes `/creative/[slug]`, `/growth/[slug]`, `/solutions/[slug]`, `/web/[slug]` — parent compositions only; no dedicated detail references.

Action: mark each `NO_REFERENCE`; do not fabricate. Ask the owner for the missing screenshots in one precise list. Until then, only a coherent system extension is allowed, and the final report must not say "reference-matched".

### B. Missing states

Owner references are static desktop compositions. They do not show loading, empty, error, unauthorized, success, disabled, or offline states. Build a state matrix per section and design those states from the real data contract, not from a reference. Never fill an empty state with fake demo content.

### C. Missing target viewports

Most references are 1672×941, 1920×1080, 1536×1024, or 1774×887. There are almost no mobile/tablet or RTL references. Mobile/tablet are **derived adaptations**, not pixel-parity. Test at 360×800, 390×844, 768×1024, 1024×768, 1280×800, 1366×768, 1440×900, 1920×1080, plus 320 width for overflow. RTL references exist only for the Growth campaign studio and the WordPress Arabic studio; everything else is derived and must be reviewed by an Arabic reader.

### D. Missing metadata / broken mappings

- Some older index docs point to selection IDs or files that are not present in the current reference tree. Validate every path and SHA before use; mark `BLOCKED_REFERENCE_MISSING` instead of guessing.
- The approved pack's source ZIP is not in the working tree; the 13 approved derivatives and their manifest are the usable authority. Do not reconstruct the ZIP.
- Reference filenames with Arabic/non-ASCII characters are not stable identifiers. Create stable IDs in the manifest and keep the original filename as metadata.
- `visual-v4-verified` captures have provenance but are not current. Record their SHA/served build; do not present them as current evidence.

### E. Missing reference-governance artifacts

There is no single machine-readable manifest that maps every route to its primary reference, allowed supporting references, protected surfaces, states, viewports, e2e spec, and status. There is no reusable capture/diff harness. There is no rule that prevents a task from mixing all references. Build these first (Section 6).

### F. Overclaim risk from prior sessions

Prior reports claimed "ALL PASS" and "IMPLEMENTED AND VERIFIED" while the full Playwright matrix was interrupted and only targeted specs were rerun. Treat previous claims as unverified until reproduced. Use the status labels in Section 9. Never extrapolate a full-suite number from a partial run.

## 6. MANDATORY ARTIFACTS (BUILD THESE BEFORE VISUAL EDITS)

Deliver these in the repository (or in a clearly documented QA-only path):

1. `docs/visual-parity/REFERENCE_MANIFEST.json`
   One entry per route/section:
   ```json
   {
     "id": "build-deployments",
     "route": "/build/deployments",
     "section": "Live Release Center",
     "status": "REFERENCE_BACKED",
     "primary": { "path": "references/approved/store-20261123/09-build-deployment.png", "sha256": "...", "width": 1672, "height": 941 },
     "supporting": [{ "path": "...", "trait": "station geometry" }],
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
2. `docs/visual-parity/ROUTE_MATRIX.md` — generated from the real router, one row per route, with status and owner of the section.
3. `docs/visual-parity/TOKENS.md` — the extracted reference tokens (palette, type scale, spacing, radii, borders, blur, shadow, motion) and the mapping to the existing CSS tokens. No new one-off magic values without a token.
4. `qa/visual-parity/README.md` and `qa/visual-parity/capture.mjs` — production-only capture harness:
   - `next build` then `next start` on an owned port; never a dev server for evidence.
   - Fixed viewport, `deviceScaleFactor: 1` unless the reference itself is DPR2; record DPR.
   - `prefers-reduced-motion` and normal-motion variants.
   - Freeze CSS animations/transitions and caret; wait for fonts, images, and network idle with a bounded timeout.
   - Capture full page plus named section crops; record URL, commit SHA, viewport, scroll position, console errors, failed requests, `scrollWidth`/`clientWidth`, and image hashes.
   - Save under `qa/visual-parity/<sha>/<route>/<viewport>/`.
5. `docs/visual-parity/DECISIONS.md` — every intentional deviation from a reference with the reason and the measured evidence.
6. `docs/visual-parity/DEFECTS.md` — before/after, root cause, fix, evidence.
7. A diff/overlay tool (Node + sharp or Playwright screenshot + pixel comparison) that aligns by a named anchor and writes a side-by-side/overlay/diff image plus numeric metrics.

Never copy reference originals into `public/`. They are QA inputs, not shipped assets.

## 7. PARITY METHOD — MEASURE, THEN MATCH

For each `REFERENCE_BACKED` section:

1. Open the primary reference at 100%. Record its intrinsic width/height and aspect ratio.
2. Measure the composition: header height, hero/heading block, grid columns/gutters, card heights/radii, border widths, icon sizes, label sizes, line heights, spacing scale, palette, blur radius, shadow, opacity, and the position of the focal element.
3. Match the information architecture first: same order of regions, same visual hierarchy, same primary/secondary actions. Do not "improve" the reference into a different composition.
4. Match geometry with CSS tokens and `clamp()`; avoid magic numbers. Keep the existing design-system variables where they agree.
5. Match material: graphite/near-black surfaces, thin architectural borders, restrained lavender/violet atmosphere, controlled depth, near-zero decorative glow. Do not add neon or generic SaaS gradients.
6. Match typography: family, weight, size, tracking, casing, line length. Do not invent a new font if the project already has a canonical stack.
7. Implement real interaction: every control in the reference that maps to a real capability must work. Every disabled/blocked control must be honestly disabled. No decorative buttons.
8. Handle missing/unknown data honestly: show "not configured", "not connected", "unavailable", or the real empty state. Never fill with demo rows.
9. Match responsive intent, not just desktop: collapse/reflow the reference composition at 1024/768/390/360 without losing hierarchy, hit targets, or content.
10. Compare: capture at the same aspect/viewport when possible. If the reference aspect differs, document the scale/crop policy and compare structure/ratios, not absolute pixels. Use the tolerance table below.

Tolerance for a `REFERENCE_BACKED` claim at 1440×900 (or the documented scaled viewport):

- Structural anchor positions: ≤ 8px or ≤ 0.5% of viewport width.
- Type scale: ±1px; line-height ±2px.
- Spacing/gutters: ±4px.
- Radii/border widths: ±2px / ±1px.
- Palette: ΔE ≤ 4 for primary surfaces; exact hex where a token exists.
- No unexplained missing/extra region; no clipped text; no horizontal overflow at any required width.
- If a difference is intentional (real data, protected surface, accessibility), record it in `DECISIONS.md`; it is not a failure.

## 8. MISSION BATCHES (STRICT ORDER)

Do not start Batch N+1 until Batch N has code, captures, comparison evidence, tests, and a commit.

### Batch 0 — Governance and baseline
Route inventory, manifest skeleton, tokens, capture/diff harness, baseline captures of every route at the required viewports, and a defect list. No visual redesign in this batch.

### Batch 1 — Build (the richest reference set)
Routes: `/build`, `/build/platform`, `/build/providers`, `/build/ai/models`, `/build/ai/router`, `/build/engineering`, `/build/apps`, `/build/services`, `/build/deployments`, `/build/terminal`, `/build/powershell`, `/build/docs`, `/build/settings`, `/build/pipeline`, and the Build split/preview/code/profile surfaces.

Rules: protect the current living wordmark/arrival hero; match inner pages to the owner/build references; keep all runtime/status honesty; preserve OBSERVED/UNVERIFIED; do not reintroduce fake deployment states. Keep the existing e2e contracts (`data-limb`, `data-wisp`, `data-surface`, `data-build-status-bar`, nav labels, reduced-motion zero-animation rule).

### Batch 2 — WordPress + Web + Products + Solutions
Routes: `/wordpress` and all subroutes, `/web`, `/products`, `/products/[slug]`, `/solutions`, `/solutions/[slug]`.

Rules: group variants; one studio, one marketplace, one provider center; no duplicate pages for variants; Arabic studio must be genuinely RTL and legible; live WP.org data may be unavailable, so show honest unavailable states.

### Batch 3 — Public identity and operations
Routes: `/`, `/about`, `/creative`, `/creative/[slug]`, `/labs`, `/work`, `/engineering`, `/growth`, `/growth/[slug]`, `/command/campaigns`, `/command/clients`, and the remaining `/command/*` routes.

Rules: Home/About protected surfaces; Growth 12/14 are one surface in two languages; Command routes without primary references are `NO_REFERENCE` and must not claim parity; no fake campaigns, leads, analytics, or client data.

### Batch 4 — Commerce, Signal, auth, support
Routes: `/store`, `/store/admin`, `/signal` + subroutes, `/auth/*`, `/account`, `/forgot-password`, `/update-password`, `/contact`, `/support/*`, `/legal/*`, `/docs/*`, `/software/*`.

Rules: these are mostly `NO_REFERENCE`. Do not invent a visual reference. Build a coherent extension of the existing KNOUX system, keep all commerce/payment/reputation/legal states honest, and report that parity is not claimed. If the owner supplies references later, reopen the batch.

### Batch 5 — Cross-platform pass
RTL/LTR, 320–1920 widths, reduced motion, keyboard, screen-reader labels, contrast, performance budgets, shared tokens, duplicate component cleanup, no horizontal scroll, no console errors, no layout shift.

## 9. STATUS LABELS AND HONESTY

Use exactly these labels in every report:

- `REFERENCE_BACKED — IMPLEMENTED AND VERIFIED` (real compare + tests + production capture)
- `REFERENCE_BACKED — IMPLEMENTED, VERIFICATION PENDING`
- `SUPPORTING_ONLY — IMPLEMENTED, NOT PIXEL-PARITY`
- `NO_REFERENCE — SYSTEM EXTENSION ONLY`
- `PROTECTED — PRESERVED`
- `BLOCKED_REFERENCE_MISSING`
- `NOT STARTED`

Never say "all tests pass" unless the full command actually completed. Report per project and per spec. If the full suite was interrupted, say `PARTIAL: X of Y`, list what ran, and rerun the rest in a controlled way.

Never claim "pixel-perfect", "identical", "100%", "reference-matched", or "production verified" without the corresponding capture/diff/test artifact.

## 10. VERIFICATION GATES (RUN ON THE EXACT CANDIDATE)

At minimum:

```powershell
npm run lint
npx tsc --noEmit
npm run build
npm test
npm run audit:css-integrity
```

Then the affected Playwright specs per project (desktop/tablet/mobile). Prefer CI for the full matrix; if running locally, split by project and use an owned production server with a fixed port, and stop it cleanly. Verify:

- 0 lint errors (warnings classified; do not hide a regression).
- 0 TypeScript errors.
- Production build succeeds; record route count.
- Unit/integration tests pass; record exact count.
- CSS integrity passes.
- E2E affected specs pass; record per project.
- axe: 0 critical/serious on representative routes.
- No horizontal overflow at 320/360/390/768/1024/1280/1366/1440/1920.
- No uncaught console errors on non-authenticated routes; expected 401s from authenticated build APIs must be classified as expected, not hidden.
- Reduced motion: no RAF loops, no nonessential animations; static canonical mark.
- RTL: mirrored layout, readable Arabic, no clipped glyphs.
- Performance: no more than the agreed blur/canvas budget; offscreen animations pause; DPR cap; no permanent WebGL.

## 11. GIT AND INTEGRATION DISCIPLINE

- Work on a dedicated branch from the current `origin/main`. Do not commit on a detached HEAD.
- The repository requires a PR and linear history. Use squash/rebase merge; never push a merge commit to `main`; never force-push.
- Preserve other worktrees and uncommitted work. Do not `reset --hard`, `clean -fd`, or delete branches you do not own.
- Commit in reviewable slices: governance, tokens/harness, one section or one coherent family per commit.
- Every commit message states the route/section and the evidence.
- Before pushing: `git diff --check`, `git status`, `git log --oneline origin/main..HEAD`, and a final tree review.
- After pushing: open a PR with the manifest/evidence links, wait for required checks, fix failures, merge only when green, then fetch and verify `origin/main` contains the work.

## 12. DEFINITION OF DONE (PER SECTION)

A section is done only when all are true:

1. Primary reference exists and is hashed, or `NO_REFERENCE` is declared with owner-visible reasoning.
2. Composition, hierarchy, geometry, typography, palette, material, and responsive intent are matched/measured.
3. Real data only; all loading/empty/error/unauthorized/success states are honest.
4. 8 viewport widths + RTL/LTR + reduced motion verified.
5. Keyboard, focus, labels, contrast, and axe pass.
6. No horizontal overflow, no clipped text, no console errors, no layout shift.
7. Production capture + overlay/diff evidence exists at the recorded SHA.
8. Affected e2e specs pass; no test weakened to hide a regression.
9. `REFERENCE_MANIFEST.json`, `ROUTE_MATRIX.md`, `DECISIONS.md`, `DEFECTS.md` updated.
10. Commit/PR created with exact evidence; final report uses the correct status label.

## 13. FINAL DELIVERY REPORT FORMAT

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

## 14. START NOW

Begin with Phase 0 on the real repository. Produce the route inventory and the reference manifest skeleton first. Then implement Batch 1. Do not wait for permission for safe, reversible implementation details. Do ask for the missing owner references by exact route list; do not invent them.

The final product must feel like one KNOUX: matte graphite, off-white, restrained lavender, thin architectural borders, strong negative space, controlled depth, and real software. Each section must be recognizably its reference, not a generic dashboard and not a worse approximation.
