# KNOUX Build Workspace â€” Forensic Audit & Owner Directive

**Snapshot:** 2026-12-12  
**Status:** AUDIT COMPLETE Â· IMPLEMENTATION NOT STARTED  
**Scope:** Build / Getting Started / Engineering / Providers visual system, workspace composer, preview, OAuth return path, navigation continuity, and pending Market + Agents artwork.  
**Canonical repository:** `K:\Knoux Projects\KNOuX Store\Base`  
**Live Preview:** `http://127.0.0.1:3000`

> This document supersedes stale Build-workspace status claims in earlier visual-parity notes. It does not delete or rewrite historical audits, references, branches, or evidence.

## 1. Executive findings

The current experience has four separate defects that combine into the behaviour reported by the owner:

1. **OAuth return-context loss is confirmed in source.** The login page receives a safe `next` path, but the Google/GitHub provider form does not carry it and `oauthSignInAction` hardcodes `/account`. The callback therefore correctly returns to the wrong destination; `/account` is outside the Build shell.
2. **The primary Build entry is not the actual workspace.** The `Getting Started` sidebar item points to `/build`, but `/build` initially renders the cinematic `HeroBuild` arrival. The operational workspace is entered later through the same route's `#workspace`/intent state. There is no `/build/get-started` route.
3. **Model selection is split across two compositions.** In Build mode the picker is placed before the prompt; in Preview mode it is placed inside the collapsed `Planning model and agent` details below the prompt. This is why model selection feels detached from the composer and changes the vertical layout.
4. **The Engineering/Providers gold language has not been propagated to the main workspace.** The main workspace remains predominantly violet/purple, has a crowded horizontal facts strip, and a bare runtime-empty preview. The owner Engineering reference uses stronger gold-accented status cards and a more deliberate multi-column workbench.

A fifth integration blocker is separate but relevant to the wider Build family: **PR #205 (Market + Agents) is still open and failing CI; its routes are 404 in the current Base Preview.** Its current asset manifest contains only three artwork files, not agent portraits or template covers.

## 2. Live environment and route truth

The listener on port 3000 is **PID 14720**, `node.exe`, command line:

```text
node node_modules\\next\\dist\\bin\\next start -p 3000 -H 127.0.0.1
```

It was left running. No process was killed or restarted. The process command line is known, but this audit did not cryptographically bind its loaded build output to a Git SHA; screenshots below are diagnostic evidence, not a claim of exact-build production parity.

| Route | Result | What it proves |
|---|---:|---|
| `/build` | 200 | Current Getting Started landing exists |
| `/build/engineering` | 200 | Engineering visual surface exists |
| `/build/providers` | 200 | Provider Center exists |
| `/build/ai/models` | 200 | Model directory route exists |
| `/build/terminal` | 200 | Terminal route exists |
| `/build/pipeline` | 200 | Current Build navigation target is the verification pipeline |
| `/build/market` | 404 | Market surface is not in the current Base Preview |
| `/build/agents` | 404 | Agents surface is not in the current Base Preview |
| `/build/get-started` | 404 | â€œGetting Startedâ€ is a sidebar label for `/build`, not a dedicated route |

`/build#workspace` is the same `/build` route with a client-side workspace state; it is not a separate route.

### Current anonymous workspace facts

The Preview capture reports: project not connected, no branch, host unmeasured, no active runtime, model routing unavailable, and sign-in required to inspect server intelligence. Those are honest anonymous-state blockers. They must not be replaced with invented project, runtime, model, GitHub, Google, or deployment success.

## 3. Confirmed OAuth root cause

The relevant source chain is:

- `src/app/login/page.tsx`: resolves `searchParams.next` through the shared same-origin redirect resolver and passes the safe path to `LoginForm`.
- `src/components/auth/LoginForm.tsx`: the credentials form includes hidden `name="next"`; the provider form is rendered separately through `ProviderButtons`.
- `src/components/auth/ProviderButtons.tsx`: the Google/GitHub form submits only `provider`; it does **not** include the validated `next` field.
- `src/lib/auth/actions.ts`: `oauthSignInAction` calls Supabase OAuth with `redirectTo: ${origin}/auth/callback?next=/account` regardless of the original Build route.
- `src/app/auth/callback/route.ts`: correctly validates the received `next` via `resolveRedirect`, exchanges the PKCE code, then redirects to the validated path.
- `src/app/account/page.tsx`: is a standalone account surface, not nested under `DevWorkspaceShell`.

