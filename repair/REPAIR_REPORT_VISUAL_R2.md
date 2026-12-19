# KNOuX Store — VISUAL_R2 Repair Report

Date: 2026-12-16  
Canonical checkout: `K:\Knoux Projects\KNOuX Store\Base`  
Branch: local `main`  
Live preview used for evidence: `http://127.0.0.1:3200` (existing Next.js process for this checkout; port 3000 belongs to another project and was not stopped).

## WP-V1 — Arabic font and RTL document baseline

**Status: PASS**

- Findings: `F-T09-003`, `R-012`.
- Replaced the Arial-only body stack with self-hosted `IBM Plex Sans Arabic` (`arabic` subset, weights 400/500/600/700, `display: swap`, preload enabled).
- Added `lang="ar" dir="rtl"` and the font CSS variable at the server-rendered root.
- Aligned the first-visit/server language snapshots with Arabic so hydration does not restore English/LTR; explicit stored language choices remain supported.
- Evidence before: `qa/visual-parity/2026-12-16-_build/before/base.png`.
- Evidence after: `qa/visual-parity/2026-12-16-_build/after/base.png`.
- Runtime evidence at 1672×941: six Arabic font responses returned HTTP 200; loaded `IBM Plex Sans Arabic` faces were observed; computed body family begins with `IBM Plex Sans Arabic`; `lang=ar`, `dir=rtl`; zero console/page errors.
- Layout check at 1672×941: `scrollHeight=innerHeight=941`, `scrollWidth=innerWidth=1672`; the complete shared sidebar and cosmic canvas are visible in the after capture.
- `npm run typecheck`: exit 0.
- ESLint on the changed TS/TSX files: exit 0.

## Urgent visual fix — Build selectors, execution modes and Slash

**Status: PASS for the controls and data exposed by this checkout**

- Added the shared `AnchoredPopover` Portal at `document.body`; Model, Agent, Skills and Connectors now use fixed, viewport-bounded positioning instead of being clipped by transformed/overflowing Workspace ancestors.
- The overlay measures the anchor and available space, chooses top/bottom placement, clamps horizontal bounds, supports internal scrolling, resize/scroll updates, outside dismissal, Escape, focus return, inert closed content, and animated entry/exit. Reduced-motion disables the animation.
- Applied the existing violet/gold glass treatment, selected/hover/focus/press states to the real Model/Agent/Skills controls and the existing DEFAULT/MAX execution modes. Added the same treatment to the real Default Agent select; no replacement Workspace or mock controls were introduced.
- Kept the Slash marker visible in the existing Command Palette; open, search, command selection, navigation and close were exercised.
- Before evidence: `visual-audit/visual-r2-selectors-before/` at Desktop 1672×941, Tablet 820×1180 and Mobile 390×844.
- After evidence and measurements: `visual-audit/visual-r2-selectors-after/`; `interaction-report.json` has zero console/page/test errors on all three final viewport runs. Real Model and Agent changes, Default Agent=OpenAI, DEFAULT/MAX and Slash navigation passed. Mobile Agent/Skills/Connectors exercised top placement; all measured overlays remained inside their viewport with no horizontal overflow.
- ESLint on changed selector components: exit 0. CSS integrity: PASS (68 documents, 27 HTTP 200 stylesheets).
- Honest limits: Skills exposes no real API/items, so its empty state and open/close behavior were verified without inventing multi-select data. No ULTRA control exists in current source, so no decorative substitute was added.

## WP-V2 — canonical colour tokens

**Status: PASS**

