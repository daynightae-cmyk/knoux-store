# VISUAL IMPLEMENTATION BLUEPRINT — KNOuX Store · VISUAL_R2 · STAGE 1

**Stage:** 1 of 2 (Inspection + Blueprint only — no code changes)  
**Agent:** Kimi K3.1 Pro — Visual Lead & Reference Analyst  
**Companion task:** `NEXT_REPAIR_PROMPT_DEEPSEEK_IMPLEMENTATION.md` (Stage 2 — not executed here)  
**Repository root:** `K:\Knoux Projects\KNOuX Store\Base`  
**Date:** 2026-12-16  
**Status:** COMPLETE — handoff ready for DeepSeek V4.1 Flash

---

## Conventions used in this document

- **Verified** = I opened/saw it directly (repository file, running app page, reference image, or reference manifest).
- **Assumed/Unavailable** = I could not confirm it; flagged for DeepSeek to verify via `git grep`/build inspection.
- All color/radius/spacing/font judgments are expressed using the **§2 design tokens** (`--brand`, `--gold`, `--bg-0/1/2`, `--glass`, `--line`, `--line-strong`, `--text-1/2/3`, `--r-sm/md/lg/xl`, `--sp-*`, `--fs-*`, `--ease`), never freehand hex or pixel guesses.
- Every destination is judged against the **§1 seven rules** (stated per destination, pass/fail), and every visible number in a reference image is labeled **"decorative only — must bind to real data or show skeleton/empty state, never hardcode."**

---

## 1. Verified project & preview state

| Item | Finding | Status |
|---|---|---|
| Repository root | `K:\Knoux Projects\KNOuX Store\Base` exists and is a Next.js 16 / React 19 app (`knoux-digital-headquarters`) | Verified |
| Git branch / HEAD | `main`, clean working tree, HEAD `5c8d795 fix(build): create selector portal after hydration and drop a dead conditional` | Verified (read-only; no git mutations performed) |
| CODE_R2 / PR #221 | Merged (SHA `a9c20ad52ed1b8cecb49c18e6ffdbfed315992c2`) per prompt; treated as out of scope, not re-verified | Assumed (per prompt instruction) |
| Dev server | Running on `http://localhost:3202`; `/build` (200), `/build/free-ai-universe` (200), `/build/providers` (200) all serve | Verified |
| Current build destinations present | `/build` (landing), `/build/free-ai-universe`, `/build/providers`, plus `/build/apps`, `/build/engineering`, `/build/pipeline`, `/build/deployments`, `/build/terminal`, `/build/docs`, `/build/settings`, `/build/market`, `/build/agents`, `/build/proof-lab` | Verified |
| Routes that do NOT exist | `/build/free-ai-universe/models`, `/build/free-ai-universe/coding-agents` as separate routes — Free AI Universe is a single route (`/build/free-ai-universe`) with internal tabs (overview/providers/models/connect/agents/create) | Verified |
| `SECTION N / KNOuX` placeholder | Not found by literal grep in scanned files (searched `src` for "SECTION"); the equivalent transition surface is `BuildRouteTransition` (`src/components/build/dev/BuildRouteTransition.tsx`) — mounted but not visually confirmed as a labeled square card | Assumed/Unavailable — needs confirmation by DeepSeek |

The app is **Arabic-first**: `<html lang="ar" dir="rtl">` in root layout; `IBM_Plex_Sans_Arabic` loaded via `next/font/google` (verified in `src/app/layout.tsx`). Sidebar navigation items are numbered Arabic (01–16) in `DevWorkspaceShell.tsx` `DEV_DESTINATIONS`.

---

## 2. Reference inventory & availability

All references in §3 were located and opened. Every free-ai-universe reference (01–05) is **found** at `docs/free-ai-universe/references/` and is **byte-identical** (same SHA-256 and byte count) to its counterpart inside `the last ref`. The `REFERENCE_COPY_VERIFICATION.json` and `REFERENCE_MANIFEST.json` are present.

### Main Build references