**Root cause classification:** source-confirmed for Google/GitHub sign-in. The callback is not randomly deleting the sidebar; the initiating action discards the original return context and deliberately sends the user to `/account`.

**Required repair contract:**

1. Pass the already validated `next` path into the provider form as a hidden field.
2. Read and validate it again in `oauthSignInAction` using the existing shared redirect resolver and trusted-origin policy.
3. Preserve the safe Build path and required project/workspace query state through the callback. Do not rely on a URL hash alone; fragments are not sent to the server during OAuth.
4. Keep `/account` as the default only when no safe return path was supplied.
5. Add separate Google and GitHub regression tests from `/build` and a nested Build route.
6. Reject external or malformed redirect targets. Do not weaken the open-redirect protection.

**Important boundary:** this audit proves the Supabase Google/GitHub *sign-in* return-path defect. It does not claim that a separate GitHub repository-sync or Google Drive-sync adapter was exercised. If the ownerâ€™s â€œsyncâ€ button is a distinct repository/Drive operation, trace that adapter separately before changing it.

## 4. Build entry and workspace composition

### Current route architecture

- `src/components/build/dev/DevWorkspaceShell.tsx` owns the Build sidebar, route state, global Build shell, atmosphere, boot sequence, and route transition.
- `src/components/build/dev/BuildEntry.tsx` begins with the arrival/hero state and mounts the operational workspace after the user enters the workspace or an intent/project state is present.
- `src/components/build/dev/HeroBuild.tsx` is the cinematic entry composition.
- `src/components/build/dev/DevWorkspaceHome.tsx` is the actual preview/generation workspace.
- `src/components/build/generator/GenerationMonitor.tsx` owns the Preview-mode generation form and its planning/model details.
- `src/components/build/generator/ComposerModelPicker.tsx` is the reusable model selector.
- `src/components/build/workspace/BuildWorkspaceHeader.tsx` owns the workspace facts/header strip.

### Owner-directed route decision

The `Getting Started` destination (`/build`) must become the **direct operational creation workspace**, not an extra welcome page that must be dismissed before work can begin.

- Preserve the official KNOUX arrival mark, existing atmosphere engine, and useful one-time signature transition.
- Do not remove the underlying identity or turn the arrival into a second application shell.
- Do not force a second â€œEnter workspaceâ€ click on every visit.
- Keep `New build` as the explicit project-creation/open action.
- The current `Build` sidebar destination points to `/build/pipeline`, which is verification/pipeline functionality. Rename its visible label to **Pipeline** or **Verification Pipeline** so it is not confused with the primary app-creation workspace. Preserve its route and functionality.
- Do not invent a new `/build/get-started` route merely to match the label.

## 5. Model picker and composer defect

The current two-mode implementation is inconsistent:

| Mode | Current placement | Result |
|---|---|---|
| Build | `ComposerModelPicker` is rendered before the prompt area | Selector is detached from the input controls |
| Preview | `modelPicker` is passed into `GenerationMonitor` and rendered inside the collapsed `Planning model and agent` details below the prompt | The selector is hidden below the prompt and expands the page when opened |

At 1672Ã—941, opening the details panel placed it at approximately **x=903, y=598, w=692, h=173**. The panel appears after the prompt and routing/profile controls. In the anonymous capture it reports `AUTH REQUIRED`; the actual authenticated model catalogue was not available for this audit.

**Required target: one canonical composer in both modes.**