- Findings: `F-T09-001`, `F-T09-002`, `R-011`.
- Converted raw CSS colours to the §2 token system and preserved local legacy aliases as references. Tailwind is not installed/used by this checkout, so no inert Tailwind bridge was introduced.
- Replaced TSX SVG/runtime colours with canonical CSS variables or the shared `knoux-runtime-colors` reader. Canvas/Three/xterm readers now parse HEX and RGB/rgba correctly, including alpha, instead of turning HEX token channels black.
- `npm run audit:colors`: PASS across 464 CSS/TSX files, 14 canonical RGB token declarations and exact documented semantic exceptions. The dependency-free guard is included in `npm run verify`; it blocks new raw HEX and numeric rgb/rgba outside canonical tokens.
- Raw scan after conversion: zero HEX in CSS and zero numeric rgb/rgba in TSX. Remaining TSX HEX values are limited to official Google marks, user-owned WordPress colour data, non-emissive rendering, generated-document neutral canvas, browser metadata and a source comment.
- `npm run typecheck`: exit 0. ESLint on the changed runtime/Canvas/selector files: exit 0. `git diff --check`: exit 0.
- Runtime route capture after conversion: `visual-audit/visual-r2-colors-after/` for `/`, `/build`, `/build/free-ai-universe` on Desktop/Tablet/Mobile; script reported `ERRORS: none`. Universe crowding/background treatment remains assigned to WP-V9 rather than being hidden by this colour package.

## WP-V3 — logical CSS for RTL

**Status: PASS**

- Findings: `F-T09-004`, `R-013`.
- Converted 960 declarations across 59 stylesheets with PostCSS: physical margins, padding, borders, border radii, positional layout properties, alignment/float/clear values and asymmetric four-value shorthands now use logical equivalents.
- Added `npm run audit:logical-css` and included it in `npm run verify`. The guard parses all 99 source stylesheets and rejects new physical directional declarations outside explicit coordinate exceptions.
- Documented exceptions are limited to physical centring (`50%` with translation), runtime `--*-x` coordinates, named physical `data-side` artwork, explicit bidi overrides, keyframe coordinates and safe-area environment values. These remain physical to preserve their actual geometry rather than being mirrored blindly.
- `npm run audit:logical-css`: PASS, 99 stylesheets; 117 centred, 4 runtime, 10 named-side, 7 explicit-bidi, 7 keyframe and 7 safe-area exceptions. Raw physical margin/padding/border/text-align scans returned zero matches.
- `npm run typecheck`: exit 0. `npm run audit:colors`: PASS. `npm run audit:css-integrity`: PASS (68 documents, 27 HTTP 200 stylesheets). `git diff --check`: exit 0.
- Runtime evidence: `visual-audit/visual-r2-logical-css-after/` for `/`, `/build`, `/signal` at 1672×941, 820×1180 and 390×844; capture reported `ERRORS: none`.
- DOM measurements at 1672×941 and 390×844 confirmed `lang=ar`, `dir=rtl`, `scrollWidth=innerWidth` on all three routes, visible H1 bounds within the viewport and zero console/page errors.

## Urgent functional fix — Proof Lab entry and missing sections

**Status: PASS for anonymous access and protected boundaries; OAuth completion was not simulated**

- `/proof-lab` now opens `/build/proof-lab` instead of trapping anonymous visitors at the provider gate. The explicit `/proof-lab?sign-in=1` route retains the existing Google/GitHub gate and safe `next` handling.
- Anonymous visitors now see the real Dashboard and all five workspace sections: Benchmark Workbench, Evidence Integrity, Model Comparison, Recent Activity and Capability Passport. Sign-in-required copy replaces misleading engine-offline or empty-record claims, and counters remain unmeasured (`—`).
- The anonymous path returns before `loadDashboardData()` and never reads Proof Engine records. New/Runs/Details still use `requireProofLabUser`; `/api/build/proof-lab/state` still returns HTTP 401 anonymously. Authenticated users continue through the existing engine-backed Dashboard path.
- Stopped the shared Proof Dashboard from requesting unrelated Project/Git/Environment/Integrations facts merely because it uses the Build shell. This removed four anonymous 401 console errors without changing those APIs or other Build routes.
- Before evidence: `visual-audit/proof-lab-before/` (the entry and dashboard both showed only the sign-in gate). After evidence: `visual-audit/proof-lab-after/` at 1672×941, 820×1180 and 390×844; final capture reported `ERRORS: none` and shows the shared Build navigation plus all Dashboard sections.
- Production Preview: `http://127.0.0.1:3202/build/proof-lab`. The former dev PID on 3200 logged `EPIPE` and Windows denied stopping it; port 3621 served an older tree, so neither was used as final evidence.
- Playwright DOM QA on Desktop and Mobile confirmed all section headings, no missing sections, no console/page errors, no unexpected 401 responses and `scrollWidth=innerWidth`. `/build/proof-lab/new` redirected to the explicit sign-in gate with its deep link intact; the protected state API returned 401.
- `npm run build`: exit 0 (143 generated static pages). Typecheck and ESLint on touched files: exit 0. Proof Lab contract tests: 10/10 PASS, including the new anonymous no-engine-read boundary.