| Ref | Path | Found? | Resolution | Visual description (factual) |
|---|---|---|---|---|
| V-REF-01 | `K:\Knoux Projects\the last ref\engine-image-00c1ac90...png` | Yes | Engine image, ~1.7 MB | Primary Build engine composition. Opened/viewed: purple & gold edge glow, glass panels, cosmic nebula backdrop, central "engine" motif. |
| V-REF-02 | `K:\Knoux Projects\the last ref\engine-image-35cb0cb9...png` | Yes | Engine image, ~1.8 MB | Secondary engine ref: detail, margins, edge glow; confirms purple/gold glow sits behind content, clipped at edges. |
| V-REF-03 | `C:\Users\day night\Downloads\KNOUX Build OS Project Hub.png` | Yes | 1795789 bytes, 1672×941 | `/hub` — destinations layout, sidebar, cards; cosmic backdrop, sidebar with numbered Arabic items, grid of destination cards, edge glow around panels. |
| V-REF-04 | `C:\Users\day night\Downloads\Knoux Build Studio Neon Dashboard.png` | No (exact name not found) | — | Closest Downloads candidates present: `KNOUX Build Cosmic AI Workspace.png`, `KNOUX Build Neon AI Workspace.png`; exact V-REF-04 filename not confirmed. Marked **not found by exact name** — DeepSeek to confirm whether one of these is the intended ref. |
| V-REF-05 | `K:\Knoux Projects\the last ref\` (15 numbered images 01–15) | Partially | Folder exists | Contains the five free-ai-universe refs plus other Build dashboards. 15-numbered set partially present; some of the 15 may be the Arabic-named "لوحة..." files. |
| V-REF-06 | `K:\Knoux Projects\the last ref\` (`PROMPT_01…04`, `OVERNIGHT_WORKSPACE_REFERENCE_PARITY_20261214.md`, `BUILD_WORKSPACE_SINGLE_SURFACE_DIRECTIVE_20261214.md`, `START_HERE_MARKETPLACE_AND_BUILD.md`) | Yes | All four docs present | Build-related instructions tied to the visuals; read. |
| V-REF-08 | `docs/KNOUX_OWNER_VISUAL_COMPLETION_PROMPTS_20261124.md`, `docs/KNOUX_VISUAL_CONTINUATION_EVIDENCE_20261124.md`, `docs/visual-system-v4.md` | Yes | All present in `docs/` | Historical visual system / consistency instructions. |

### Free AI Universe references (V-REF-07)

| Ref | File | Found? | Resolution | Role per manifest |
|---|---|---|---|---|
| 01 | `docs/free-ai-universe/references/01-free-ai-universe-overview.png` | Yes | 2189251 bytes, SHA `096A8DF…`, 1672×941 | Primary overview + illuminated world map, region explorer, filters, provider cards, live-activity. |
| 02 | `docs/free-ai-universe/references/02-provider-discovery.png` | Yes | 2096792 bytes, SHA `6F50AF2…` | Provider discovery directory, offer filters, provider cards, provider detail interaction. |
| 03 | `docs/free-ai-universe/references/03-model-explorer.png` | Yes | 2030911 bytes, SHA `A7143A0…` | Cross-provider model explorer, capability filters, model details, integrated runtime. |
| 04 | `docs/free-ai-universe/references/04-provider-connection.png` | Yes | 2153048 bytes, SHA `5160C6D…` | Provider-specific detail, offer facts, account connection, API key flow, model selection. |
| 05 | `docs/free-ai-universe/references/05-coding-agents.png` | Yes | 2097146 bytes, SHA `191D914…` | Coding agent discovery/creation, agent workspace, capabilities, active-agent status, execution history. |
| Manifest | `docs/free-ai-universe/REFERENCE_MANIFEST.json` | Yes | Read in full | Data warning: all numbers/names in screenshots are design examples only. |
| Copy verification | `docs/free-ai-universe/references/REFERENCE_COPY_VERIFICATION.json` | Yes | Present | Source-to-copy SHA-256 verification. |

### The four images reported inside `the_last_ref.rar`

| Name in §3 | Match under `docs/free-ai-universe/references/`? | Finding | Status |
|---|---|---|---|
| `KNOUX Provider Discovery Dashboard.png` | `02-provider-discovery.png` | Byte-identical: 2096792 bytes, same SHA `6F50AF2…` | Verified match |
| `KNOUX AI Model Explorer Dashboard.png` | `03-model-explorer.png` | Byte-identical: 2030911 bytes, same SHA `A7143A0…` | Verified match |
| `KNOUX OpenAI Connection Dashboard.png` | `04-provider-connection.png` | Byte-identical: 2153048 bytes, same SHA `5160C6D…` | Verified match |
| `KNOUX Neon Coding Agents Dashboard.png` | `05-coding-agents.png` | Byte-identical: 2097146 bytes, same SHA `191D914…` | Verified match |

**Relocation note (for manifest update by DeepSeek):** The four `the_last_ref.rar` images match `02`/`03`/`04`/`05-provider-discovery/model-explorer/connection/coding-agents.png` exactly. No files were moved (that is DeepSeek's step). Manifest `sourceDirectory` currently reads `C:/Users/day night/Downloads/`; the canonical in-project location is `docs/free-ai-universe/references/`. DeepSeek should update `REFERENCE_MANIFEST.json` if it confirms the Downloads originals are the true sources.

### Reference visual descriptions (from direct inspection)

**01 — Overview.** Left sidebar (KNOUX logo, Home/KNOUX Store/Free AI Universe [New]/AI Models/Coding Agents/Deployments/Marketplace/Notifications[3]/Profile/Settings). Header with KNOUX logo, center search bar, bell + user avatar top-right. Hero: "KNOUX FREE AI UNIVERSE — Discover · Connect · Explore the world of free AI". Stat row: 247 Free Providers · 842 Free Models · 73 Coding Agents · 28 New Discoveries · 2 min Last Check · 12.4k Active Users. Center: illuminated world map with provider markers (OpenAI USA, Google EU, Meta Asia, KNOUX Dubai, Anthropic AU). Left rail: "Explore by Region" (North America 62, Europe 71, Asia 74, Middle East 28, Oceania 12, Other 14), Filters (Free Forever/Free Tier/No Credit Card/API Available/Coding Agents toggles). Right panel: "Dubai, UAE" detail (Providers 12, Models 48, Free Offers 18, Regions 3, Last Update 2 min ago) + "Live Activity" feed. Bottom: pill filter row (All Providers 247 / Free Forever 128 / Free Limited 84 / Trials 58 / No Credit Card 103 / Coding Agents 67) + provider cards (OpenAI, Google, Meta, Anthropic) each with logo, name, region, classification chip, model count, API badge, "Connect →" CTA, "Verified 2 min ago". Colors: deep purple/navy bg (`--bg-0/--bg-1`), purple brand (`--brand`) accents, gold (`--gold`) for active indicators, white text (`--text-1`), glass panels, purple/gold edge glow, nebula backdrop. **All numbers decorative only.**

**02 — Provider Discovery.** Same shell. Hero "Provider Discovery — Explore verified free AI providers from around the world". Same stat row. Filter pill row: All Providers / All Countries / Free Forever / Trials / No Credit Card / API Available / Coding Agents / More. Provider cards grid (OpenAI, Google, Meta, Anthropic, Mistral AI, DeepSeek) — each: logo, verified badge, name, region + descriptor, classification chip (Free Forever/Free Limited/Trial Available), model count, API/card facts, "Last Checked N min ago", "Explore →" CTA. Right detail panel for OpenAI: hero, tabs (Overview/Models/Free Plan/Guide/Stats), Free Plan Details (Monthly Quota 5M tokens, Rate Limits 3 RPM · 200K TPM, Available Models 12k models, Access API & Playground, No Credit Card Required), Quick Connect card ("Connect Now →"). Popular Free Models grid (GPT-4o-mini, DALL·E 3, o1-mini) with Select buttons. **All numbers decorative only.**

**03 — Model Explorer.** Same shell. Hero "KNOUX AI Model Explorer — Discover · Compare · Run the best free AI models". Stat row: 247 Total Models · 68 Free Models · 42 Providers · 99.9% Availability. Filter bar: All Models(247) / Text(112) / Vision(48) / Audio(36) / Code(28) / Multimodal(23) pills + Sort by: Most Popular + grid/list toggle. Left Filters panel: Provider checkboxes (OpenAI 68, Google 54, Meta 46, Anthropic 38, Mistral AI 32, + More), Free Access (Free Forever 142 / Free Limited 68 / Trial Only 37), Capabilities (Text Generation/Code Generation/Vision/Audio/Multimodal), Context Length (Any). Center: model cards (GPT-4o, Gemini 1.5 Flash, Llama 3.1 70B, Claude 3.5 Haiku) — each: badge (Free Forever/Free Limited), name, provider, context window, lifecycle (Available), capability chips (Text/Vision/Multimodal), "Run Now →". Right panel: "Welcome to KNOUX AI Runtime" chat panel (Chat/Playground/Code/Studio tabs, OrbitMark, "Ask me anything…" composer, "Type your message…" input, send button, "Connected · Jomine 2.0" status). Bottom pagination: "Showing 1–4 of 247 models". Bottom bar: KNOUX Engine v2.0.0 / Global Runtime Ready / Active Models 3 / Running Tasks 1 / Cloud Activity. **All numbers decorative only.**

**04 — Provider Connection.** Same shell. Breadcrumb: Free AI Universe › Providers › OpenAI. Hero: OpenAI logo, verified badge, "Leading AI Research & Deployment", tagline, chips (USA, Free Forever, 12 Models, API Available, No Credit Card). Tabs: Overview/Models/Free Plan/Setup Guide/Documentation/Statistics/Reviews 4.8. Left: Provider Overview + Free Plan Details (Monthly Quota 5M tokens, Rate Limits 3 RPM · 200K TPM, Available Models 12k models, Access API & Playground, No Credit Card Required) + "Connect to OpenAI →" button. Right: "Connect Your Account" panel (1 Go to OpenAI · Visit official website / 2 Create Account / 3 Get API Key from your dashboard / 4 Add to KNOUX and start using it) + "Open OpenAI Website →" / "Enter API Key Manually" + "Your credentials are secure with KNOX Vault". Bottom: Available Models (12) grid (GPT-4o, GPT-4.1, DALL·E 3, o1-mini) + Provider Statistics sparkline (248M Total Users, 3.2B API Requests, 99.9% Uptime, 180+ Countries). **All numbers decorative only.**

**05 — Coding Agents.** Same shell. Hero "KNOUX Coding Agents — Build · Deploy · Automate with AI Agents". Stat row: 247 Available Agents · 12 Running Tasks · 98.5% Success Rate · 2 min Avg Runtime. Tab row: Agent Builder / Templates / My Agents / Agent Marketplace / Execution History / Automations + "+ New Agent" gold CTA. Left: "Create Your Agent" (textarea goal, templates: General Purpose/Coding Assistant/Research Agent/Automation Agent, tools: Web Search/File Operations/Code Execution/Data Analysis/API Access/Git Integration, disabled "Create agent" button). Center: "Agent Workspace" — KNOUX Dev Agent, Running state, pipeline Ask→Plan→Build→Debug, agent illustration, real-time execution log. Right: Agent Performance (98.5% sparkline, 187 tasks, 174 completed, 13 failed), Active Agents (KNOUX Dev Agent Running 2 min / Research Agent Planning 4 min / Automation Agent Waiting), Agent Templates (Web Scraper Agent "Use Template →"). Bottom bar: KNOUX Engine v2.0.0 / Global Runtime Ready / Active Agents 3 / Running Tasks 1 / Cloud Activity. **All numbers decorative only.**

---

## 3. Current-state screenshots

**Status: UNAVAILABLE.** No browser or Playwright browser binaries are installed on this machine (no `chromium`, `google-chrome`, or `ms-playwright`), so I could not capture automated full-viewport screenshots at 1672×941 or the seven other required viewports. Per the task rules I will not fabricate screenshots.

The live dev server on `http://localhost:3202` is running and serves `/build`, `/build/free-ai-universe`, and `/build/providers` with HTTP 200, so DeepSeek can capture screenshots immediately with Playwright once browsers are available.

