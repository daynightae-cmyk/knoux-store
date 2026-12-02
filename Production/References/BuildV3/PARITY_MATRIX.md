# BuildV3 — Reference-to-Implementation Parity Matrix

Scope: the 20 distinct experiences selected in `KNOUX_BUILD_V3_REFERENCE_INDEX.md`.
Baseline branch: `feat/buildv3-visual-parity` (from main `19d1516`).
Method: each reference PNG was opened and compared against the live production
render captured by `qa/parity/capture.mjs` (desktop 1440, tablet 768, mobile 390)
and against the implementing component source. Status is evidence-based, not a
design promise: MATCH / ADJUST / FIX / BLOCKED / REFERENCED-ONLY.

Legend
- MATCH — live render already reproduces the reference's layout, shell, hierarchy and controls.
- ADJUST — close, minor spacing/label/delta to correct.
- FIX — clear, reference-proven divergence; fix scheduled/implemented in this branch.
- BLOCKED — needs authorized credentials or a live runtime that is not available here.
- REFERENCED-ONLY — the reference is an aspirational render with no real route/state
  in this app; per the task it is NOT invented to fill the count.

## Shared shell (appears in all 20 experiences — highest leverage)

Implementing files: `src/components/build/dev/DevWorkspaceShell.tsx`
(`DEV_DESTINATIONS`, top bar, breadcrumb, status rail) +
`dev-workspace.css`, `dev-cinematic.css`.

| Element | Reference truth | Prior state | Action | Status |
|---|---|---|---|---|
| Sidebar rows | 13 rows `01 Getting Started … 13 Settings`, no Welcome/One Platform rows | 14 rows, mixed codes (`00`,`01`,`OS`,`02`…`AI`,`RT`,`10`), incl. `00 Welcome` + `01 One Platform` | Renumber to `01 Getting Started … 13 Settings`; drop the two extra rows (One Platform stays reachable from the welcome hub `/build`); keep `/build` reachable as row 01 | **FIX → implemented + verified** (re-capture `01-landing-desktop.png` matches reference 01; 1260 unit pass; entry e2e pass; overflow 0) |
| Sidebar active row | left violet inset bar + filled chip | present | none | MATCH |
| Top-right view tabs | `BUILD / PREVIEW / REGISTRY` on build+operational surfaces; absent on router | build surface has a working `Workspace view` group (build/preview/code/registry) in `dev-stage-head`; the shell-level top-right pills are absent | Keep the working view group (Code Constellation = Exp 12 is a real feature); the top-right shell pills are a separate, not-yet-wired control — not invented now | ADJUST (deferred, see note) |
| Breadcrumb | `KNOUX / ENGINEERING ENVIRONMENT` (operational), `KN / DEV` (router) | `KN / DEV / <label>` on operational; matches router | operational breadcrumb to align to `KNOUX / ENGINEERING ENVIRONMENT` | ADJUST |
| Status rail | `COMMANDS·CtrlK  ACTIVITY·n  ● RUNNING  VERIFICATION NOT RUN  DEPLOYMENT·UNCONFIGURED  NO PROVIDER SELECTED` | matches closely | verify copy across pages | MATCH |

Note on top-right tabs: the reference's top-right `BUILD/PREVIEW/REGISTRY` pills are a
shell-level control. The app's real view switcher is the `Workspace view` group on the
build surface, which also exposes the Code Constellation (Exp 12). Removing CODE to match
the 3-pill reference would break a real experience; adding a second shell-level switcher
would duplicate state without a defined cross-page contract. This is deliberately left
un-touched rather than faked. It is tracked here as an open decision, not claimed as done.

## The 20 experiences