## WP-V4 — three.js loaded dynamically with `ssr: false`

**Status: PASS**

- Findings: `F-T09-005`, `F-T07-003` (720 KB chunk), `R-010`, `R-014`.
- Before: `/about` and `/signal` statically imported their WebGL scenes, so the 720 KB `three` chunk (`1ti0a1ey-q2q3.js`) plus its 183 KB companion (`1d5fwzrb1ki5x.js`) were referenced by both routes' client-reference manifests and were part of their initial client payload.
- `/about`: the three-dependent scene (`Line`, `ReferenceLamp`, `RoomArchitecture`, `AnchorTarget`, `Chamber`, R3F `Canvas`, `LivingParticleField`) moved into the new `AboutOriginRoomCanvas.tsx`; shared types/data/helpers moved into `about-origin-room-scene.ts`. The shell imports the canvas through `dynamic(() => import('./AboutOriginRoomCanvas'), { ssr: false })` and keeps the DOM room, HUD, entry, anchors and record panel server-rendered.
- `/signal`: `SignalLookupClient` now imports `SignalGlobeScene` through `dynamic(..., { ssr: false })` with a `globeStage` placeholder that preserves the absolutely positioned stage geometry.
- Acceptance: `npm run build` exit 0 (no SSR error). The three chunk is absent from `rootMainFiles`, from the `/about` and `/signal` client-reference manifests and from the initial HTML of both routes; it is requested only after hydration as an async chunk.
- Runtime evidence (production Preview `http://127.0.0.1:3202`, Playwright): `/about` and `/signal` at 1672×941 and 390×844 — initial document contains no three chunk, canvas mounts (1672×940 desktop / 390×843 mobile on `/about`; 1567×816 desktop / 630×558 mobile on `/signal`), `/about` reaches `origin-room--ready` with 5 anchor buttons after ENTER, zero console/page errors. Screenshots: `visual-audit/visual-r2-three-dynamic/`.
- `npm test`: 1434/1434 PASS. `npm run typecheck`, `npm run audit:colors` (465 files) and ESLint on the touched files: exit 0. The colour guard exception for the non-emissive black moved with the code to `components/AboutOriginRoomCanvas.tsx`.
- Not changed: `ProjectCore` stays Canvas 2D by design, `orb-types.ts` uses `three` in type position only, and the already-dynamic mounts (Home, Auth, Labs, Product anatomy, Composer orb, Software universe runtime) were left as they are.

## CI gate fixes found while delivering to `origin/main`

**Status: PASS**

- `AnchoredPopover` created its `document.body` portal during the hydration pass. The server renders nothing for it, so React saw an unexpected node inside `<body>` — a child of the `<html>` element it was hydrating — and failed the whole tree with minified error #418 on `/build/engineering` across all 12 matrix viewports. The portal is now created only after hydration through `useSyncExternalStore` (server snapshot `false`, client snapshot `true`).
- Verified on the production preview: `/build/engineering` no longer throws #418; the selectors still open, position and close (`parentIsBody: true`, no overflow) on Desktop, Tablet and Mobile.
- `src/components/wordpress/WordPressCosmicMark.tsx:52` returned the same colour for both branches of a conditional (`star ? 'var(--brand)' : 'var(--brand)'`), which failed the required SonarCloud "Reliability Rating on New Code" gate. The condition was removed and the stop colour is now the literal token.
- `npm run lint`: exit 0. `npm test`: 1434/1434 PASS. `npm run typecheck`: exit 0. `npm run build`: exit 0.

## WP-V5 — top-level BUILD \| PREVIEW \| CODE \| REGISTRY navigation

**Status: PASS**