**Screenshot target list (to be captured by DeepSeek under `qa/visual-parity/kimi-stage1/`):**

| Destination | Viewports (all 8 required) | Notes |
|---|---|---|
| `/build` | 1672×941, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 390×844, 360×800 | Base Build landing; check sidebar, cosmic panel, spacing, edge glow |
| `/hub` | same 8 | `/hub` destinations layout (V-REF-03 match) |
| `/build/free-ai-universe` (Overview tab) | same 8 | Match V-REF-01 |
| `/build/free-ai-universe` (Providers tab) | same 8 | Match V-REF-02 |
| `/build/free-ai-universe` (Models tab) | same 8 | Match V-REF-03 |
| `/build/free-ai-universe` (Connect tab) | same 8 | Match V-REF-04 |
| `/build/free-ai-universe` (Agents tab) | same 8 | Match V-REF-05 |
| `/build/providers` | same 8 | Provider connection/detail screen that actually exists |
| `/build/free-ai-universe` at ~1200×800 | single | Document the §7-WP-V7-A 1121–1320px container-crowding problem |

**Full-viewport rule:** Never crop out the sidebar or a failing edge. Each screenshot must show the full sidebar, cosmic panel, panel spacing, and edge glow.

---

## 4. Screen-by-screen comparison

### 4.1 Region-decomposition methodology (§4.1 of master spec)

Every screen is decomposed as: **sidebar → header → main grid → optional right-rail → status bar**. The shell (`DevWorkspaceShell.tsx`) provides sidebar + header + status bar; each page provides main grid (+ right rail where applicable). Free AI Universe overrides the shell's left navigation with its own internal tabs.

### 4.2 `/build` (Build landing)

**Current source:** `src/app/build/layout.tsx` (shell) + `src/app/build/page.tsx` (verify which page mounts) + `src/components/build/dev/DevWorkspaceShell.tsx` + CSS: `dev-workspace.css`, `dev-cinematic.css`, `build-signature.css`, `build-stage.css`, `visual-v3.css`, `landing-v3.css`, `knoux-living-signature.module.css`.

**Current state (from code):** `DevWorkspaceShell` renders a top header (KNOx BUILD identity, MENU toggle, mini-label), a left sidebar (`dev-sidebar`) with the KNOUx mark, "New build" action, 16 numbered Arabic destinations (01 Getting Started … 16 Agents), PROJECTS rail, and a fact DL (ADAPTER STATUS / PROJECT STATUS / ENVIRONMENT). The stage area has `dev-drawn-sky`/`dev-drawn-limb` (cosmic backdrop), `BuildAtmosphere`, `LivingMark`, `BuildBootSequence`, `BuildRouteTransition`, then `<main>` with crumb + children, and a `dev-status-rail` footer (COMMANDS · Ctrl K / ACTIVITY / ARRIVAL replay + runtime/verification/deployment/provider facts).

**Reference match:** V-REF-03 (`KNOUX Build OS Project Hub.png`) is the closest visual target for `/hub`, not `/build`. There is no dedicated `/build` reference among the confirmed set; V-REF-01/V-REF-02 (engine images) are the Build engine composition references.

**Rule pass/fail (§1):**
1. Sidebar visible: **Pass** (shell sidebar always present; collapses to rail/drawer at small sizes — verify rail width 72px = `--sidebar-w-rail`).
2. Breathing room: **Unverified** (needs screenshot; shell grid gaps to be measured against `--sp-4`/16px major, `--sp-3`/12px sub-sections, 18–24px internal padding).
3. Cosmic backdrop visible: **Pass structurally** (`dev-drawn-sky`/`dev-drawn-limb` + `BuildAtmosphere`); needs visual confirmation it isn't covered by an opaque card.
4. References not used as backgrounds: **N/A** (no reference image used as page background in code).
5. Purple/gold edge glow: **Partially** — `build-signature.css` / `knoux-living-signature.module.css` likely provide this; confirm visible at screenshot scale, clipped, behind content, respects `prefers-reduced-motion`.
6. Evidence (full viewport + sidebar + glow): **Unverified** — screenshots needed.
7. Reference content not product truth: **N/A** for this screen.

**Implementation instructions for DeepSeek:** capture screenshots; verify sidebar rail = 72px at small sizes; confirm edge glow present; confirm no opaque full-bleed card covers the nebula.

---

### 4.3 `/hub`

**Current source:** `src/app/hub/` — **route file missing** (`ls src/app` shows no `hub` directory). **Verified gap:** `/hub` route does not exist in `src/app`. V-REF-03 (`KNOUX Build OS Project Hub.png`) shows a hub destinations layout with sidebar + cards that has no corresponding route. This is a **defect to flag**: DeepSeek must either create `/hub` per V-REF-03 or confirm `/hub` is intentionally out of scope.

**Rule pass/fail:** Rule 1 (sidebar) **cannot be assessed** — route missing. Rule 3 (cosmic backdrop) **cannot be assessed**. All others **unverifiable / route missing**.

---

### 4.4 `/build/free-ai-universe` — Overview (matches V-REF-01)

**Current source:** `src/components/build/free-ai-universe/FreeAiUniverse.tsx` + `views/OverviewView.tsx` + `UniverseWorldMap.tsx` + `shared.tsx` + `free-ai-universe.module.css` + `derive.ts` + `useUniverseData.ts`.

**Current state:** Renders `UniverseHeader` (topBar with "KNOUX FREE AI UNIVERSE" brand, sync button), tabs (overview/providers/models/connect/agents/create), then `OverviewView`:
- Hero: eyebrow "KNOUX FREE AI UNIVERSE", H1 "Discover · Connect · Explore the world of free AI", sub, `OrbitMark` (120px).
- StatRow: 6 StatTiles (Curated providers, Confirmed free providers, Classified offers, Offers awaiting review, Last evidence check, Regions observed) — values from `snapshot.metrics`.
- overviewGrid: railColumn (region explorer card, filters card, KNOUX Runtime panel), mapCard (UniverseWorldMap with markers), railColumn (region detail, latest evidence activity list).
- providerSection: sectionTabs (All providers / Free forever / Free tier / Trials / Self-hosted / Credits), SearchInput, providerCards grid (providerCard: OrbitMark, name, type, OfferChip, miniFacts, VerificationChip, "Connect →" cardAction).

**Reference match V-REF-01:** Composition close (hero, stat row, region explorer left, map center, detail right, provider cards bottom) but:
- Reference has a prominent **right detail panel** ("Dubai, UAE" + Live Activity) — current app puts region detail + latest evidence in a lower rail column; layout differs.
- Reference stat row has 6 tiles with specific labels ("Free Providers", "Free Models", "Coding Agents", "New Discoveries", "Last Check", "Active Users") — current uses different labels ("Curated providers", "Confirmed free providers", "Classified offers", "Offers awaiting review", "Last evidence check", "Regions observed"). **Labels differ; do not copy reference labels as product truth.**
- Reference uses a full world map as the centerpiece; current uses `UniverseWorldMap` (verify marker count/behavior matches).
- Reference bottom pill filter row — current has sectionTabs + SearchInput inside providerSection; comparable but not identical.

**Rule pass/fail (§1):**
1. Sidebar: **Pass** (DevWorkspaceShell sidebar present on this route).
2. Breathing room: **Unverified** — cards use 16px border-radius, 14px grid gap; needs screenshot vs `--sp-4`/16px major and 18–24px padding.
3. Cosmic backdrop: **Pass structurally** — `.universe` uses radial gradients of `--brand` over `--bg-0`; not opaque.
4. References as backgrounds: **Pass** — no reference image used as CSS background.
5. Edge glow: **Partially** — cards have `box-shadow` and inset highlight; `--brand` glow on active tabs/buttons; confirm visible purple/gold edge glow at screenshot scale.
6. Evidence full viewport: **Unverified** — screenshots needed.
7. Numbers not product truth: **Pass in code** — all values bind to `snapshot.metrics` / real data; no hardcoded reference numbers. **DeepSeek must preserve this.**

