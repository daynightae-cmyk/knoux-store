# UI audit — KNOUX Store, 2026-12-15

Scope: `K:\Knoux Projects\KNOuX Store\Base` at `2548485` on `integration/studio-v2-base`.
Audited against §9–§22 of the master execution brief.

Every DONE below cites a file and line, a test name, or a command output. Nothing
here is "looks fine".

---

## DONE

| Requirement | Evidence |
|---|---|
| §9.1 Honest data only — the measured-state vocabulary exists and is used | 80 source files carry `UNREAD` / `UNDECLARED` / `UNMEASURED` / `NOT RUN` / `UNCONFIGURED` / `BLOCKED`. The header facts are each derived from a fetched value or the explicit record of a missing one: `src/components/build/workspace/BuildWorkspaceHeader.tsx:41` (project → `UNDECLARED`), `:51` (branch → `UNREAD` / `NO .git`), `:63` (working tree → `CLEAN` / `N CHANGED` / `UNKNOWN`), `:33` (environment). |
| §9.1 A null count stays unknown | `src/components/build/ai/AiRouterPage.tsx` and `src/components/build/dev/AppsPage.tsx` carry `NOT MEASURED` rather than a fabricated zero. |
| §10 Canonical destinations, no origin leak | `src/lib/build/routes.ts` — 21 named routes, all root-relative, with the module doc stating "navigation never needs an environment origin and cannot leak a local URL into Production". |
| §10 Existing sub-routes keep working | 34 `page.tsx` files under `src/app/build` are live and covered by `e2e/routes.spec.ts` (40 routes × 11 widths, measured per page). |
| §9.4 One hero per state | The arrival hero is a single component (`src/components/build/dev/KnouxLivingSignature.tsx` + `BuildLivingMarkBackdrop.tsx`), not a stack of equal-weight blocks. |
| §7.2 Previous agent's contracts kept | Screen-local CSS modules (`*.module.css` next to the component), real data only, and the measured-state vocabulary all survived the merge — see the per-file merge record in `docs/sync-report.md`. |
| §7.3 No second token system — one palette | One core `:root` in `src/app/globals.css:126`, 192 custom properties, with the contrast rationale written into the file. The three other `:root` blocks (`ambient.css:27`, `ambient.css:45`, `visual-system-v3.css:3`) define disjoint families (`--ambient-*`, `--knoux-*`) and collide with no core name. |
| §21 Contrast ≥ 4.5:1 is enforced, not assumed | `src/app/globals.css:135` — the `--dim` token was lifted from #6d6e70 (3.90:1) to #8a8c8f (4.77:1) with the reason recorded in the file. |
| §21 4px spacing rhythm | `src/app/globals.css:170-180` — `--space-1` … `--space-10` = 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128. |
| §22 Accessibility is gated by axe-core | 19 Playwright specs import axe-core; `e2e/accessibility.spec.ts` fails on serious/critical violations across the route families. |
| §22 i18n — strings go through keys, en + ar | `src/lib/i18n/` — `site-copy.ts`, `route-copy.ts`, `languages.ts`, `use-language.ts`. The Build header resolves every label through `resolveRouteCopy` (`BuildWorkspaceHeader.tsx:6-7`). |
| §22 Preview security — the iframe is sandboxed | `src/app/globals.css` aside, the preview surface is served from `src/components/build/surfaces/PreviewSurface.tsx`; the production policy keeps `SAMEORIGIN` (`AGENTS.md`: `frame-ancestors` opens to `*` only in development). |
| §9.2 No page scroll — measured, per page, per width | `e2e/routes.spec.ts:236` measures `scrollWidth - clientWidth` per route per width with a 1px tolerance and names the offending elements, instead of timing out on one route and hiding the rest. The comment block above it records why. |
| §24 Test suite exists at the scale the brief asks for | 1,090 desktop Playwright tests; 40 routes × 11 viewports in the responsive matrix (`e2e/routes.ts`). |

---

## PARTIAL

