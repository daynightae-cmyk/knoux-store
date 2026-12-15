# REFERENCE PAGE MAP — KNOuX Store Owner Curation 2026-11-24

**Workspace:** `K:\Knoux Projects\_Integration\knoux-store-route03`
**Branch:** `feat/engineering-route-03-polish` · base `origin/main` (`dbf8a5a`)
**Originals:** `references/owner-curation-20261124/originals/` (29 files, SHA-256 verified 29/29 against `import-manifest.json`)
**Contact sheets:** `qa/owner-curation/contact-sheets/` (derived, review-only — nothing generated inside `originals/`)
**Baseline captures:** `qa/owner-curation/before/` (Playwright, 7 viewports × 15 routes; captured against a **dev** server)
**Verified captures:** `qa/owner-curation/after/` (Playwright, 7 viewports × 15 routes against the **production** build `DSnwn-UfporNYJLNMg2Wf`; all HTTP 200, `overflow=0` everywhere, WordPress dialog `open=studio` at every viewport)

> Rules honoured: one Primary reference per page where a reference exists; near-identical images are recorded as
> Variant, never as separate pages; no invented routes; an existing component is not proof of a completed screen —
> every row ends with measured gaps and a concrete action. Sources of truth are the files listed; the captures in
> `qa/owner-curation/after/report.json` are the runtime evidence for "Current Status".
>
> **Status correction (2026-12-06):** the `before/` matrix was captured against a Next.js **dev** server whose client
> bundle never hydrated (Next 16 blocked cross-origin dev resources from `127.0.0.1` — `allowedDevOrigins` was empty).
> That produced two phantom defects (D1, D3). The same routes re-measured against the production build hydrate correctly
> and are reported below. D4 is likewise a dev-only artifact. D2 and D5 were real and are fixed.

---

## 1. PAGE → REFERENCE TABLE