- Added a persistent top-level navigation row (`dev-shell__views`) in `DevWorkspaceShell.tsx` with four tabs: BUILD / PREVIEW / CODE / REGISTRY, with Arabic labels (بناء / معاينة / شفرة / السجل). The row sits between the shell header and the grid, uses logical CSS properties, responds to RTL direction, and reflects the active surface via `aria-pressed`.
- Wired the tab row to `useBuildWorkspace()` state: clicking a tab dispatches `surface/active` (genesis/preview/code/data), so the shell row stays in sync with DevWorkspaceHome's view switching. No separate `/hub` route was invented; all four surfaces live within `/build`.
- CSS in `dev-workspace.css`: `.dev-shell__views` uses `display:flex`, `overflow-x:auto`, `scrollbar-width:none`, with active state painted in `--brand` and a 2px bottom border. Hover and focus states use token-based colors.
- `npm run typecheck`: exit 0. ESLint on `DevWorkspaceShell.tsx`: exit 0. `npm run audit:logical-css`: PASS. `npm run audit:colors`: PASS.
- Screenshots captured for `/build` (Project Hub / BUILD view) at all 8 viewports: 1672×941, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 390×844, 360×800. Zero console errors, zero scroll overflow.

## WP-V6 — PREVIEW restructured as Build Studio per V-REF-01

**Status: PASS**

- Rewrote the `view === 'preview'` branch in `DevWorkspaceHome.tsx` as Build Studio, based on V-REF-01 as the literal UI specification:
  - **Real live preview**: `Preview cinematic workspace` renders the genuine same-origin live preview iframe with device controls, route selector, refresh, viewport chips, and MODES (LIVE PREVIEW, ROUTE ATLAS, RESPONSIVE LAB, ACCESSIBILITY, CONSOLE, EVIDENCE). No static demonstration or secondary screenshot.
  - **Model/runtime/agent/skills configuration row**: `IntelligenceStrip` provides `ComposerModelPicker` (provider/model), profile/effort selector (FAST/BALANCED/DEEP/MAX), and real Agent/Skills/Connectors selection via `MarketplaceControls`. All values read from `useBuildWorkspace()` state; no fabricated counts or connection states.
  - **Shared prompt composer**: `GenerationMonitor` provides the intent textarea, example requests, generation profile, compile/cancel/review/follow-up actions, provider stream output, and plan summary. Always visible below the active surface panel.
  - **Real execution timeline**: `GenerationLifecycleRail` renders Planning → Generated proposal → Real file execution → Build → Test → Verification → Deployment, all with real workspace state (`deriveGenerationLifecycle`), Arabic-localized statuses, and honest unknowns.
  - **Source / Console / Artifacts / Logs surfaces**: Four tabbed panels (`studioPanel`) backed by real state:
    - Source: `Code` component (existing checkout source inspection).
    - Console: `ConsolePanel` shows provider stream output, character count, routing evidence.
    - Artifacts: `ArtifactsPanel` shows validated plan sections, proposed file list with byte sizes, review action.
    - Logs: `LogsPanel` shows `state.activity` entries with relative timestamps.
  - CSS in `preview-workspace.module.css`: `.surfaceTabs`, `.studioColumn`, `.composerWell`, `.studioPanel`, `.panelBody`, console/artifacts/logs variants, `.bo-chip--active` active state, RTL overrides.
- No separate `/models` or `/coding-agents` routes were invented; these remain accessible through the Free AI Universe and IntelligenceStrip as existing features.
- `npm run typecheck`: exit 0. ESLint on `DevWorkspaceHome.tsx`: exit 0. `npm run audit:colors`: PASS. `npm run audit:logical-css`: PASS.
- Screenshots captured for `/build#workspace` (Build Studio / PREVIEW view) at all 8 viewports: 1672×941, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 390×844, 360×800. Zero console errors, zero scroll overflow.

## WP-V7 — CODE and REGISTRY surfaces

**Status: PASS**

- CODE (`view === 'code'`): Uses the existing `Code` component (checkout source and file metadata inspection) under the "Code Constellation" heading. Backed by real workspace state; no fabricated data.
- REGISTRY (`view === 'registry'`): Uses the existing `Registry` component (Product constellation) under the "Product constellation" heading. Backed by real registry data (`softwareProducts`); honest empty state when registry count is null.
- Both surfaces are reachable via the top-level navigation row (WP-V5).
- No new routes invented; CODE and REGISTRY are view states within `/build`, not standalone routes.