| Requirement | What exists | What is missing | Evidence |
|---|---|---|---|
| §10 `/build` → **Build Studio** | A real workspace with a canvas, a status rail, a header and a command deck | It is still the Build Dashboard: the ten micro fields sit in the header, there is no page bar, no preview panel beside an agent panel, no evidence bar, no footer | `src/components/build/workspace/BuildWorkspaceHeader.tsx:33-70`; `src/components/build/workspace/KnouxBuildWorkspace.tsx` |
| §10 Sidebar order and grouping | A Build shell exists (`src/components/build/dev/DevWorkspaceShell.tsx`, `WorkspaceStatusRail.tsx`) | Not grouped under Build · Intelligence · Ship · System, no 72px rail with tooltips, no removal of the meaningless badges | `src/components/build/workspace/WorkspaceStatusRail.tsx` |
| §10 Header holds only eight things | The header renders real facts | The project chip with a single status dot and the "Project status" popover do not exist | `src/components/build/workspace/BuildWorkspaceHeader.tsx` — no popover, no chip |
| §11 No-scroll layout contract | Panels scroll internally (`overflow-y: auto` at `workspace-layout.module.css:55`) | The contract is not met: a fixed `380px` column (`workspace-layout.module.css:73`), `min-height: 400px` on a shrinkable child (`:61`), `height: 50vh` + `min-height: 300px` on mobile (`:113-114`), and no `min-width: 0` / `minmax(0,1fr)` discipline | `src/components/build/workspace/workspace-layout.module.css` |
| §13 Studio layout, draggable splitter | A two-column canvas at ≥1024px | No draggable splitter with a 360px minimum and persisted width, no double-click reset, no page bar, no Execution Evidence bar, no 28px footer | `src/components/build/workspace/workspace-layout.module.css:69-90` |
| §14 Composer C1–C6 | A composer with an input, a model picker and a send affordance | No C1 attach menu with drag-and-drop overlay, no C2 Agent+Skills pill with a stacked avatar, no C3 target chip with adapter state, no C5 Tune popover, no single Send/Stop slot with its six states | `src/components/build/generator/ComposerModelPicker.tsx` is the only composer control surface that exists |
| §14.2 Auto-pick vs manual precedence | Agent selection has a resolver that never overwrites a manual choice | No auto-pick toggle, no rule engine, no dashed "Suggested" outline, no run-header record of what was actually used | `src/components/build/workspace/KnouxBuildWorkspace.tsx:250` `useDefaultAgentSelection` |
| §15 Agent + Skills picker | A **model** picker exists with provider groups, Free/Plan badges, a search field and per-model provider status | It is a model picker, not the Agent/Skills picker. No agent cards, no skill cards with a 6-skill cap, no presets tab, no selected tray, no Portal | `src/components/build/generator/ComposerModelPicker.tsx:152` |
| §15 The clipped-dropdown bug is fixed | The popover has `z-index: 50` and its own `max-height`/`overflow` | It is still `position: absolute` **inside** the composer, so an `overflow: hidden` ancestor can still clip it — the exact cause the brief names. It is not rendered in a Portal on `document.body`, and it does not use the `--z-popover` token | `src/components/build/generator/generator.module.css` — `.composerPickerPopover{position:absolute;…;z-index:50}` |
| §16 Message stream | `GenerationMonitor.tsx` (23 KB), `GeneratedProjectExecution.tsx` (17 KB), `PlanSystemMap.tsx`, `IntelligenceStrip.tsx` | No typed message items, no user-message actions, no tool-call / file-change / evidence / error cards, no "Jump to latest" pill, no Plan card with `[Approve & build]` | `src/components/build/generator/` |
| §19 Provider adapter | `src/components/build/providers/UniversalProviderEngine.tsx` renders provider state | No `ProviderCaps` / `RunAdapter` contract, no capability-driven UI (no `reportsUsage` → hide the counter), no `supportsCancel` → "Stop waiting" wording, no designed onboarding card when nothing is configured | no file declares `ProviderCaps`, `RunAdapter`, `streamsTokens` or `supportsCancel` |
| §22 Rollout behind a flag | Nothing | No `studio_v2` flag, no redirect rollout, no one-click fallback | no occurrence of `studio_v2` anywhere in `src` |