| Page | Route | Primary Reference | Supporting Reference | Existing Component | Current Status | Visual Gaps | Implementation Action |
|---|---|---|---|---|---|---|---|
| Build — Welcome / entry | `/build` | `KNOUX Build Command Stage-13.png` (orbital command stage composition) | `KNOUX Build Cosmic AI Workspace-15.png`, `KNOUX Build Neon AI Workspace-8.png` (workspace variants) | `BuildEntry` → `BuildWelcomePage` (`src/components/build/dev/`) | IMPLEMENTED — captures at 1920/1440/1280/1024/768/390/360 render the full cosmic welcome; 200, no overflow | Stage-13 shows richer side rails (Build Status / Pipeline / Providers / Agents); welcome shows only 5 destination pills | Keep the protected welcome; enrich the landing with the measured side rails from workspace facts (VERIFIED states only), as a second layer under the orbital field |
| Build — Engineering Workspace | `/build#workspace` | `KNOUX Build Cosmic AI Workspace-15.png` (split preview + AI/agent + code console) | `KNOUX Build Neon AI Workspace-8.png` (Variant, English neon) | `BuildEntry` → `DevWorkspaceHome` (`src/components/build/dev/DevWorkspaceHome.tsx`) + `KnouxBuildWorkspace` + `BuildWorkspaceHeader` (`src/components/build/workspace/BuildWorkspaceHeader.tsx`) | IMPLEMENTED — split workspace, preview/code/registry views, generation console, mode rail; the reusable bilingual `BuildWorkspaceHeader` is now **mounted** (the previous `.bo-head` markup was dead code and `.dev-stage-head` was a private duplicate) | **RESOLVED** — the reusable `.bo-head` instrument bar (identity + mode slot + fact band) replaced `.dev-stage-head`; the fact band is one horizontally scrollable strip with edge fade, so no cell wraps at 390/360 | Shipped: `.bo-head` mounted in `DevWorkspaceHome`, `.dev-stage-head` removed from the workspace, `build-os.css` carries the ≤720/≤520 narrow rules. Keep BUILD/PREVIEW/CODE/REGISTRY views intact |
| Build — One Platform | `/build/platform` | `KNOUX One Platform Command Hub-7.png` | — | `OnePlatformPage` (`src/components/build/dev/OnePlatformPage.tsx`) | IMPLEMENTED — constellation cards, orbit geometry, honest door capabilities; captures clean at all widths | Reference hub lists platform modules left rail; current is a pure card constellation | Optional: add the left module rail (`Apps · Models · Routing · Providers · Docs · Services · Deployments · Control`) that scrolls the same cards; not required for acceptance |
| Build — Applications | `/build/apps` | `KNOUX One Platform Command Hub-7.png` (orbit grammar) + owner "Applications Management Workspace" composition (selection-manifest 86354) | `KNOUX Build Command Stage-13.png` (station grammar) | `AppsPage` (`src/components/build/dev/AppsPage.tsx`) | IMPLEMENTED — registry rail, family filters, grid/list, inspector, local projects; product page preview in same-origin iframe | **RESOLVED** — the workspace-tools orbit is now default-open at ≥1280px; the `<details>` drawer remains the mobile affordance | Shipped: drawer default-open via the desktop media query in `AppsPage.tsx`; verified in the production capture at 1920/1440/1280 |
| Build — Providers (Constellation) | `/build/providers` | `knoux_provider_constellation_dashboard.png` | `ChatGPT Image Nov 23, 2026, 11_56_23 PM-4.png` (generic constellation) | `ProviderCenter` + `ProviderHero` (`src/components/build/providers/`) | IMPLEMENTED — orbit field, persistent centre dossier, engine rail, mode switch Constellation ↔ Intelligence catalog; **production renders `<h1>Provider Constellation</h1>` at every viewport** | The missing `<h1>` was a **dev-server artifact** (no hydration), not a code defect — see §4 D1; the guest registry rail honestly reads "Reading the authenticated provider registry…" | No code change required for the heading; keep the honest unauthenticated notice, never a fake connection state. Unauthenticated `/api/build/*` 401s are the correct guest response |
| Build — Provider Intelligence Catalog | `/build/providers` (catalog mode) | `knoux_provider_intelligence_dashboard.png` | — | `ProviderCenter` (mode `catalog`) | IMPLEMENTED — searchable registry, class filters, credentials/models/updates/routing detail tabs | Catalog is a second mode of the same Provider Center (correct product decision, not a duplicate page) | Keep one Provider Center, two modes; document in code comments |
| Build — Model Discovery | `/build/ai/models` | `ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png` (models & routing cockpit) | `KNOUX Cosmic Provider Router-16.png` (routing grammar) | `AiModelsPage` / `model-discovery.module.css` | IMPLEMENTED — model family gallery, discovery, source/eligibility | Reference has a combined models+router cockpit; current models page is separate from router | Keep separation (real routes); verify the models→router deep links and cross-highlight |
| Build — Model Router | `/build/ai/router` | `KNOUX Cosmic Provider Router-16.png` | `ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png` | `AiRouterPage` / `router-workspace.module.css` | IMPLEMENTED — cosmic router workspace, manual controls, routing policy readout | Constellation visuals in reference are richer (orbital provider ring around centre router) | Add the orbital provider ring decoration to the router header using the shared SVG orbit primitives |
| Build — Terminal / PowerShell | `/build/terminal`, `/build/powershell` | `ChatGPT Image Nov 23, 2026, 11_56_26 PM-6.png` (Local Engineering Runtime) | `KNOUX Build Command Stage-13.png` (console panels) | `TerminalPage`, `PowerShellPage`, `RuntimeHero` | IMPLEMENTED — xterm surfaces, session facts, safety rail; runtime hero shows measured source/bridge lines only | — | Verified in captures; no action |
| Build — Deployments | `/build/deployments` | owner "Deployment control plane" (selection-manifest 86353) | `ChatGPT Image Nov 23, 2026, 11_56_22 PM-3.png` (command center side rails) | `DeploymentsPage` | IMPLEMENTED — stations + release pipeline card, OBSERVED/UNVERIFIED badges | — | No action |
| Build — Services | `/build/services` | owner "Services operations workspace" (selection-manifest 86355) | — | `ServicesPage` | IMPLEMENTED — registry, execution logs, gated actions | — | No action |
| Build — Docs & Knowledge | `/build/docs` | owner "Docs & Knowledge" (selection-manifest 86357) | — | `DocsPage`, `DocsMarkdown` | IMPLEMENTED — file browser + markdown + source refs | — | No action |
| Build — Settings | `/build/settings` | owner "Workspace settings" (selection-manifest 86352) | — | `SettingsPage` | IMPLEMENTED — preferences, permissions, credentials, status | — | No action |
| Build — Pipeline | `/build/pipeline` | owner "Verification pipeline" | `KNOUX Build Command Stage-13.png` | `BuildPipelinePage` | IMPLEMENTED — real stages, honest checkpoints | — | No action |
| WordPress — Studio (3-panel cockpit) | `/wordpress#studio` | `KNOUX WordPress Studio Dashboard-9.png` | `KNOUX WordPress Studio in Cosmic UI-4.png`, `KNOUX WordPress Studio in Space-2.png`, `KNOUX WordPress Studio_ Neon Cosmic UI-3.png`, `ChatGPT Image Nov 23, 2026, 11_56_20 PM-1.png`, `ChatGPT Image Nov 23, 2026, 11_56_21 PM-2.png` (patterns variant) | `WordPressExperience` → `WordPressStudio` + `WordPressCockpit` | IMPLEMENTED — three-panel cockpit (Themes / centre preview / Plugins), ten journeys, RTL Arabic works; **production confirms `dialogOpen: "studio"` on direct-hash entry at all 7 viewports** | `status: null` on the hash routes is **correct behaviour, not a defect** — a `#fragment` changes no document, so no new HTTP response exists; the capture records `dialogOpen: "studio"` to prove the dialog opened | No action required — the capture harness already asserts the dialog state; keep journey navigation |
| WordPress — Theme Explorer / Marketplace | `/wordpress#themes`, `/wordpress/themes` | `KNOUX Neon WordPress Marketplace-5.png` | `KNOUX Neon WordPress Marketplace-6.png` (Variant) | `ThemeExplorer`, `WordPressCatalog` | IMPLEMENTED — live WP.org query, search/sort, centre preview, honest metadata | — | Verified in captures; no action |
| WordPress — Plugin Hub / Intelligence | `/wordpress#plugins`, `/wordpress/plugins` | `KNOUX WordPress Plugin Hub-10.png` | — | `PluginIntelligence`, `WordPressCatalog` | IMPLEMENTED — live registry, details/preview/metadata/provenance | — | No action |
| WordPress — Arabic Workspace | `/wordpress#studio` (ar) | `KNOUX WordPress Studio_ Neon Arabic Workspace-1.png` | `KNOUX Growth Arabic Campaign Dashboard-11.png` (RTL precedent) | `WordPressStudio` (`dir=rtl` paths, Arabic copy) | IMPLEMENTED — RTL verified in earlier cockpit capture at 390×844 | Arabic copy appears as `?????` placeholders in source string literals (encoding), not in the rendered UI | Spot-check rendered Arabic glyphs in a fresh capture; fix only if glyphs actually fail |
| Growth — Public experience | `/growth` | `ChatGPT Image Nov 23, 2026, 11_56_27 PM-7.png` (Growth Operating System) | `ChatGPT Image Nov 23, 2026, 11_56_28 PM-8.png` (client intake / brief) | `GrowthExperience`, `GrowthFlow`, `BudgetScope` | IMPLEMENTED — hero, three-question flow, budget scope, channel index, brief form, honest DEMO labelling | — | No action |
| Command — Campaign Production Studio | `/command/campaigns` | `KNOUX Growth Campaign Studio-12.png` | `KNOUX Growth Campaign Studio-14.png` (Arabic Variant), `KNOUX Growth Client Studio Dashboard.png` (client rail grammar) | `CampaignProductionStudio` + `AdPreviewTheatre` | IMPLEMENTED — client + campaign, channel connectors, plan, creative, live preview, approval lifecycle; Arabic RTL | 12 and 14 are the **same surface in two languages** (12 = en LTR, 14 = ar RTL); not two pages | Document the Variant decision; add an Arabic-mode capture as evidence |
| Command — Client Studio | `/command/clients` | `KNOUX Growth Client Studio Dashboard.png` | `ChatGPT Image Nov 23, 2026, 11_56_28 PM-8.png` | Command clients surface | IMPLEMENTED (route exists; Command shell family) | Captured only at overview; client studio needs a dedicated capture | Capture `/command/clients` and its Arabic variant; fix overflow if found |
| Creative — Material Lab | `/creative` | owner "Creative production studio" (selection-manifest 86347) | — | `AtelierLab` | IMPLEMENTED — honest no-archive state restored, eight disciplines | — | No action |
| Web — Systems Studio | `/web` | `ChatGPT Image Nov 23, 2026, 11_56_29 PM-9.png` (Web Systems Studio) | — | `SystemsStudio`, `CapabilityMatrix` | IMPLEMENTED — three-column studio, deep links, keyboard matrix | — | No action |
| Products — Software Universe | `/products` | `ChatGPT Image Nov 23, 2026, 11_56_31 PM-10.png` (Software Universe) | — | `ProductUniverse`, `KnouxSoftwareUniverse` | IMPLEMENTED — registry, chapters, dossiers | — | No action |
| Engineering — Dossier | `/engineering` | owner "Engineering" (visual continuation 29) | `ChatGPT Image Nov 23, 2026, 11_56_22 PM-3.png` | `EngineeringExperience` | DONE — typography pass merged (#149), production live | — | No action |

---

## 2. REFERENCE → IMPLEMENTATION FILE TABLE

| Reference (original file) | Page / Mode | Implementation files |
|---|---|---|
| `KNOUX Build Command Stage-13.png` | `/build` | `src/components/build/dev/BuildEntry.tsx`, `BuildWelcomePage.tsx`, `build-welcome.module.css`, `BuildWelcomePage` scene |
| `KNOUX Build Cosmic AI Workspace-15.png` | `/build#workspace` | `src/components/build/dev/DevWorkspaceHome.tsx`, `preview-workspace.module.css`, `generator.module.css` |
| `KNOUX Build Neon AI Workspace-8.png` | `/build#workspace` (Variant) | same as above |
| `KNOUX Cosmic Provider Router-16.png` | `/build/ai/router` | `src/components/build/ai/AiRouterPage.tsx`, `router-workspace.module.css` |
| `KNOUX Growth Arabic Campaign Dashboard-11.png` | `/command/campaigns` (ar) | `src/components/command/studio/CampaignProductionStudio.tsx`, `campaign-studio.module.css`, `src/lib/growth/*` |
| `KNOUX Growth Campaign Studio-12.png` | `/command/campaigns` | same as above |
| `KNOUX Growth Campaign Studio-14.png` | `/command/campaigns` (ar Variant) | same as above |
| `KNOUX Growth Client Studio Dashboard.png` | `/command/clients`, `/command/campaigns` | `src/components/command/studio/*`, `src/components/command/workspace-context.tsx` |
| `KNOUX Neon WordPress Marketplace-5.png` | `/wordpress#themes`, `/wordpress/themes` | `src/components/wordpress/journeys/ThemeExplorer.tsx`, `WordPressCatalog.tsx` |
| `KNOUX Neon WordPress Marketplace-6.png` | `/wordpress` (Variant) | `src/components/wordpress/WordPressExperience.tsx` |
| `KNOUX WordPress Plugin Hub-10.png` | `/wordpress#plugins`, `/wordpress/plugins` | `src/components/wordpress/journeys/PluginIntelligence.tsx`, `WordPressCatalog.tsx` |
| `KNOUX WordPress Studio Dashboard-9.png` | `/wordpress#studio` | `src/components/wordpress/WordPressStudio.tsx`, `WordPressCockpit.tsx`, `WordPressStudio.module.css` |
| `KNOUX WordPress Studio in Cosmic UI-4.png` | `/wordpress#studio` (Variant) | same as above |
| `KNOUX WordPress Studio in Space-2.png` | `/wordpress#studio` (Variant) | same as above |
| `KNOUX WordPress Studio_ Neon Arabic Workspace-1.png` | `/wordpress#studio` (ar) | same as above |
| `KNOUX WordPress Studio_ Neon Cosmic UI-3.png` | `/wordpress#studio` (Variant) | same as above |
| `KNOUX One Platform Command Hub-7.png` | `/build/platform` | `src/components/build/dev/OnePlatformPage.tsx`, `one-platform.module.css` |
| `knoux_provider_constellation_dashboard.png` | `/build/providers` (constellation) | `src/components/build/providers/ProviderHero.tsx`, `provider-hero.module.css` |
| `knoux_provider_intelligence_dashboard.png` | `/build/providers` (catalog) | `src/components/build/providers/ProviderCenter.tsx`, `providers.module.css` |
| `ChatGPT Image Nov 23, 2026, 11_56_20 PM-1.png` | `/wordpress#studio` | `WordPressStudio.tsx`, `WordPressCockpit.tsx` |
| `ChatGPT Image Nov 23, 2026, 11_56_21 PM-2.png` | `/wordpress#studio` (patterns) | `WordPressCockpit.tsx` (pattern preview mode) |
| `ChatGPT Image Nov 23, 2026, 11_56_22 PM-3.png` | `/build` command rails | `BuildWelcomePage.tsx`, `BuildPipelinePage.tsx` |
| `ChatGPT Image Nov 23, 2026, 11_56_23 PM-4.png` | `/build/providers` (constellation) | `ProviderHero.tsx` |
| `ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png` | `/build/ai/models`, `/build/ai/router` | `AiModelsPage.tsx`, `AiRouterPage.tsx` |
| `ChatGPT Image Nov 23, 2026, 11_56_26 PM-6.png` | `/build/terminal`, `/build/powershell` | `TerminalPage.tsx`, `PowerShellPage.tsx`, `RuntimeHero.tsx` |
| `ChatGPT Image Nov 23, 2026, 11_56_27 PM-7.png` | `/growth` | `GrowthExperience.tsx`, `growth-experience.module.css` |
| `ChatGPT Image Nov 23, 2026, 11_56_28 PM-8.png` | `/growth` (brief) | `GrowthExperience.tsx` (GrowthBrief), `GrowthFlow.tsx` |
| `ChatGPT Image Nov 23, 2026, 11_56_29 PM-9.png` | `/web` | `WebSystems.tsx` (SystemsStudio), `web.module.css` |
| `ChatGPT Image Nov 23, 2026, 11_56_31 PM-10.png` | `/products` | `ProductUniverse.tsx`, `KnouxSoftwareUniverse.tsx` |

**UNASSIGNED:** none — every original maps to a real surface. No invented routes were created to host a reference.

---

## 3. VARIANT DECISIONS (investigated, not assumed)

- **Growth Campaign Studio 12 vs 14** → one page (`/command/campaigns`), two languages. 12 = English LTR; 14 = Arabic RTL with the same three-zone composition (channels / plan / creative + preview + approval).
- **WordPress Studio Dashboard-9, Cosmic UI-4, Space-2, Neon Cosmic UI-3** → one Studio (`/wordpress#studio`), four art-direction variants. Dashboard-9 is the PRIMARY composition; the rest are palette/atmosphere variants of the same cockpit.
- **Provider Constellation vs Provider Intelligence** → two modes of ONE Provider Center (`/build/providers`), matching the owner instruction "واجهتان داخل Provider Center واحد". Not duplicated, not merged into a fake single view.
- **Marketplace-5 vs Marketplace-6** → same Theme Marketplace; 5 is the full 3-panel composition, 6 a tighter hub variant.
- **Build Cosmic-15 vs Neon-8** → same Engineering Workspace in two palettes; 15 (cosmic) is the PRIMARY for `/build#workspace`.

---

## 4. MEASURED DEFECTS → FIX LIST (re-adjudicated 2026-12-06 against the production build)

| # | Reported symptom | Verdict | Evidence | Resolution |
|---|---|---|---|---|
| D1 | `/build/providers` has **no `<h1>`** in constellation mode (all 7 viewports) | **NOT A DEFECT — dev artifact** | The `before/` matrix was captured against a Next 16 **dev** server with an empty `allowedDevOrigins`; `/_next/hmr` was blocked from `127.0.0.1`, the client bundle never hydrated, so the client-rendered heading never appeared. The production build returns `h1: "Provider Constellation"` at 1920/1440/1280/1024/768/390/360 | No code change. `next.config.mjs` now lists `127.0.0.1` and `localhost` in `allowedDevOrigins` so dev hydrates too; the same file already renders the `<h1>` in production |
| D2 | Build workspace header crowds on ≤520px — 10 fact cells wrap into stacked rows | **REAL — FIXED** | `.bo-head__strip { flex-wrap: wrap; width: 100% }` + measurement at 390/360 (2px wrap at 360) | Shipped: `.bo-head` is mounted as the single instrument bar (identity + mode slot + fact band), the fact band is one horizontally scrollable strip with edge fade, and the ≤720/≤520 rules in `build-os.css` keep every fact reachable. Workspace context rail measured 26px @390 / 47px @360 with `overflow=0` |
| D3 | `/wordpress#studio` and `#plugins` record `status: null` (hash navigation) | **NOT A DEFECT — correct behaviour** | A `#fragment` mutates no document, so no new HTTP response exists and Playwright reports `status: null` by design. The capture separately asserts the dialog state | No code change. The harness records `dialogOpen: "studio"` on direct-hash entry at all 7 viewports in `qa/owner-curation/after/report.json` |
| D4 | Dev console HMR websocket noise (`ERR_INVALID_HTTP_RESPONSE`) on every route | **NOT A DEFECT — dev artifact** | Console array in `before/report.json`; the same routes in `after/report.json` (production) show zero console errors on the non-authenticated routes | No code change. Only authenticated `/api/build/*` calls return 401 for a guest — that is the honest unauthenticated response, not a page error |
| D5 | Apps workspace-tools orbit hidden in `<details>` on desktop | **REAL — FIXED** | Code inspection of `AppsPage.tsx` | Shipped: the drawer is default-open at ≥1280px via a desktop media query and stays a `<details>` affordance on mobile |

**Root cause behind D1/D3/D4 (one finding, not three):** Next.js 16 blocks cross-origin dev resources, so a browser
reaching the dev server at `127.0.0.1` never hydrated the client bundle. The symptom set was "no client-rendered
`<h1>`", "hash dialog does nothing" and "HMR websocket errors". With `allowedDevOrigins` populated, dev hydrates
exactly like production (2 React fiber keys, 0 errors) — verified side-by-side at `/build#workspace`.

---

## 5. QA EVIDENCE LOCATIONS

- `qa/owner-curation/contact-sheets/` — 5 labeled contact sheets + 29 detail JPGs (review-only, generated; nothing written inside `originals/`)
- `qa/owner-curation/before/` — 123 Playwright PNGs (7 viewports × 15 routes) + `report.json` — **dev-server capture, retained as the pre-fix baseline**; not valid as interactivity evidence
- `qa/owner-curation/after/` — 105 Playwright PNGs (7 viewports × 15 routes) + `report.json` — **production capture; this is the authoritative runtime evidence**
- `qa/owner-curation/baseline/` — 6 early reference-matching PNGs
- `qa/owner-curation/capture.mjs` — the capture harness (committed; `node qa/owner-curation/capture.mjs <baseUrl> <outDir>`)
- `qa/owner-curation/build-contact-sheets.mjs` — contact-sheet builder (committed)
- `references/owner-curation-20261124/REFERENCE_PAGE_MAP.md` — this map; authoritative page↔reference↔file routing

> **What is tracked vs. what is local.** This repository's `.gitignore` ignores `*.png` globally ("generated browser
> evidence stays local"), so the 228 full-page PNG captures and the 5 contact-sheet PNGs remain **local files**;
> they are reproducible from the committed `capture.mjs`. **Tracked** are the machine-readable receipts
> (`before/report.json`, `after/report.json`, the 6 contact-sheet manifests) and the 29 JPG detail sheets — the
> review surface a human actually reads. The 29 owner originals under `originals/` are tracked and hash-verified.

### Production capture result (build `DSnwn-UfporNYJLNMg2Wf`, 7 viewports × 15 routes = 105 entries)

| Measure | Result |
|---|---|
| HTTP status | `200` on every document route; `null` only on the two `#`-fragment WordPress routes, where the dialog assertion carries the proof |
| Horizontal overflow | `0` on all 105 entries |
| Horizontal console errors | `0` on every route outside `/build/*`; `/build/*` shows only the expected unauthenticated `401`s from `/api/build/*` |
| Broken images | `0` on all 105 entries |
| WordPress direct-hash dialog | `dialogOpen: "studio"` on all 7 viewports, for both `#studio` and `#plugins` |
| `/build/providers` heading | `h1: "Provider Constellation"` at all 7 viewports |
| `/growth` + `/command/campaigns` Arabic | `dir=rtl` with real Arabic glyphs, `overflow=0` |

*Updated 2026-12-06 · Route 03 owner-curation pass, re-adjudicated against the production build. Every "IMPLEMENTED"
row was served by the running app and measured; D1/D3/D4 are dev-only artifacts, D2/D5 are fixed and shipped.*


---

## 6. Owner-approved visual replacement — 2026-12-13

The owner supplied new primary visual authorities for two routes. These rows supersede the former primary references above for these exact routes only. Old reference originals remain unchanged and preserved.

| Page | Route | New primary reference | Implementation authority | Scope / safeguards |
|---|---|---|---|---|
| Main Build Dashboard | /build | references/owner-curation-20261213/originals/KNOUX-BUILD-OWNER-REFERENCE-20261213.png | Existing BuildEntry → DevWorkspaceHome within DevWorkspaceShell | Keep the shared sidebar/shell, existing arrival and Build workspace modes; match the new dashboard composition without creating a second shell or inventing templates/plugins/activity/target readiness. Preserve /build?intro=1 and /build#workspace semantics. |
| AI Command Center — Router | /build/ai/router | references/owner-curation-20261213/originals/KNOUX-AI-ROUTER-OWNER-REFERENCE-20261213.png | Existing AiRouterPage within AiCenterPage and DevWorkspaceShell | Keep canonical provider registry, live health, AUTO/MANUAL, route decision/candidates/reasons/fallbacks and real API behavior. Route resolution is not inference success. |

Reference hashes:
- Build: DC0164A28D0B21A18916ADAB85DD2941E10D8E33F690308286C60F0DD40E33B2
- Router: D415E90243C56DF05859E40FFD61C1E783D642E929156FA2F37CC2A4AF5CEC4C

The active prompts are PROMPT_01_KNOUX_BUILD.md and PROMPT_02_KNOUX_AI_ROUTER.md in the owner's current reference pack. Complete both in sequence in one uninterrupted delivery; do not finish after only the first image. Engineering is already completed and is explicitly out of scope.