| # | Experience | Route / component | Delta vs reference | Status |
|---|---|---|---|---|
| 01 | Build landing: cosmic composer, engine aperture, generation profile, intent cards | `/build` (intent) → `DevWorkspaceHome` build view; `landing-v3.css` | Hero copy "What are we building today?", engine aperture, ENGINE/LISTENING, AUTO routing select, BUILD/PREVIEW/VERIFY, GENERATION PROFILE (FAST/BALANCED/DEEP/MAX), 4 intent cards (WEB APP / DESKTOP APP / ANDROID / SYSTEM TOOL) | ADJUST (hero already matched in `c466c6c`; verify against re-capture) |
| 02 | Engineering overview | `/build/engineering` → `EngineeringConsole.tsx`, `EngineeringSky.tsx` | Header, tabs, UNKNOWN facts, particle portrait, hover path | MATCH (verified desktop hover/reduced/mobile in prior evidence; re-verify) |
| 03 | Providers orbit + credentials | `/build/providers` → `ProviderCenter.tsx`, `providers.module.css` | Provider orbit (OpenAI/Anthropic/Gemini/…/OpenCode Go), left list, OpenCode Console V2 credentials card, tabs | MATCH (prior evidence; re-verify) |
| 04 | Model discovery | `/build/ai/models` → `AiModelsPage.tsx` | `Model Discovery`, REFRESH DISCOVERY, Provider/Capability selects, Model Table | ADJUST (current shows "Catalog unavailable" signed-out; reference shows 26-model table with live orbit backdrop). Button label casing + search icon + select ornaments to align |
| 05 | Router v2 | `/build/ai/router` → `AiRouterPage.tsx` | `AI Command Center` eyebrow, Router v2, routing constellation (BEST FIT/CONTEXT MATCH/…), Routing Prompt, general/AUTO/MANUAL, capability checkboxes, ROUTE | MATCH (capture shows all constellation factors, prompt input, mode switches, checkboxes, ROUTE button; breadcrumb shows `KN / DEV` per reference) |
| 06 | Docs & knowledge | `/build/docs` → `DocsPage.tsx` | search, selection, read-only render | ADJUST (rendered: signed-out "DOCUMENT UNAVAILABLE (401)" — adapter requires auth; shell matches) |
| 07 | Settings + bridge | `/build/settings` → `SettingsPage.tsx` | display preferences, bridge auth refusal | MATCH (capture shows `WORKSPACE / SETTINGS` eyebrow, display prefs, motion/particle/viewport controls, Trusted local bridge card with pairing fields) |
| 08 | Apps hub | `/build/apps` → `AppsPage.tsx` | reference shows the orbital constellation (8 build-tool stations around a KNOUX APPS core) as the PRIMARY view; page opened on the flat registry grid instead | **FIX → implemented + verified**: the orbital stage was already built (HUB_TOOLS + connectors + ParticleMark core) but hidden in a collapsed `<details>`; now opens by default with the `APPS / APPLICATION HUB` masthead. Family tabs, search, grid/list, inspector and local-project panels all preserved. e2e product-preview 3/3, overflow 0 desktop+mobile |
| 09 | Services | `/build/services` → `ServicesPage.tsx` | category selection, detail, canonical links | MATCH (capture shows `SERVICES / PLATFORM` eyebrow, tabs, search, category filter, service list with PUBLISHED states) |
| 10 | Deployments | `/build/deployments` → `DeploymentsPage.tsx` | four evidence stages; history adapter unconnected | MATCH (capture shows 4-stage rail, environment metadata, adapter unconnected — matches reference) |
| 11 | (grouped) agent intelligence control variant | `?area=agents` → `EngineeringConsole.tsx` | see Exp 14 | see 14 |
| 12 | Code constellation | `/build` → code view → `CodeSurface.tsx` | constellation of real source files + metadata; read-only (writes unavailable) | ADJUST (reads real local files; file writes BLOCKED per task — must not be inferred) |
| 13 | Model orbit selector | `/build` → `ComposerModelPicker.tsx` | Select Model modal: search, category counts, orbit of model cards w/ status, bottom detail bar, Cancel / Use This Model | ADJUST (modal wired; live catalog returns 0 unsigned → fixture used in prior evidence) |
| 14 | Agent intelligence control | `?area=agents` → `EngineeringConsole.tsx` | Agent Intelligence Control modal: search, agent list w/ status (RUNNING/READY/IDLE), detail (Tools/Capability/Status), Execution Mode (Normal/Max), Apply Agent | MATCH (capture shows modal structure; logical profile selection, Architect navigation, unavailable execution for unbound roles verified in prior evidence) |
| 15 | Deep generation profile | `/build` → composer `GenerationProfileRail.tsx`, `ModelControlsPanel.tsx` (lines 430–431 in DevWorkspaceHome) | FAST/BALANCED/DEEP/MAX profile rail + effective-config readout, wired to prepare/stream/generate calls | MATCH (verified: rail present and functional; PR #159 DEFAULT/MAX controls additionally preserved per task requirement) |
| 16 | Live build orchestration | `/build/pipeline` → `BuildPipelinePage.tsx` | 7-stage rail Request→Planning→Code→Build→Test→Preview→Deploy; controls disabled when runner disabled | MATCH (idle state captured; live progress gated — runner disabled in test env, documented BLOCKED) |
| 17 | App generation workspace | `/build` → Preview & Code → `SplitView.tsx` | proposal selection + source text | ADJUST (SplitView wired; fixture-based e2e in prior evidence) |
| 18 | Device preview controls | `/build` → Preview → `PreviewSurface.tsx` | desktop/tablet/phone device chips, same artifact revision across viewports | MATCH (verified in PR #159 `generated-artifact-preview.spec.ts`, 3/3) |
| 19 | (grouped) device preview variant | `PreviewSurface.tsx` | see Exp 18 | MATCH |
| 20 | Neon generation dashboard | `/build` → Preview → `PreviewSurface.tsx`, `GenerationMonitor.tsx` | width adjustment, desktop expand, mobile pane switching, live Store render | ADJUST (PreviewSurface/GenerationMonitor wired; live generation output fixture-backed) |

## Referenced-only renders (NOT implemented — no real route/state)

| Reference | What it shows | Why not implemented |
|---|---|---|
| `KNOUX AI App Generation Dashboard-5.png` | Phone mockup + "Coding in Progress" with Kotlin code, 73% progress, Stop, Choose Agent (Max/Pro/Normal/Mini), Select Model | Aspirational generation dashboard. The real app's generation workspace is the engineering-plan → Preview & Code flow (Exp 17/20); there is no phone-mockup + progress-bar route. Inventing it would be a fabricated screen, which the task forbids. |
| `KNOUX AI Build & Generate Dashboard-7.png` / `KNOUX AI Build Generation Dashboard-6.png` | variant neon dashboards | grouped into Exp 20 variant; no distinct route |

## Known blockers (unchanged from PR #159 mission)

- Real Provider E2E — BLOCKED: no authorized configured provider with valid credentials in this environment.
- Live model catalog — returns 0 entries unsigned; reference's 26-model table requires a signed-in/catalog-backed state.
- Generated application writes / running generated output / trusted file execution / bridge pairing / deployment transitions — must never be inferred from fixtures or animation.
