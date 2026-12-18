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