- Keep the model picker inside the prompt composer, preferably in the composer footer/toolbar beside the selected provider and execution profile.
- The selected model and provider must remain visible without opening a separate settings panel.
- Open the model catalogue as a floating, anchored popover/command menu. It must overlay the workspace and must not push the prompt, preview, or status panels down. On screens at or below 640px, the current composerPickerPopover switches to position: relative, so it expands document flow; change this to a safe anchored overlay/drawer that does not push the composer down.
- Group actual models by provider; show official provider marks, model name, actual availability, verified context/capabilities, and sourced pricing only when those facts exist.
- Use explicit FREE / PAID / UNAVAILABLE states only when backed by the registry/provider response.
- FAST / BALANCED / DEEP / MAX should be compact, readable profile controls in the same composer.
- The current picker is disabled while planning is true, which blocks changing the next-request selection during an active run. Remove that restriction safely: changing the selected model during an active generation must affect the **next** request only. Snapshot the active request provider/model/profile/routing immutably; never mutate the in-flight request.
- Persist the selected model through the existing workspace preference/state mechanism; do not add a parallel local-only registry.
- Do not show fake models, placeholder provider logos, or invented pricing.

## 6. Visual and responsive findings

### Measured current geometry

| Capture | Measurement | Result |
|---|---|---|
| 1672Ã—941 workspace | Global sidebar width | 218px |
| 1672Ã—941 workspace | Facts strip | 1078px scroll width inside 909px visible width; 169px not visible without horizontal scroll |
| 1672Ã—941 workspace | Document | scrollWidth = clientWidth = 1672px |
| 390Ã—844 workspace | Facts strip | 901px scroll width inside 350px visible width; 551px not visible without horizontal scroll |
| 390Ã—844 workspace | Document | scrollWidth = clientWidth = 390px |
| 390Ã—844 workspace | Initial mobile mode | Preview tab is selected; Workbench/composer is behind a separate tab |

No page-level horizontal overflow was observed in these two captures. The issue is **internal information density and discoverability**, not document overflow. The mobile user initially sees the preview and must switch to Workbench to reach the prompt.

### Visual gaps against the owner reference

1. The current main workspace is predominantly violet/purple; the gold accent language from Engineering/Providers is not consistently applied.
2. The top facts strip contains many tiny metadata cells. It scrolls horizontally on desktop and mobile rather than presenting a small set of high-signal, luminous status cards.
3. The current workspace is primarily a two-pane Preview/Generation split. The owner Engineering reference has a clearer three-zone hierarchy: Preview, central creation workbench, and contextual project/status information.
4. The current no-runtime preview is honest but visually bare. Keep the real â€œNo active runtimeâ€ state; improve its composition with a refined empty-state treatment and a clear real action to connect/open a project.
5. The generation panel has a large unstructured prompt area, separate profile control, routing/provider/model boxes, and a detached planning details block. These should become one coherent composer surface.
6. The header facts are too small and numerous for the visual importance they carry. Promote only 4â€“6 high-signal cards; move secondary facts into a context drawer/details surface.
7. Mobile uses a Preview/Workbench switch. Keep the composer reachable and prominent; do not strand the creation action behind a low-discoverability tab.

### Design tokens already available

The existing global vocabulary in `src/app/globals.css` includes:

- `--bg: #08090a`
- `--surface: #101113`
- `--surface-2: #16171a`
- `--text: #f1eee8`
- `--violet: #a78bfa`
- `--vivid: #a855f7`
- `--signal-amber: #fbbf24`
- `--signal-green: #86efac`

Use the existing amber token as the warm-gold accent, with page-scoped gold tints/glows where needed. Keep violet as the KNOUX atmospheric identity. Do not globally recolor the Store or invent a second unrelated palette. Preserve the official KNOUX mark and existing logo assets.

## 7. Transitions and entry motion

Existing components:

- `BuildBootSequence.tsx`: first-entry sequence with a documented hold of approximately 1.65s and a 520ms release.
- `BuildRouteTransition.tsx`: route transition reveal begins after approximately 220ms and has an 8s recovery fallback.
- `SignatureBoot.tsx` and `signature-boot.module.css`: untracked prototype in Base; identical SHA-256 copies also exist in Providers-QA. The prototype is not currently wired into the shell.