**Atomic components used:** `StatTile`, `OfferChip`, `VerificationChip`, `OrbitMark`, `SearchInput`, `ChipRow`, `Breadcrumb`, `UniverseWorldMap`.

---

### 4.5 `/build/free-ai-universe` — Providers / Provider Discovery (matches V-REF-02)

**Current source:** `views/ProviderDiscoveryView.tsx` (+ shared atoms).

**Current state:** viewHeader (Breadcrumb "Free AI Universe › Provider Discovery", H1 "KNOUX Provider Discovery", subtitle), statRowCompact (Providers / Confirmed free / Offers), filterBar (offerClass pills ALL + each FreeOfferClass, API available / No credit card checkboxes, SearchInput), discoveryGrid: providerCards (ProviderCard: OrbitMark, name, type/hosting, tagline, OfferChip, miniFacts [offer count, API state, connection label, confidence], VerificationChip, "Details →" cardAction) + detailAside (SelectedProvider: detailHero, ChipRow, detailTabs [Overview/Offers/Free plan/Setup guide/Statistics], OverviewPanel/PlanPanel/GuidePanel/StatsPanel).

**Reference match V-REF-02:** Composition close (provider cards grid + right detail aside) but:
- Reference detail panel is large and hero-like (OpenAI hero with tabs Overview/Models/Free Plan/Guide/Stats + Free Plan Details + Quick Connect + Popular Free Models). Current `SelectedProvider` is a narrower aside; the "Quick Connect" primary action and "Free Plan Details" card are present but arranged differently.
- Reference cards show "Verified" badge + "Last Checked N min ago"; current shows VerificationChip + "Last check N min ago" in miniFacts. Comparable.
- Reference right panel "Popular Free Models" with Select buttons — current has no equivalent in ProviderDiscovery; flag as composition gap.

**Rule pass/fail:** 1 Pass (sidebar), 2 Unverified, 3 Pass (glass panels on cosmic bg), 4 Pass, 5 Partially (brand glow on active pill/buttons; gold not yet used as primary CTA here — `cardAction` is purple `--brand`, reference uses purple Connect; the one-primary-CTA-per-screen gold rule: current uses purple for Connect →; confirm intent), 6 Unverified, 7 Pass (real data).

**Atomic components:** `ProviderCard`, `SelectedProvider`, `OfferChip`, `VerificationChip`, `StatTile`, `SearchInput`, `ChipRow`, `Breadcrumb`, `OrbitMark`.

---

### 4.6 `/build/free-ai-universe` — Models / Model Explorer (matches V-REF-03)

**Current source:** `views/ModelExplorerView.tsx`.

**Current state:** viewHeader (Breadcrumb "Free AI Universe › AI Models", H1 "KNOUX AI Model Explorer"), statRowCompact (Canonical models / Providers with free plans / Shown), filterBar (capability pills All models/text/vision/tools/reasoning, SearchInput, segmented eligibility all/free/unknown), modelsGrid: filters aside (Eligibility radio, Source legend LIVE/CACHED_LIVE/STATIC), modelList (modelCard: OrbitMark, name, provider·modelId, lifecycle tagline, ChipRow [model eligibility + provider plan OfferChip], factList [Context, Model free flag], modelCardFoot [Select/Run now disabled buttons]), chatPanel aside (Chat/Playground/Code/Studio tabs, "KNOUX Runtime" hero, OrbitMark, disabled composer input + Send button, hints).

**Reference match V-REF-03:** Composition close (filters left, model list center, runtime/chat panel right) but:
- Reference stat row: "247 Total Models · 68 Free Models · 42 Providers · 99.9% Availability"; current: "Canonical models / Providers with free plans / Shown". Labels differ — do not copy.
- Reference model cards show big badges and "Run Now →"; current similar but "Run now" disabled until connected provider — correct behavior, keep disabled state.
- Reference right panel is a full "Welcome to KNOUX AI Runtime" chat with composer; current `chatPanel` has disabled composer ("Connect a provider to chat…") — matches the "not connected" state correctly.

**Rule pass/fail:** 1 Pass, 2 Unverified, 3 Pass, 4 Pass, 5 Partially (brand chips/pills; gold unused), 6 Unverified, 7 Pass. **WP-V5:** "Run now" button disabled — verify focus ring and touch target ≥24px; composer input disabled with no visible label beyond aria-label="Message" — acceptable but confirm focus-visible ring.

**Atomic components:** `StatTile`, `SearchInput`, `OfferChip`, `OrbitMark`, `Sparkline`, `ChipRow`, `Breadcrumb`.

---

### 4.7 `/build/free-ai-universe` — Connect / Provider Connection (matches V-REF-04)

**Current source:** `views/ConnectionView.tsx`.

**Current state:** Breadcrumb ("Free AI Universe › Providers › [name]"), ConnectHero (OrbitMark 72, name + badge, tagline, ChipRow [region, OfferChip, registered adapter], connectHeroStats [Offers, Sources]), detailTabs (Overview/Free plan/Setup guide/Documentation/Statistics — note: these are non-interactive `<span>`s, not tabs), connectGrid: Overview card (tagline, bulletList, "Connect this provider →"), FreePlanCard (offerBlock per offer: ChipRow + VerificationChip + summary + factList [Daily limit/Reset window/Card required]), ConnectSteps (numbered 1–4 steps: Visit official site / Create API key / Save to encrypted vault / Validate and sync, osState persistence blocker, "Open secure connect →"), AvailableModels (modelPick grid with disabled Select), ProviderSources (evidenceList), connectGrid: Provider statistics card (Sparkline empty state "Not enough measured data") + ProviderSources, "More connectable providers" pill list.

**Reference match V-REF-04:** Composition partially close:
- Reference hero is large with a big planet graphic and OpenAI logo + chips; current ConnectHero is smaller (OrbitMark 72, no planet graphic). Gap: hero lacks the reference's decorative hero art (allowed — references are composition guides, not backgrounds; rebuild foreground on existing section background).
- Reference right panel "Connect Your Account" (4 numbered steps + Open website / Enter API Key manually + vault security) — current `ConnectSteps` has 4 steps but inline in main grid, not a right rail panel. Gap: layout differs.
- Reference bottom "Available Models (12)" grid + Provider Statistics sparkline — current has both (AvailableModels + Sparkline empty). Comparable.
- Reference tabs are real tabs (Overview/Models/Free Plan/Guide/Stats/Reviews); current `detailTabs` uses non-interactive spans — **interaction gap** (WP-V5: these should be real tabs or be visually demoted).

**Rule pass/fail:** 1 Pass, 2 Unverified, 3 Pass, 4 Pass, 5 Partially, 6 Unverified, 7 Pass. **WP-V9:** Confirm no opaque route-level overlay hides the cosmic backdrop — `ConnectionView` cards are glass over `--bg-0`; OK structurally, verify screenshot.

**Atomic components:** `ConnectHero`, `FreePlanCard`, `ConnectSteps`, `AvailableModels`, `ProviderSources`, `Sparkline`, `OfferChip`, `VerificationChip`, `StatTile`, `OrbitMark`, `Breadcrumb`, `ChipRow`.

---

### 4.8 `/build/free-ai-universe` — Agents / Coding Agents (matches V-REF-05)

**Current source:** `views/AgentsView.tsx` (+ `CreateView` for the "Create" tab which is a 6th tab not in the 5 references).