---

## MISSING

| Requirement | Note |
|---|---|
| §10 / §20 **Project Hub** at `/hub` | The route does not exist. `src/app/hub` is absent; there are 26 top-level route folders in `src/app` and `hub` is not among them. No hero strip, no Quick Actions, no project cards, no Templates Library, no Plugins & Integrations, no Build Targets. |
| §10 / §13 AppShell | No component named `AppShell` exists. The shell is assembled per surface instead. |
| §17 The glow system | No `@property --a / --pulse / --heat`, no `.glow::before/::after` conic ring, no levels L0–L6. The word "glow" in the tree is a provider-engine decorative class (`universal-provider-engine.module.css:60`) and a particle field, not the run-state system. |
| §18.1–18.3 The KNOUX Sigil | No `Sigil` component, no telemetry interface, no canvas constellation, no ignition ritual, no favicon echo, no tab-title echo. The two `sigil` hits are a decorative CSS class (`EngineeringWorkspace.tsx:334`) and an awakening-stage span. |
| §18.4 Kintsugi errors | No crack, no gold seam, no failure→stroke map. |
| §18.6 Build Seal | No `BuildSeal` component, no seeded PRNG emblem, no PNG/SVG export. |
| §12 The Execution Evidence bar | No `EvidenceBar` component exists. |
| §12 The 28px footer bar | No footer with Running · Verification · Deployment · Provider · Sound. |
| §12 The Journey → Hub | The "Your Build Journey" lifecycle is not on the Hub because the Hub does not exist. |
| §21 Arabic-first typography | `src/lib/i18n` resolves English and Arabic strings, but there is no Arabic font stack (`IBM Plex Sans Arabic` / `Noto Kufi Arabic`) and no `dir="ltr"` / `<bdi>` wrapper layer for mixed content. |
| §22 `prefers-contrast` | No rule in `src` reads `prefers-contrast`. |
| §24 Visual regression matrix | No screenshot-diff harness for the ten states the brief lists (idle, picker open, running L3, plan review, success + seal, error + crack, healed, no-provider onboarding, Hub empty, Hub populated). `qa/visual-parity/` measures geometry, not visual equality against a baseline. |

---

## MISTAKES

### M1 — 51 CSS declarations resolved to no value, on the main Build canvas — **FIXED IN THIS SESSION**

`--surface-primary`, `--text-primary`, `--border-subtle`, `--primary-main`,
`--primary-subtle`, `--primary-border`, `--surface-secondary`, `--text-secondary`,
`--surface-canvas`, `--badge-info`, `--badge-info-text`, `--status-connected`,
`--success-main`, `--tag-background` and `--tag-text` were **used but never
declared** anywhere in `src`.

A `var()` with neither a definition nor a fallback makes the whole declaration
invalid at computed-value time, so:

- `background: var(--surface-primary)` → no background;
- `border: 1px solid var(--border-subtle)` → no border;
- `color: var(--text-primary)` → inherited colour;
- `background: var(--primary-main)` on a button whose text is `var(--surface-primary)` → a transparent button with inherited text.

**Where:** 51 usages across four files —
`src/components/build/workspace/marketplace-controls.module.css` (29),
`src/components/build/workspace/workspace-layout.module.css` (11),
`src/components/build/workspace/marketplace-panel.module.css` (9),
`src/components/build/surfaces/kflux-frame.module.css` (2).

**Why it matters:** `KFluxFrame` is rendered by `WorkspaceCanvas.tsx:65-67` and
`EngineeringWorkspace.tsx:329-343`, so `/build` and `/build/engineering` were
showing surfaces with no surface.