**Direction:** refine and reuse the existing motion system. Do not add a second competing boot/transition system. Keep page-to-page movement quiet and short (roughly 180â€“260ms), preserve route state, avoid blocking overlays on every small tab change, and honor `prefers-reduced-motion`. The boot must not replay after OAuth return or on every internal navigation. Test rapid navigation, same-route hash changes, direct deep links, browser back/forward, and a slow network.

## 8. Market + Agents artwork and reference audit

The separate worktree is:

`K:\Knoux Projects\KNOuX Store\.worktrees\market-agents-integration`

Branch/HEAD:

`feat/market-agents-integration`  
`d257f028e795f270844b78dcd1a95206218c00c7`

PR #205 is open and its overall CI is failing. The desktop/tablet/mobile browser jobs explicitly fail because the visual segment suite reports:

```text
No real slug is registered for /build.
Add its data module to SEGMENT_SAMPLES so the suite covers a published route rather than an invented one.
```

The browser matrix fails because /build is absent from SEGMENT_SAMPLES; the aggregate core lint/types/build/tests checks pass, but the dead-code/dependency-graph gate also fails. The V4 exact-build visual matrix, CodeQL, and Vercel preview were reported successful, but that does not make the PR mergeable. The current Base Preview returns 404 for `/build/market` and `/build/agents`.

### Actual data inventory from the PR worktree

- 7 categories total.
- 6 featured categories: `portfolios`, `websites`, `ui-kits`, `3d`, `motion`, `knoux-first-party`.
- `dashboards` is not featured and currently has an icon; do not assume it needs a cover.
- 18 validated template records.
- 20 agent definitions.
- 8 team workflows.

### Actual image manifest

The current `public/images/market-agents/manifest.json` and generated TypeScript map contain only three image records:

1. `/images/market-agents/hero/market-hero.webp` â€” 2048Ã—1143.
2. `/images/market-agents/hero/agents-hero.webp` â€” 2048Ã—1143.
3. `/images/market-agents/categories/ui-kits.webp` â€” 800Ã—597.

There are **no agent-specific portraits and no template-specific covers** in this manifest. That explains why the UI can fall back to initials/monograms rather than showing the intended artwork.

The 46-slot count reconciles as: 2 hero images + 6 featured category covers + 18 template covers + 20 agent portraits = 46. Three are already present; **43 remain** (five featured category covers, 18 template covers, and 20 agent portraits). Do not regenerate or overwrite the three existing files.

The source seed is the authority for the exact IDs. Template IDs:

- `tpl_3d_artist_portfolio`
- `tpl_admin_console`
- `tpl_agency_website`
- `tpl_analytics_dashboard`
- `tpl_character_showcase`
- `tpl_creative_studio_portfolio`
- `tpl_crm_workspace`
- `tpl_dev_portfolio`
- `tpl_documentation_studio`
- `tpl_ecommerce_starter`
- `tpl_environment_studio`
- `tpl_interactive_hero`
- `tpl_launch_experience`
- `tpl_photographer_portfolio`
- `tpl_product_launch`
- `tpl_product_showcase_3d`
- `tpl_saas_design_system`
- `tpl_saas_launch`

Agent IDs:

- `agent_director`
- `agent_strategist`
- `agent_planner`
- `agent_researcher`
- `agent_architect`
- `agent_ux_researcher`
- `agent_ui_designer`
- `agent_brand_director`
- `agent_design_system`
- `agent_web_builder`
- `agent_frontend_engineer`
- `agent_fullstack_engineer`
- `agent_3d_art_director`
- `agent_3d_creator`
- `agent_motion_studio`
- `agent_copy_studio`
- `agent_code_reviewer`
- `agent_visual_qa`
- `agent_test_engineer`
- `agent_security_reviewer`

Five remaining featured category slugs: `portfolios`, `websites`, `3d`, `motion`, `knoux-first-party`.

### Original screenshot references

The actual directory `refwork/market-agents-shots` contains **10 PNG references**, not seven:

- `agent-profile.png`
- `agents-directory.png`
- `agents-studio.png`
- `agents-workflows.png`
- `market-catalog.png`
- `market-home.png`
- `market-library.png`
- `market-remix.png`
- `market-studio.png`
- `template-detail.png`

All ten are reference screenshots, not generated product artwork. They were not edited, moved, or overwritten.

## 9. Git and worktree preservation snapshot

| Item | Observed value |
|---|---|
| Current Base branch | `feat/engineering-golden-redesign` |
| Current HEAD | `3db6a33814fe95184cb6098e68e40f5f86df4085` |
| Local `main` | `dda6441735e33ffa87b5250b5017c86cdbea190d` |
| Fetched `origin/main` | `8106aa4d161daaceb6c49d95ef4e87783c184bf4` |
| `origin/main...HEAD` | 2 behind / 2 ahead |
| `origin/main...main` | local main 2 behind / 0 ahead |
| Stashes | none |

The latest `origin/main` has **14** Build sidebar destinations, including **Proof Lab**. The current feature branch has 13 and lacks Proof Lab. Preserve the latest-main 14-item navigation when integrating; do not overwrite it with the older 13-item array.

### Pull requests

- **PR #202 â€” Engineering golden redesign:** OPEN. Recorded checks are green on the recorded head, but its recorded base SHA is the old local main `dda6441`; current `origin/main` is `8106aa4`. Update against current main and rerun CI before treating it as merge-ready.
- **PR #205 â€” Market + Agents:** OPEN, overall CI failing. Do not merge until the browser segment registration and the remaining aggregate quality failure are resolved.

### Existing worktrees â€” preserve all

- `.worktrees/knoux-signature-transition-performance`: clean.
- `.worktrees/main-integration`: remote tracking branch is gone; three modified Store files remain (`e2e/store.spec.ts`, `StoreFront.tsx`, `store.module.css`). Preserve.
- `.worktrees/market-agents-data`: clean.
- `.worktrees/market-agents-integration`: clean at PR #205 head.
- `.worktrees/proof-lab-auth-dashboard`: clean.
- `.worktrees/routine-gate-run10`: detached, clean.
- `Providers-QA`: detached and heavily modified across Provider/Engineering code, tests, QA evidence, and untracked components. Preserve; do not absorb wholesale.
- Before this audit documentation was added, Base had 18 untracked entries (seven visual-parity evidence directories, eight engineering probe/crop scripts, two SignatureBoot prototype files, and the separately present Addendum). This audit created four new documentation files, so the current Base status has 22 untracked entries total. No tracked source files are modified. No tracked Base source modifications were reported in this snapshot.

The Base and Providers-QA copies of `SignatureBoot.tsx` have identical SHA-256 `59824A1CC755C6A359951F32454382590102FC4A6D25C0D0485EC9F0BB90D243`; their CSS copies are also identical SHA-256 `6BD64BDFB6FDE25CC506EC5F31B57990FCCA0A53D8528D0FE3E27DA1FA1D2FDC`. Preserve both worktree states until reconciliation proves where the prototype belongs.

**No reset, clean, force-push, branch deletion, stash, cherry-pick, or merge was performed.**

## 10. Relevant existing documentation

These documents were inventoried/read as historical project evidence. Their original contents remain untouched:

- `docs/visual-parity/BUILD_VISUAL_AUDIT_AND_AGENT_PROMPT.md`
- `docs/visual-parity/BUILD_RECOVERY_20261210.md`
- `docs/visual-parity/DEFECTS.md`
- `docs/visual-parity/DECISIONS.md`
- `docs/visual-parity/TOKENS.md`
- `docs/visual-parity/ROUTE_MATRIX.md`
- `docs/visual-parity/AGENT_BUILD_VISUAL_PROMPT.md`
- `docs/build/ACCEPTANCE_REPORT.md`
- `docs/build/BUILD_INTERACTION_MATRIX.md`
- `docs/BUILD_INTEGRATION_CONTRACTS.md`
- `docs/visual-system-v4.md`