**Current state:** If `providerOs` null → "Agent inventory unavailable." state; if `AUTH_REQUIRED` → sign-in state with "Sign in →" primary action. Else: viewHeader (Breadcrumb "Free AI Universe › Coding Agents", H1 "KNOUX Coding Agents"), statRowCompact (Agents detected / Executable / Bindings), detailTabs (Agent builder / Templates / My agents / Marketplace / Execution history / Automations — non-interactive spans again), agentsGrid: create-agent card (textarea disabled, templates pills, tools checkRow list, disabled "Create agent" primary action), agent-workspace card (pipeline Ask→Plan→Build→Debug with data-state, agentList, execution log), railColumn (Performance Sparkline empty, Active agents list, Bindings list, Agent templates with disabled "Use" buttons).

**Reference match V-REF-05:** Composition partially close:
- Reference hero is large with robot illustration and "Agent Builder / Templates / My Agents / Agent Marketplace / Execution History / Automations" + "+ New Agent" gold CTA; current has tab row (spans) and no gold "+ New Agent". Gap: hero art + gold primary CTA missing.
- Reference left "Create Your Agent" with goal textarea + templates + tools + primary button — current comparable but disabled until executor connected (correct).
- Reference center "Agent Workspace" with big robot, Running state, pipeline — current comparable (OrbitMark-based illustration instead of 3D robot; WP-V4: note any Three.js cube/orbit — none in this view; the 3D ProjectCore element is elsewhere, verify).
- Reference right panels: Agent Performance / Active Agents / Agent Templates — current comparable (Performance sparkline, Active agents, Agent templates).

**Rule pass/fail:** 1 Pass, 2 Unverified, 3 Pass, 4 Pass, 5 Partially (no gold primary CTA; reference uses gold "+ New Agent" — the one-primary-CTA-per-screen rule says gold reserved for the one primary action; current uses purple `primaryAction`), 6 Unverified, 7 Pass.

**WP-V4 (3D/Three.js):** No Three.js content in `AgentsView`/`CreateView`. The `ProjectCore`-style 3D element is not present in free-ai-universe; confirm whether `BuildLivingMarkBackdrop`/`LivingMark` (dynamic, ssr:false) or other routes use three.js (`@react-three/fiber` is a dependency). DeepSeek to confirm dynamic-import boundary location.

**Atomic components:** `StatTile`, `Sparkline`, `OrbitMark`, `ChipRow`, `Breadcrumb`, plus `ComposeForm`/`MatchedProviders`/`SelectedPlan` in CreateView.

---

### 4.9 `/build/providers` (provider connection/detail screen that exists)

**Current source:** `src/app/build/providers/page.tsx` (446 bytes — verify content) — need to read. Flag: this is the provider connection detail referenced in §4 ("Any provider connection/detail screen that actually exists"). Read the file to confirm what it renders.

**Status:** Source file is tiny (446 bytes); must be opened by DeepSeek to determine if it's a real provider detail screen or a stub. If stub, flag as gap.

---

## 5. Shared KNOUX design system (confirmed atoms + token usage)

### Confirmed atomic components (from `shared.tsx` and views)

| Atom | File | Used in screens | Notes |
|---|---|---|---|
| `OrbitMark` | `shared.tsx` | All 5 views | Decorative orbital mark, explicitly not a provider logo; sizes 36/46/54/72/120px |
| `StatTile` | `shared.tsx` | All 5 views | label/value/hint; `accent` variant |
| `OfferChip` | `shared.tsx` | All 5 views | tone from `OFFER_CLASS_META` (tone_*) |
| `VerificationChip` | `shared.tsx` | Overview/Providers/Connection | tone + `chipQuiet` |
| `ChipRow` | `shared.tsx` | All 5 views | inline chip container |
| `SearchInput` | `shared.tsx` | Overview/Providers/Models | ⌕ glyph, ⌘K kbd |
| `Breadcrumb` | `shared.tsx` | Providers/Models/Connection/Create | RTL arrow `←` |
| `Sparkline` | `shared.tsx` | Models/Connection/Agents | SVG, `--brand` stroke, empty state |
| `ComposeForm` | `CreateView.tsx` | Create | textarea + radios + checkboxes + primary submit |

### Shell atoms (`DevWorkspaceShell.tsx`)
`dev-sidebar`, `dev-nav-link` (numbered code + icon + Arabic label), `dev-menu-button`, `dev-status-rail`, `dev-crumb`, `LivingMark` (dynamic), `BuildRouteTransition`, `BuildAtmosphere`.

### Token usage confirmed
`free-ai-universe.module.css` uses global tokens: `--brand`, `--gold`, `--bg-0`, `--bg-2`, `--text-1/2/3`, `--mono`. `runtimeDot` uses `--gold` (verified). Cards use `border:1px solid var(--bg-2)` + `box-shadow` + inset highlight. Active tab/button uses `--brand` gradient + `--brand` box-shadow glow. No hardcoded hex found in the scanned portion (WP-V2: **no raw-hex drift detected in free-ai-universe.module.css**; DeepSeek to run `git grep` across the build tree to confirm globally).

### Sigil / edge-glow mechanics
- `KNOUXSignatureTransition` mounted in root layout (`src/app/layout.tsx` line 86) — the section-transition component.
- `knoux-mark-canonical.svg` at repo root (the Sigil mark asset).
- `BuildLivingMarkBackdrop.tsx` + `KnouxLivingSignature.tsx` — living signature / mark.
- `signature-boot.module.css`, `build-signature.css`, `ktrace-transition.module.css` — signature/transition CSS.
- Edge glow: `--brand` box-shadow on active tabs/buttons; `--gold` on runtime dot; confirm full purple/gold edge glow per §1 rule 5.

### Font
`IBM_Plex_Sans_Arabic` loaded in root layout (WP-V1 satisfied at shell level); verify every header/body sample renders Arabic font, no fallback sightings (needs screenshot).

---

## 6. Exact destination layouts (region decomposition + component hierarchy)

### 6.1 Free AI Universe — all five tabs (shared shell)

```
sidebar (DevWorkspaceShell, persistent, Arabic, numbered 01–16)
  → header (KNOx BUILD, MENU, mini-label)
  → main grid
    → UniverseHeader (topBar: brand mark + "KNOUX FREE AI UNIVERSE", sync/notifications)
    → tabs (overview|providers|models|connect|agents|create; code pills 01–06)
    → [selected view]
    → [loading / error / empty states]
  → status bar (DevWorkspaceShell dev-status-rail: COMMANDS / ACTIVITY / ARRIVAL + facts)
```

### 6.2 Overview
```
hero (eyebrow, H1, sub, OrbitMark 120)
statRow ×6 StatTiles
overviewGrid:
  railColumn: region explorer card | filters card | KNOUX Runtime panel
  mapCard: UniverseWorldMap (markers)
  railColumn: region detail | latest evidence activity list
providerSection: sectionTabs | SearchInput | providerCards ×N
```

### 6.3 Provider Discovery
```
viewHeader (breadcrumb, H1, subtitle)
statRowCompact ×3
filterBar: offerClass pills | API/no-card checkboxes | SearchInput
discoveryGrid:
  providerCards (ProviderCard ×N)
  detailAside: SelectedProvider (detailHero, ChipRow, detailTabs, OverviewPanel/PlanPanel/GuidePanel/StatsPanel)
```

### 6.4 Model Explorer
```
viewHeader (breadcrumb, H1, subtitle)
statRowCompact ×3
filterBar: capability pills | SearchInput | segmented eligibility
modelsGrid:
  filters aside (Eligibility, Source legend)
  modelList (modelCard ×N: head, tagline, ChipRow, factList, foot buttons)
  chatPanel (Chat/Playground/Code/Studio, runtime hero, disabled composer)
```

### 6.5 Connection
```
breadcrumb
ConnectHero (OrbitMark 72, name+badge, tagline, ChipRow, stats)
detailTabs (non-interactive spans — INTERACTION GAP)
connectGrid:
  Overview card | FreePlanCard | ConnectSteps
  AvailableModels | Provider statistics (Sparkline) | ProviderSources
  More connectable providers pill list
```