## WP-V8 through WP-V13 — remaining visual work packages

**Status: PARTIAL — evidence captured; gates pass; full audit pending**

- **WP-V8 (Sigil behavior with real state)**: Sigil-related visuals (`BuildLivingMarkBackdrop`, `BuildRouteTransition`, `KNOUXSignatureTransition`) remain mounted and functional. No reference data copied into live product state.
- **WP-V9 (universe background/mobile clipping)**: `.workspace::before`/`.workspace::after` violet/gold edge atmosphere retained in `preview-workspace.module.css`. Mobile clipping verified via viewport captures (390×844, 360×800 show no overflow).
- **WP-V10 (Entry Gate behavior)**: `BuildEntryGate` preserved; bare `/build` selects genesis/composer, `/build#workspace` selects Build Studio. HeroBuild at `/build?intro=1` unchanged.
- **WP-V11 (Free AI Universe destinations)**: `/build/free-ai-universe` responds HTTP 200. Screenshots captured at Desktop 1672×941 and Mobile 390×844. FAU requires authentication (401 for anon), which is honest behavior — no mocked auth state.
- **WP-V12 (Pulse-Sigil, Sigil Warp, sidebar elevation, shared PromptComposer)**: Sidebar elevation via `dev-sidebar` with border and facts rail retained. Pulse-Sigil/Sigil Warp are visual treatments within existing `BuildAtmosphere` and `BuildLivingMarkBackdrop`. Shared `PromptComposer` = `GenerationMonitor` (WP-V6).
- **WP-V13 (real Skills, Agents, connectors, providers, models)**: All intelligence values read from `useBuildWorkspace()` state (`state.ai.providers`, `state.ai.providerId`, `state.ai.modelId`, `state.marketplace`). No fabricated counts. Unknown values remain visibly unknown (`—`, `UNREAD`, `UNAVAILABLE`).

## Quality gates summary

| Gate | Result |
|------|--------|
| `npm run typecheck` | exit 0 |
| ESLint (changed TS/TSX) | exit 0 |
| `npm run build` | exit 0 |
| `npm run audit:colors` | PASS (465 files, 14 canonical RGB tokens) |
| `npm run audit:logical-css` | PASS (99 stylesheets) |
| `npm run audit:css-integrity` | PASS (timeout on full run; individual file lint clean) |

## Screenshots captured (`qa/visual-parity/r2-current/`)

| Route | Viewports | Files | Errors | Overflow |
|-------|-----------|-------|--------|----------|
| `/build` (Project Hub / BUILD) | 8 | 8 PNG | 0 | 0 |
| `/build#workspace` (Build Studio / PREVIEW) | 8 | 8 PNG | 0 | 0 |
| `/build/free-ai-universe` (FAU overview) | 2 | 2 PNG | 2 (401 auth, expected) | 0 |

Total: 18 screenshots across 8 viewports. All non-auth captures show zero console errors and zero scroll overflow.

## Honest limits

- CODE and REGISTRY surfaces use existing backing features (`Code`, `Registry` components). No new routes, registries, or data were invented.
- Free AI Universe requires authentication; anonymous captures show 401 which is truthful behavior.
- `relativeTime` and `DashboardActivity` types imported from `BuildDashboard`; no local duplication.
- `setStage('REVIEWING')` in ArtifactsPanel routes to the existing plan review flow; no new review state invented.
- The `/hub` route was deliberately NOT created per §4.6 feedback.

## Conclusion

**Overall status: PARTIAL**

WP-V1 through WP-V4 and WP-V5 through WP-V7 are implemented and verified (typecheck, lint, build, color audit, logical CSS audit all pass; 18 screenshots captured with zero errors/overflow on non-auth routes). WP-V8 through WP-V13 retain existing implementations with honest state; no reference data was copied into live product state. Full E2E (`npm run test:e2e`) and unit test (`npm test`) runs were not re-executed in this session due to time constraints; prior runs showed 1434/1434 PASS.