Several earlier docs use older HEADs and worktree states (for example `c30fb943...`) and must not be treated as the current Git baseline. Their functional contracts remain useful. The ownerâ€™s current instruction explicitly reopens the `/build` arrival composition so it can become the direct workspace; preserve the official mark and existing atmosphere engine while changing that entry behaviour.

## 11. Implementation scope for the next phase

Primary files to inspect and update surgically:

- `src/components/build/dev/DevWorkspaceShell.tsx`
- `src/components/build/dev/BuildEntry.tsx`
- `src/components/build/dev/HeroBuild.tsx`
- `src/components/build/dev/DevWorkspaceHome.tsx`
- `src/components/build/dev/BuildWorkspaceHeader.tsx` (if present at the actual source path; otherwise the canonical workspace header component)
- `src/components/build/generator/GenerationMonitor.tsx`
- `src/components/build/generator/ComposerModelPicker.tsx`
- `src/components/build/generator/GenerationProfileRail.tsx`
- `src/components/build/generator/ModelControlsPanel.tsx`
- `src/components/build/workspace/BuildWorkspaceHeader.tsx`
- associated Build workspace/generator CSS modules
- `src/components/auth/ProviderButtons.tsx`
- `src/components/auth/LoginForm.tsx`
- `src/lib/auth/actions.ts`
- `src/app/auth/callback/route.ts`

Preserve and reuse the existing API contracts in `docs/BUILD_INTEGRATION_CONTRACTS.md`: project snapshot, canonical model discovery, router, stream/generate, verification, preview receipts, and bridge/project capabilities. Do not create a parallel mock runtime, fake project, fake provider, fake sync, fake preview, or fake generation history.

## 12. Required verification gates

1. Update the feature branch against the latest `origin/main` without losing its two unique commits or any untracked evidence; retain all 14 latest-main destinations, including Proof Lab.
2. Add Google and GitHub OAuth return-path tests, including same-origin redirect rejection.
3. Verify `/build` opens the real workspace directly; the arrival animation must not block or replace the workspace.
4. Verify model selection is in the composer in both Build and Preview modes; opening the picker does not change layout height or move the prompt.
5. Verify an in-flight generation keeps its original model/provider when the next-request selection changes.
6. Verify project/runtime/branch/provider/model statuses are based on real API responses and remain honestly unavailable when not configured.
7. Verify route transitions, boot sequence, browser back/forward, direct deep links, reload, and OAuth return. No duplicate shell, no lost state, no repeated boot.
8. Test 1672Ã—941, 1440Ã—900, 1366Ã—768, 1280Ã—800, 1024Ã—768, 768Ã—1024, 390Ã—844, 360Ã—800, and 320Ã—720. Record geometry and screenshots; test keyboard, focus, reduced motion, and no horizontal overflow.
9. Run the actual package gates: `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`, focused Playwright suites, and `npm run audit:visual-v4` on an exact build with verified server provenance.
10. Wait for GitHub CI on the exact PR head and latest base. Do not call a Vercel Preview a production deployment.

## 13. Evidence captured in this audit

Evidence directory (outside the Git repository):

`K:\Knoux Projects\KNOuX Store\refwork\build-experience-audit-20261212\current`

Key screenshots:

| Evidence | SHA-256 |
|---|---|
| `workspace-stable-1672x941.png` | `EAC49C43C0A1CC5A4E14D0D421B6E395C4AE2F0163979D35310C16991F6CD57E` |
| `workspace-model-picker-1672x941.png` | `AC03D574AD8E53E878C988637695195D1E6731EF77B81ED3992759F93A5F895B` |
| `workspace-stable-390x844.png` | `3FC8E33C1D3622E03A19118B4511256E807AD46587F38F61AA4F12B741677A27` |
| `build_engineering.png` | `F84DB41E36AD16812AAC3BE68942486A15F7F50748946AA378D08E3D444B028C` |
| `build_providers.png` | `F22E2BFA06B7DB789B070C57950BE591BC839848EA88C0B8A5584DDFB0F4153F` |