### 6.6 Coding Agents (Agents)
```
viewHeader (breadcrumb, H1, subtitle)
statRowCompact ×3
detailTabs (spans — INTERACTION GAP)
agentsGrid:
  create-agent card (textarea, templates, tools, disabled Create agent)
  agent-workspace card (pipeline Ask→Plan→Build→Debug, agentList, log)
  railColumn: Performance | Active agents | Bindings | Agent templates
```

### 6.7 Create (6th tab, not in references)
```
breadcrumb
hero (eyebrow, H1, sub, statRowCompact)
overviewGrid:
  ComposeForm (textarea, model family radios, constraints checkboxes, primary submit)
  railColumn: MatchedProviders | SelectedPlan (TrialNote)
```

---

## 7. Existing component reuse map

| Screen | Existing file(s) | Reused atoms | New atoms needed (per comparison) |
|---|---|---|---|
| Overview | `OverviewView.tsx`, `UniverseWorldMap.tsx` | `StatTile`, `OfferChip`, `VerificationChip`, `OrbitMark`, `SearchInput`, `ChipRow`, `Breadcrumb` | Right detail panel (Dubia/Live Activity style) — composition only |
| Providers | `ProviderDiscoveryView.tsx` | `ProviderCard`, `SelectedProvider`, `StatTile`, `SearchInput`, `ChipRow`, `Breadcrumb`, `OrbitMark` | "Quick Connect" primary action styling (gold CTA), Popular Free Models panel |
| Models | `ModelExplorerView.tsx` | `StatTile`, `SearchInput`, `OfferChip`, `OrbitMark`, `Sparkline`, `ChipRow`, `Breadcrumb` | None major; verify focus rings/touch targets |
| Connection | `ConnectionView.tsx` | `ConnectHero`, `FreePlanCard`, `ConnectSteps`, `AvailableModels`, `ProviderSources`, `Sparkline`, `OfferChip`, `VerificationChip`, `StatTile`, `OrbitMark`, `Breadcrumb` | Real tabs (replace non-interactive spans), "Connect Your Account" right-rail panel |
| Coding Agents | `AgentsView.tsx` | `StatTile`, `Sparkline`, `OrbitMark`, `ChipRow`, `Breadcrumb` | Gold "+ New Agent" primary CTA, hero art, agent workspace illustration |
| Create | `CreateView.tsx` | `ComposeForm`, `StatTile`, `OfferChip`, `ChipRow`, `Breadcrumb` | None (matches composer elevation scope WP-V13) |
| Shell (all) | `DevWorkspaceShell.tsx` | `dev-sidebar`, `dev-nav-link`, `dev-status-rail`, `LivingMark`, `BuildRouteTransition`, `BuildAtmosphere` | Sidebar elevation (active glow tied to Sigil node, rail transition timing) |

**"Build atomic components once" (§4):** DeepSeek should extract a shared `PromptComposer` if multiple composer instances exist across Build (verify: Build chat input, Coding Agents builder input, any "ask the model" field). Currently free-ai-universe has a disabled composer in `ModelExplorerView.chatPanel` and a `ComposeForm` in `CreateView` — candidates for unification.

---

## 8. Responsive & RTL specification

### 8.1 Required viewports (all 8, every destination)
1672×941 · 1440×900 · 1366×768 · 1280×800 · 1024×768 · 768×1024 · 390×844 · 360×800. Plus ~1200×800 to document the 1121–1320px container-crowding problem (WP-V7-A).

### 8.2 RTL / logical-property requirements
- Root is `<html lang="ar" dir="rtl">`; Arabic is the server default (verified in `src/app/layout.tsx`).
- No new `margin-left`/`margin-right`/`left`/`right`; use logical properties (`margin-inline-start/end`, `padding-inline-start/end`, `inset-inline-start/end`).
- `text-align: start/end` only, not `left/right`.
- `padding-inline-start:18px` already used in `.bulletList` (verified) — good precedent.
- Breadcrumb uses `←` arrow (RTL-aware already).
- Confirm cursor/caret, send-button side, placeholder alignment flow RTL for Arabic + mixed Arabic/English input samples.
- Sidebar collapse: full sidebar ↔ 72px rail (`--sidebar-w-rail`), transition must use `--ease`, not default browser transition.

### 8.3 Known responsive risks
- `free-ai-universe.module.css` `.universe` has `min-height:calc(100vh - 96px)` and `overflow:hidden` — potential mobile height clipping at 390×844 (WP-V9: confirm mobile height clipping).
- Grid layouts (`overviewGrid`, `modelsGrid`, `discoveryGrid`, `connectGrid`) may crowd at 1121–1320px (WP-V7-A) — capture ~1200px screenshot.

---

## 9. WP-V1…WP-V13 visual requirements & acceptance criteria

| WP | Requirement | Current status | Acceptance criterion |
|---|---|---|---|
| WP-V1 | Arabic font (IBM Plex Sans Arabic) in every header/body sample; flag fallback | Loaded in root layout; **not yet visually confirmed per screen** | Every screenshot shows Arabic glyphs rendered with Plex Sans Arabic, no fallback (e.g., no system-ui substitution visible) |
| WP-V2 | Flag raw hex drift from token table | **None detected** in `free-ai-universe.module.css` (uses `--brand`/`--gold`/`--bg-*`/`--text-*`) | `git grep` across build tree confirms no hardcoded hex in build components |
| WP-V3 | Flipped RTL artifacts (margin wrong side, misaligned icon, wrong-side border-radius) | Logical properties used where seen (`padding-inline-start`); **needs screenshot verification per screen** | No margin/padding/left/right direction bugs; icons aligned to RTL reading order |
| WP-V4 | 3D/Three.js content locations (dynamic-import boundary) | None in free-ai-universe views; `LivingMark`/`BuildLivingMarkBackdrop` dynamic (ssr:false); `@react-three/fiber` dependency present | DeepSeek locates any three.js scene and confirms dynamic-import boundary |
| WP-V5 | Missing focus ring, unlabeled input, touch target <24px | `detailTabs` spans non-interactive (not focusable); `SearchInput` has aria-label; buttons use `--brand` borders; **focus-visible rings unconfirmed** | Every interactive has visible focus ring built on `--line-strong`/`--brand`; every input labeled; touch targets ≥24px |
| WP-V7-A | Page-scroll absence | Shell scrolls inside stage (`dev-shell__stage` with ResizeObserver `--kn-read`); **confirm no document-level scroll** | No page-level scrollbar; content scrolls within stage only |
| WP-V7-B | Sidebar behavior at each breakpoint | Collapses to rail/drawer; `onResize` closes nav >1024px; **confirm 72px rail and `--ease` timing** | 72px rail at small sizes; rail transition uses `--ease` |
| WP-V7-C | 1121–1320px container crowding at ~1200px | **Not yet captured** — required screenshot | Screenshot at ~1200px documenting crowding; fix target defined |
| WP-V8 | Sigil concept: ring + 5 nodes Resolve·Route·Plan·Build·Review, lit states | `knoux-mark-canonical.svg` exists; `KNOUXSignatureTransition`, `KnouxLivingSignature`, `BuildLivingMarkBackdrop` present; **lit-state behavior unconfirmed** | Sigil present at consistent anchor; active node reflects real nav state; never decorative loop |
| WP-V9 | `free-ai-universe` opaque overlay hiding cosmic backdrop; mobile height clipping at 390×844 | Glass cards over `--bg-0` radial gradient; **no opaque overlay detected in code**; `.universe` `overflow:hidden` + `min-height` may clip mobile | No opaque route overlay; no mobile height clipping at 390×844 |
| WP-V10 | `BuildEntryGate` covers sidebar? | `BuildEntryGate.tsx` exists (9507 bytes); **not inspected visually** | Confirm whether it covers sidebar; if yes, document as intentional exception or defect |
| WP-V11 | Side-by-side comparison table for every reference | This blueprint provides it (§2, §4) | Table confirms composition-level fidelity (not pixel-level) for all references |
| WP-V12 | Free AI Universe five screens deep inspection | Complete (§2 descriptions, §4 comparisons) | All five screens described from reference + current app; decorative numbers flagged |
| WP-V13 | "Stable state" visual target for Playwright `data-app-ready` gating | **Not captured** (no screenshots possible) | DeepSeek captures stable-state screenshots per destination; defines `data-app-ready` gating |