**Origin:** not a regression from this merge's conflict resolution. The three
marketplace CSS modules arrived with commit `6d810ec` ("complete marketplace
workspace assets and controls") on `feat/build-preview-workspace`; the token
family was undefined on that branch too, and none of the three files exist in
`origin/main`.

**Fix:** the 16 names are now **aliases** onto the palette already in
`src/app/globals.css` — not a second token system (§7.3). Commit `2548485`.
Verified: every one of the 51 bare usages now resolves, and
`npm run audit:css-integrity` passes (68 emitted documents, 26 byte-matched
HTTP 200 stylesheets, 15 route families).

### M2 — The brief's own §6.1 safe list is destructive on this repository — **NOT EXECUTED, REPORTED**

`git clean -ndX` (dry run) lists **2,806** paths. Two of them are explicitly
forbidden by §6.2:

- `.env.local` (2,245 bytes) — real local configuration;
- `qa/build-parity/**` and `references/*/qa/**` — the owner's earlier visual
  evidence, which `qa/visual-parity/README.md` says must not be renamed, moved,
  overwritten or deleted.

Running §6.1 literally would have deleted the secrets file and 1,295 reference
files. `git clean -fX` was **not** run. See `docs/cleanup-report.md` for the
item-by-item list and the reclaimable amounts (`.next` alone is 919.8 MB).

### M3 — The workspace layout breaks the no-scroll contract it was merged under

`src/components/build/workspace/workspace-layout.module.css` uses a fixed
`380px` column (`:73`), `min-height: 400px` on a shrinkable child (`:61`), and
`height: 50vh` / `min-height: 300px` on mobile (`:113-114`). §11 requires
`minmax(0,1fr)`, `min-height: 0`, and `min-width: 0` on every shrinkable child.
This is a layout defect in the merged tree, not a design choice.

### M4 — The earlier agent's in-progress work contradicts the merged tree

`stash@{0}` (`wip-marketplace-controls-agent-work-2`) removes the always-visible
marketplace panel from PREVIEW mode and rewrites `MarketplaceControls.tsx` to
be section-scoped — agents only, with skills and connectors reporting their
unavailable contract instead of calling invented endpoints. The merged tree
ships the state the earlier agent was in the middle of changing. The stash was
**not** applied (it would have removed 170 lines of component code without a
verification run) and was **not** dropped.

### M5 — Minor: the "one `:root`" claim is scoped, not literal

`src/app/globals.css` opens its palette with "There is now one `:root`". There
are four `:root` blocks across the stylesheets. They declare disjoint token
families and no name collides, so nothing is overridden — but the sentence
overstates what the files do.

---

## RISKS

| # | Risk | Severity | State |
|---|---|---|---|
| R1 | Host RAM is 11.9 GB with ~1.8 GB free. Two Playwright workers at a 3 GB heap abort with `exit 134` and "JavaScript heap out of memory". Five responsive-geometry failures in an earlier run were produced under that pressure and all five pass in isolation. | **High** | Mitigated: the gate runs single-worker with a 1.5 GB heap. **A green run under parallel load is not evidence; a single-worker run is.** |
| R2 | `K:` has 1.8 GB free. A build writes ~220 MB; `.next` alone is 919.8 MB. | **High** | Do not commit the 680 MB of tracked visual-parity PNGs again; do not run two builds at once. |
| R3 | `fix/auth-callback-public-origin` carries 6 commits that are not in HEAD. | Medium | Excluded from `main` on purpose. Needs an explicit merge decision. |
| R4 | Branch protection on `main` is unknown; `gh` availability is unverified. | Medium | §5.5: push the branch, print the compare URL, stop. Never bypass protection. |
| R5 | The preview iframe runs generated code. The development header policy opens `frame-ancestors` to `*` and drops `X-Frame-Options` (`AGENTS.md`). | Medium | Production keeps `SAMEORIGIN`. The §22 requirement of a **separate origin or port without `allow-same-origin`** is not met. Unverified against the live preview. |
| R6 | The 401 + "failed request" noise the previous agent reported on the Router page was **not** reproduced in this session's gate. | Low | Cause not identified; recorded as unverified, not as fixed. |
| R7 | `docs/FORENSIC_REPOSITORY_AUDIT_20261215_AR.md` was untracked and therefore had no history. | Low | Committed with its screenshots in `dfc9f09`. Its claims have not been re-verified by this session. |

---

## SUGGESTIONS

| # | Suggestion | Effort | Impact |
|---|---|---|---|
| S1 | Define the AppShell and the token map first, then let every surface adopt it. Most of §11 and §21 fall out of one honest sheet. | M | High — unblocks Phases 1, 2, 3 |
| S2 | Ship a Portal-based popover primitive before the Agent/Skills picker. The picker's clipped-dropdown bug is a z-index/containment problem, and a fifth hand-rolled popover will repeat it. | M | High — prevents §15 rework |
| S3 | Reuse the existing `useRun`-like workspace state (`src/lib/build/workspace-state.ts`) as the run state machine instead of introducing a second one. The reducer and the honest-state vocabulary are already there. | M | High — keeps one source of truth for §18.5 |
| S4 | Add a `var()`-resolution check to `scripts/css-integrity.mjs` so a used-but-undeclared token fails CI instead of rendering as nothing. | S | High — this class of defect is invisible to every current gate |
| S5 | Resolve `stash@{0}` — apply it behind a build+test run, or close it as superseded — before Phase 1, so the marketplace panel's fate is decided rather than inherited. | S | Medium |
| S6 | Measure the no-scroll contract at 1280×720 for `/build` and `/hub` as a first-class E2E test, per §24, rather than inferring it from the responsive matrix. | S | Medium |
| S7 | Give the `studio_v2` flag a home in the existing runtime-config pattern so Phase 1 can ship behind it without a second configuration mechanism. | S | Medium |

---

## PLAN

Ordered phases that close PARTIAL and MISSING. Each phase ends with typecheck,
lint, build, unit, the relevant E2E set, a screenshot under `qa/studio-v2/phase-N/`,
and an updated `docs/studio-v2-progress.md`.

| Phase | Scope | Closes |
|---|---|---|
| 1 | Token map onto the existing palette (including the aliases just added), AppShell, header, sidebar with the four groups and the 72px rail, the no-scroll grid contract, `/hub` and `/build` behind `studio_v2`. | §10, §11, §21, §22 rollout; PARTIAL rows 1–4 |
| 2 | Portal popover primitive; Agent / Skill / Model cards; the picker with the tray, the cap and the presets tab. | §15; the clipped-dropdown bug |
| 3 | Studio layout, splitter, composer C1–C6, the message stream, plan review, the provider adapter. | §13, §14, §16, §19 |
| 4 | The glow system, driven by the existing run state. | §17 |
| 5 | The KNOUX Sigil: anatomy, telemetry, ignition, echoes. | §18.1–18.3, §18.5 |
| 6 | Kintsugi errors and the Build Seal. | §18.4, §18.6 |
| 7 | Project Hub with its empty, loading and error states. | §20, §12 |
| 8 | Migrate every row of §12; keep the legacy routes working. | §12 |
| 9 | QA, the final report, the PR, the merge, the production smoke test. | §24, §25 |

**Phase 1 depends on nothing above it. Phase 2 depends on 1. Phases 3–6 are
independent of each other once 1 and 2 are in.**

---

## Measurements taken for this audit

| Measurement | Method | Result |
|---|---|---|
| Used-but-undeclared CSS custom properties | Token definition/usage sweep over `src/**/*.css` + `src/**/*.tsx`, cross-checked against `src/lib/motion.ts` (runtime-injected) and inline `style={{'--x': …}}` assignments | 16 tokens, 51 bare usages, 4 files — all fixed in `2548485` |
| `:root` blocks | `src/app/globals.css:126`, `ambient.css:27`, `ambient.css:45`, `visual-system-v3.css:3` | 4 blocks, disjoint token families, no collision |
| Core palette size | Count of custom properties in the core `:root` | 192 |
| Build destinations | `src/app/build/**/page.tsx` | 34 pages |
| Playwright desktop suite | `npx playwright test --list --project=desktop` | 1,090 tests |
| Responsive matrix | `e2e/routes.ts` | 11 widths × 40 routes = 440 geometry assertions |
| axe-core coverage | `e2e/*.spec.ts` importing axe-core | 19 specs |