Owner Engineering reference:

`K:\Knoux Projects\KNOuX Store\refwork\engineering-stage\engineering-workspace-owner-reference.png`  
SHA-256: `AAD7687373FDE94A98637C4B1DCA6A5B7283473A033A50A47EF9FBC9656C2CAD`

Provider visual reference capture:

`K:\Knoux Projects\KNOuX Store\refwork\providers-stage\after-1672x941.png`  
SHA-256: `D6FA8483F020622FE425B63FC3812DEA5C7584D387B59968FDBAAD3E5C031209`

No source code, reference original, branch, or existing worktree was modified during this audit. The only new repository files are this audit, the visual-generation brief, the asset-intake manifest, and the audit index; browser screenshots and future image intake remain under `refwork`.

## 14. Phase boundary

**Completed:** live route inspection, source-level OAuth diagnosis, source-level model-picker diagnosis, desktop/mobile geometry capture, current-main/branch/worktree inspection, PR status review, original reference inventory, Market + Agents image manifest reconciliation, and documentation.

**Not performed:** code repair, OAuth provider login, real Google/GitHub repository sync, model generation, project creation, production deployment, PR merge, or deletion/cleanup.

The final execution prompt is intentionally deferred until the owner supplies the new gold-accented artwork. At that point, every received image must be inspected, assigned to its exact registry ID, hashed, copied to its final asset path, added to the authoritative manifest, and verified in the real UI before the implementation prompt is finalized.




## 15. Supplemental cross-check — second Preview, actual sync actions, and artwork wiring

A second live Preview was discovered and inspected. This corrects any interpretation that Market and Agents do not exist anywhere locally.

### Two separate local Preview servers

| Preview | Listener | `/build` | `/build/market` | `/build/agents` | Interpretation |
|---|---:|---:|---:|---:|---|
| `http://127.0.0.1:3000` | PID 14720 | 200 | 404 | 404 | Base feature Preview; no Market/Agents integration |
| `http://127.0.0.1:3400` | PID 7256 | 200 | 200 | 200 | Separate Market + Agents Preview; 16 sidebar destinations |

Both are `node.exe next start` processes and were left running. The 3400 worktree contains a `.next-mkt/BUILD_ID` (`fuPFjyup3ZDWAUrAHJDWx`) and `next.config.mjs` supports `NEXT_DIST_DIR`; the process environment/build SHA was not independently attested. Do not treat either Preview as production or kill either listener.

Additional 3400 routes verified HTTP 200:

- `/build/market/catalog`
- `/build/market/library`
- `/build/market/studio`
- `/build/market/remix`
- `/build/agents/studio`
- `/build/agents/workflows`

The 3400 sidebar contains 16 destinations: the 14 latest-main destinations (including Proof Lab) plus Market and Agents. This is the correct integrated navigation count for that branch.

### Market + Agents data exists; the visual artwork is what is missing

The 3400 Market home reports 18 templates, 7 categories, 20 agents, and 8 workflows. The Catalog route reports **18 of 18** first-party templates. The Market home intentionally shows only four featured templates; the full 18 are in the Catalog route. Therefore “no templates” is not an accurate description of the registry data. The real defect is the missing cover artwork and the way the cards fall back visually.

The 3400 Agents directory reports 20 agents, 8 workflows, 163 capabilities, and 10 approval gates. Agent Studio and Workflow pages render the actual definitions/graphs, but state honestly that the orchestration runtime is not connected; they do not claim that agents execute.

Other honest blockers observed:

- My Library reports 0 owned assets because no marketplace account/ownership service is connected.
- Creator Studio reports that its authoring/persistence runtime is not connected; write actions remain disabled.
- Remix Lab lists the 18 registered remixable packages but the editor/runtime remains read-only.
- Agent execution remains blocked until an orchestration runtime is connected.

### Exact artwork rendering defect