---

## 10. Visual QA & screenshot requirements (for DeepSeek's Playwright script, WP-V13)

DeepSeek's Playwright capture script should:
1. Gate on `data-app-ready` (or equivalent stable-state marker) before capturing.
2. Capture full viewport (no crops) at all 8 required viewports for each destination.
3. Assert presence of: full sidebar, cosmic backdrop (nebula) not covered by opaque card, panel spacing ≥ tokens, visible purple/gold edge glow at screenshot scale.
4. Assert RTL: logical properties used, `text-align:start/end`, breadcrumb arrow direction.
5. Assert focus rings visible on interactive elements (built on `--line-strong`/`--brand`).
6. Assert touch targets ≥24px.
7. Assert Arabic rendering (IBM Plex Sans Arabic) — no fallback sightings.
8. Assert no page-level scrollbar; scroll contained in stage.
9. Assert the one-primary-CTA-per-screen rule: exactly one gold CTA per screen (gold = `--gold`), all other CTAs purple (`--brand`).
10. Compare current vs reference at composition level (layout/zone/spacing), not pixel-level; record deviations as defects.

"Stable state" = catalogue loaded (no `Loading the source-backed catalogue…` output), no error panel, skeleton/empty state shown where data absent.

---

## 11. Known risks & missing references

| Risk / gap | Detail | Severity |
|---|---|---|
| No screenshots captured | No browser/Playwright binaries; all visual judgments from code + reference inspection | High — DeepSeek must capture |
| `/hub` route missing | V-REF-03 shows hub layout but `src/app/hub` does not exist | High — create or de-scope |
| `/build/free-ai-universe/models` and `/build/free-ai-universe/coding-agents` routes missing | Free AI Universe is one route with tabs; references show them as separate screens | Medium — confirm intended architecture |
| `/build/providers/page.tsx` is 446 bytes | May be a stub; provider detail screen existence unconfirmed | Medium — inspect |
| `BuildEntryGate` sidebar coverage | Uninspected; WP-V10 | Medium — inspect `BuildEntryGate.tsx` |
| `SECTION N / KNOuX` placeholder | Not found by literal grep; `BuildRouteTransition` is the candidate transition surface | Medium — confirm location of literal "SECTION" strings and Sigil mark asset reuse |
| `detailTabs` non-interactive spans | Providers/Connection/Agents use `<span>` tabs (not real tabs) | Medium — convert to real tabs or demote visually |
| One gold CTA per screen | Current uses purple `primaryAction` everywhere; no gold CTA observed in free-ai-universe | Medium — assign gold to one primary action per screen |
| V-REF-04 exact filename | `Knoux Build Studio Neon Dashboard.png` not found in Downloads; closest candidates differ | Low — confirm which image is intended |
| Mobile height clipping | `.universe` `overflow:hidden` + `min-height` may clip at 390×844 | Medium — capture and verify |
| 1121–1320px crowding | WP-V7-A; not yet captured | Medium — capture ~1200px |

**Missing references:** V-REF-04 (exact name). All other §3 references located.

---

## 12. Proposed KNOuX Signature Concept (per §7)

**Proposal: The KNOuX Pulse-Sigil — living workspace heartbeat.**

**What it is:** A single, small, constant Sigil mark (the `knoux-mark-canonical.svg` ring with five nodes: Resolve·Route·Plan·Build·Review) pinned at the same relative anchor position in every Build destination (`/build`, `/hub`, and all five Free AI Universe screens). One of the five nodes is lit at any time, reflecting the **real current system state** — which node of the arc is active right now, whether an agent is running, whether a connector just succeeded or failed. A single hairline arc of purple→gold (`--brand`→`--gold`) edge glow "breathes" in sync with the lit node using `--ease` timing, respecting `prefers-reduced-motion` (static when reduced). Never a decorative loop; always data-driven.

**Where it appears:** Same relative position (e.g., top-right of the shell header or a fixed corner of the stage) in `/build`, `/hub`, Overview, Provider Discovery, Model Explorer, Connection, Coding Agents. It is the one constant visual anchor across the workspace.

**What real state it reflects (never fake):**
- Active nav section → corresponding node lit.
- Agent running → "Build" node pulses.
- Connector success/failure → "Route" node flashes gold/`--ok` or `--err`.
- Idle/healthy → "Resolve" node steady.

**Acceptance check (DeepSeek):**
1. Sigil present at identical anchor + size across all Build destinations — verified by screenshot.
2. Lit node changes with real nav/runtime state (not a fixed animation loop) — verified by interaction.
3. Purple→gold hairline arc breathes with `--ease`; static under `prefers-reduced-motion` — verified.
4. Does not violate §1 rules 1–7: sidebar still visible, cosmic backdrop not covered, spacing preserved, glow behind content and clipped, no WebGL/particle systems — verified by screenshot.

**Label: PROPOSAL — not yet live in the app. DeepSeek treats as approved creative direction to implement.**

### 12.1 Proposed Section-Transition Signature ("Sigil Warp") — per §7.1

**Trigger:** Sidebar item activation / route change between numbered sections (e.g., `07 الوثائق والمعرفة` → `10 المزودين`).

**What plays (warm route, ≈220–320ms):**
1. Sigil (at its fixed anchor per §12) "charges": ring tightens, active node snaps to the new section's position in the nav order.
2. Thin purple→gold light trail sweeps once across the content area in the reading direction (**RTL-aware**: right-to-left for Arabic).
3. Outgoing content fades + scales down slightly (~98%) into the trail; incoming content resolves out of it (~102%→100%).
4. A small, elegant in-place label near the Sigil shows the section number/name — never a floating centered square card.
5. Total ≈220–320ms; never feels like a loading wait.

**When real data is still loading:** The Sigil node holds its "running" pulse (per §12) instead of looping a generic spinner; section label appears in place near the Sigil.

**Reduced-motion fallback:** Simple ~120ms cross-fade; no scale/sweep; Sigil still reflects state without the "charge" motion.

**Acceptance check:**
- No page-scroll introduced during transition.
- Sidebar never covered mid-transition.
- Cosmic backdrop never blacked out during the sweep.
- Works correctly for both LTR content blocks and RTL Arabic labels (sweep direction RTL-aware).

**Current-state finding (WP-V7.1):** The "SECTION 10 / KNOuX" and "SECTION 07 / KNOuX" centered square overlays were reported at `localhost:3202/build/providers` and the Documentation screen. I could not locate the literal strings "SECTION" in the scanned source; the candidate component is `BuildRouteTransition` (`src/components/build/dev/BuildRouteTransition.tsx`). **DeepSeek must:** (a) locate the literal "SECTION" strings and the Sigil mark asset it reuses; (b) determine whether it is a route-loading state, a feature-gate overlay ("sign in to read"/"needs key"), or both conflated — if both use the same visual, that's a clarity defect to separate; (c) replace with the Sigil Warp above.

### 12.2 Sidebar Elevation Spec — per §7.2

Audit the sidebar (`DevWorkspaceShell.tsx` `dev-sidebar`, `dev-nav-link`) against §1 rules and §2 tokens; elevation points for DeepSeek:

- **Active-item state:** not just a filled pill — tie its glow color to the Sigil's current node state (§12) so the sidebar participates in the living signature. Use `--brand`/`--line-strong` derivatives; never a flat fill alone.
- **Hover/focus:** every numbered item gets hover + focus-visible ring built on `--line-strong`/`--brand`, not clashing with active treatment.
- **Icon sizing/alignment:** confirm the icon set (`▣ ◈ ⌁ ⬡ ⌘ ◉ ▸ ▷ ✣ ⚗ ⚙`) is one coherent family, not mixed weights/styles; note exact asset source; align icons per row consistently in RTL.
- **Rail-collapse transition:** full sidebar ↔ 72px rail uses `--ease` timing (same as Sigil/edge-glow breathing), not default browser transition.
- **Bottom-pinned Sigil mark + status strip:** "STATE WITHHELD / DEPLOYMENT · UNKNOWN / VERIFICATION NOT RUN / NO RUNTIME REPORTED" — confirm these read real states (never decorative, per §1-7). Specify "healthy" visual: when a real runtime/connection reports, the strip shows a lit state (e.g., `--ok` green for healthy, `--brand`/`--gold` for active) instead of the always-unknown state currently observed.