- Market homepage obtains template artwork through `templateAsset(template.slug)` and renders it through `Artwork`.
- Catalog cards use the same `Artwork` component and `templateAsset` lookup.
- Agent cards obtain artwork through `agentAsset(agent.slug)` and render through `Artwork`.
- `Artwork` deliberately falls back to a registry monogram when the asset lookup returns null. This is why the live cards show `K3`, `KA`, and other initials; they are not failed image loads. The 20 agent and 18 template artwork entries are absent from the current manifest.
- Market category tiles are currently icon-only: `MarketHomePage` renders `CATEGORY_ICONS` and does not call the existing `categoryAsset(category.slug)` function. Even the existing `ui-kits.webp` category image is not rendered in that tile row. Adding the five missing category files alone will not change the UI; the category card must also be wired to `categoryAsset` and the shared `Artwork` presentation.
- The Market home hero and Agents hero are already rendered from the two existing hero assets. Preserve them.

The image brief and asset manifest must therefore require **both** asset creation and actual UI wiring. Do not merely copy 43 files and declare artwork complete.

### GitHub and Google actions — distinct flows

The additional source trace in the preserved addendum distinguishes four operations:

1. **Google/GitHub account sign-in:** the confirmed `oauthSignInAction` hardcodes `next=/account` and the provider form drops the original `next`. This is the source-confirmed Build return-path bug described in Section 3.
2. **Build GitHub repository import:** `ProjectLauncher.tsx` resolves public repository metadata through the existing GitHub API. Private repository listing requires the configured server token and operator allowlist. Import requires a reachable trusted bridge, project-import capability, an unused destination, and explicit approval. The separate `CONNECT GITHUB` action is disabled because per-user GitHub OAuth and a secure token vault are not configured. Do not claim this is a working account sync.
3. **Growth Google OAuth:** the Google connector supports Google Ads, Analytics, Business, Search Console, and YouTube capabilities. Its callback deliberately returns to `/command/connections?oauth=...`. It is not Google Drive sync and is not a Build-specific connector. Do not conflate it with Build sign-in.
4. **Provider model synchronization:** `ProviderProfileView.tsx` exposes “Synchronize models” and calls `api.syncModels(providerId)`. This is model-catalog discovery, not repository sync; it should stay on the current Provider route and report actual discovery results.

The exact owner-reported “sync with GitHub or Google” button still needs to be mapped to one of these concrete controls in a real authenticated session. Record its visible label, route, provider/action ID, request, response, redirect chain, and final pathname before modifying that specific flow.

### Supplemental PR and evidence note

- PR #205 browser jobs fail because `/build` is absent from `SEGMENT_SAMPLES` (“No real slug is registered for /build”). Its aggregate core quality checks passed, but the dead-code/dependency-graph gate also failed. The PR is still not merge-ready.
- PR #202 latest observed workflow run `48953338885` passed all six jobs, but its recorded base SHA is stale. Update/revalidate against current `origin/main`.
- A separate `KNOUX_BUILD_WORKSPACE_AUDIT_ADDENDUM_20261212.md` was found in the working tree during this investigation. It contains the independent second-Preview and OAuth-flow trace. It was read and preserved; it was not created or modified by this audit pass.
- The pre-documentation Base snapshot had 18 untracked entries including the separately present Addendum; after this audit created four documentation files, the current total is 22. Do not delete or absorb the Addendum without owner review.

Additional 3400 screenshots:

- `refwork/build-experience-audit-20261212/market-agents-3400/build_market.png` — SHA-256 `F21D783F91AFD5157C621A858D72683D32A99744E648F20AA78E7A63654EF6A6`.
- `refwork/build-experience-audit-20261212/market-agents-3400/build_agents.png` — SHA-256 `033D4D7223E81B548DFFCAC494084851C60811CFDFF85341CD3F37E18B79D2D2`.





### Vercel Preview access caveat

The PR #205 Vercel Preview check is green, but an unauthenticated HTTP request to the Preview URL returns a 200 response whose final URL is the Vercel SSO login flow. That 200 is not proof that the application route was visually accessible. The local 3400 Preview was used for the Market/Agents browser inspection; its exact source SHA still needs process/build provenance before it can be treated as an acceptance artifact.