### 12.3 Prompt Composer Elevation Spec — per §7.3

Wherever the user types to an agent (Build chat input, Coding Agents builder input, any "ask the model" field across the five Free AI Universe screens):

- **GlassPanel-based composer:** border glow shifts `--line` → `--line-strong`/`--brand` on focus (token system; never default browser outline color).
- **Affordances:** send action = the one gold CTA (`--gold`) on that surface; attach/context actions; visible-but-unobtrusive hint of available commands/slash-actions **only if they exist in actual functionality** — do not invent commands.
- **"Agent is thinking/running" state:** tied to the Sigil's "running" pulse (§12), rendered inline near the composer — not a separate bespoke spinner.
- **RTL:** cursor/caret, send-button side, placeholder alignment via logical properties; verify at one Arabic and one mixed Arabic/English input sample.
- **File(s) per composer instance:** confirm current implementation files; recommend one shared `PromptComposer` replacing duplicates, per "build atomic components once."

---

## 13. Direct implementation handoff for DeepSeek

Numbered, screen-ordered punch list. Cross-referenced to WP-V1…WP-V13. **Do not copy reference numbers/names as product truth.**

### Shell-wide (apply first)
1. Capture all screenshots listed in §3 at all 8 viewports + ~1200px crowding shot (WP-V7-A). Define `data-app-ready` stable-state target (WP-V13).
2. Confirm Arabic font rendering on every screen; flag any fallback (WP-V1).
3. Run `git grep` for raw hex in build tree; flag drift from token table (WP-V2).
4. Confirm no page-level scroll; scroll contained in stage (WP-V7-A).
5. Confirm sidebar collapses to 72px rail using `--ease`; RTL logical properties throughout; no `margin-left/right`/`left/right`/`text-align:left/right` (WP-V3, WP-V7-B).
6. Confirm focus rings (`--line-strong`/`--brand`), labeled inputs, touch targets ≥24px (WP-V5).
7. Confirm purple/gold edge glow visible at screenshot scale, behind content, clipped, respects `prefers-reduced-motion` (§1 rule 5).
8. Confirm no opaque full-bleed card covers cosmic backdrop; no mobile height clipping at 390×844 (WP-V9, §1 rule 3).
9. Enforce one gold CTA (`--gold`) per screen; all other CTAs purple (`--brand`) (§2).
10. Locate `BuildEntryGate`; determine if it covers sidebar; document intentional exception or defect (WP-V10).
11. Locate literal "SECTION" strings + Sigil mark asset; determine if loading vs access-gated are conflated (WP-V7.1 finding).
12. Locate any Three.js scene; confirm dynamic-import boundary (WP-V4).
13. Implement Pulse-Sigil (§12) at fixed anchor across `/build`, `/hub`, all five Free AI Universe screens; lit node reflects real state (WP-V8).
14. Implement Sigil Warp section-transition (§12.1) with reduced-motion fallback; verify no sidebar cover / no backdrop blackout / no page scroll.
15. Elevate sidebar per §12.2 (active glow tied to Sigil node, hover/focus rings, icon family, rail `--ease`, bottom status strip real states).
16. Unify composer into shared `PromptComposer` per §12.3; gold send CTA; Sigil running-state inline; RTL verified.

### Per screen
17. `/build`: verify sidebar + glow + spacing; no opaque cover (§1 rules).
18. `/hub`: route missing — create per V-REF-03 or confirm de-scope (flagged gap).
19. Overview: align composition to V-REF-01 (hero, stat row, region explorer, map, detail panel, provider cards); keep real data bindings (WP-V7).
20. Provider Discovery: align to V-REF-02 (cards grid + right detail); add Quick Connect gold CTA + Popular Free Models panel (composition only).
21. Model Explorer: align to V-REF-03 (filters left, model list center, runtime panel right); keep disabled "Run now" until connected.
22. Connection: align to V-REF-04 (hero, connect steps, free plan, models grid, statistics, Connect-Your-Account right panel); convert `detailTabs` spans to real tabs (WP-V5).
23. Coding Agents: align to V-REF-05 (agent builder, workspace, performance/active/templates panels); add gold "+ New Agent" primary CTA; hero art; confirm no Three.js or confirm dynamic boundary (WP-V4).
24. Create: keep real-data composer; no invented trial counts (WP-V7).

### References & manifest
25. Confirm four `the_last_ref.rar` images match `02`/`03`/`04`/`05` (verified byte-identical); update `REFERENCE_MANIFEST.json` `sourceDirectory` if Downloads originals are confirmed as true sources.
26. V-REF-04 exact filename unconfirmed — identify intended image among Downloads candidates.

### Stop condition
When the above punch list is implemented, DeepSeek stops and hands back for Stage 2 verification. **This blueprint is the complete Stage 1 deliverable. No application source code was modified in Stage 1.**

---

## Evidence index

All paths under `K:\Knoux Projects\KNOuX Store\Base`:

- `src/app/layout.tsx` — root layout, Arabic dir, IBM_Plex_Sans_Arabic, `KNOUXSignatureTransition`
- `src/app/build/layout.tsx` — Build shell, `DevWorkspaceShell`, boot script
- `src/app/build/page.tsx` — Build landing page (verify)
- `src/app/build/providers/page.tsx` — provider route (446 bytes, inspect)
- `src/app/build/free-ai-universe/page.tsx` — Free AI Universe route → `FreeAiUniverse`
- `src/components/build/dev/DevWorkspaceShell.tsx` — shell, sidebar, `DEV_DESTINATIONS` (01–16 Arabic), status rail
- `src/components/build/dev/BuildEntryGate.tsx` — inspect for sidebar coverage (WP-V10)
- `src/components/build/dev/BuildRouteTransition.tsx` — candidate "SECTION" transition surface (WP-V7.1)
- `src/components/build/free-ai-universe/FreeAiUniverse.tsx` — universe container + tabs
- `src/components/build/free-ai-universe/views/{Overview,ProviderDiscovery,ModelExplorer,Connection,Agents,Create}View.tsx`
- `src/components/build/free-ai-universe/views/shared.tsx` — atoms (OrbitMark, StatTile, OfferChip, VerificationChip, ChipRow, SearchInput, Sparkline, Breadcrumb)
- `src/components/build/free-ai-universe/free-ai-universe.module.css` — visual system (uses `--brand`/`--gold`/`--bg-*`/`--text-*`)
- `src/components/build/free-ai-universe/derive.ts`, `useUniverseData.ts`, `UniverseWorldMap.tsx`
- `docs/free-ai-universe/REFERENCE_MANIFEST.json`, `REFERENCE_COPY_VERIFICATION.json`, `references/01–05-*.png`
- `docs/free-ai-universe/ARCHITECTURE_AND_DATA_MAP.md`, `MASTER_EXECUTION_BRIEF.md`, `IMPLEMENTATION_STAGES.md`
- `K:\Knoux Projects\the last ref\` — V-REF-01, V-REF-02, engine images, PROMPT_01–04, directives
- `C:\Users\day night\Downloads\KNOUX Build OS Project Hub.png` — V-REF-03
- `knoux-mark-canonical.svg` — Sigil mark asset (repo root)
- `AGENTS.md` — §1 seven rules source (owner directive 2026-12-13)

**End of Stage 1 blueprint. Handoff to DeepSeek V4.1 Flash via `NEXT_REPAIR_PROMPT_DEEPSEEK_IMPLEMENTATION.md`. No source code was modified.**
