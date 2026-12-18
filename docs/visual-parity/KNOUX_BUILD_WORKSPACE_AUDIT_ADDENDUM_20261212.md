# KNOUX Build Workspace â€” Forensic Audit Addendum
**Date:** 2026-12-12  
**Purpose:** Correct and extend the existing `KNOUX_BUILD_WORKSPACE_FORENSIC_AUDIT_20261212.md` using a fresh device inspection, source tracing, a non-pruning Git fetch, and live GitHub PR/CI reads.  
**Phase:** Audit and design specification only. No application source, branch, PR, deployment, database, or provider configuration was modified.

## 1. Fresh environment and repository proof

- Repository: `K:\Knoux Projects\KNOuX Store\Base`
- Current branch: `feat/engineering-golden-redesign`
- Current HEAD: `3db6a33814fe95184cb6098e68e40f5f86df4085`
- Freshly fetched `origin/main`: `8106aa4d161daaceb6c49d95ef4e87783c184bf4`
- Local `main`: `dda6441735e33ffa87b5250b5017c86cdbea190d`
- `origin/main...HEAD`: 2 behind / 2 ahead.
- `origin/main...main`: local main 2 behind / 0 ahead.
- `git fetch origin` was run without `--prune`; no branch/worktree switch or destructive Git command was run.
- Preview checks: `http://localhost:3000/build/providers` returned HTTP 200; `http://localhost:3400/build/providers` returned HTTP 200.
- Listener ownership observed: port 3000 -> PID 14720; port 3400 -> PID 7256. Neither process was stopped or restarted.
- Stashes: none.
- Base worktree has 18 untracked entries at this inspection: the existing audit document, seven QA evidence directories, eight engineering probe/crop scripts, and two SignatureBoot prototype files. They remain untouched.
- Seven additional worktrees remain registered beside Base: signature-transition-performance, main-integration, market-agents-data, market-agents-integration, proof-lab-auth-dashboard, routine-gate-run10 (detached), and Providers-QA (detached). Do not delete or repurpose them.
- Local feature branch navigation has 13 entries; fresh `origin/main` has 14, including Proof Lab. Any future integration must preserve the 14-entry main navigation and its active-route logic.

## 2. OAuth sign-in versus repository/provider synchronization â€” do not conflate them

### 2.1 Confirmed sign-in return-path defect

Source inspection confirms:
- `src/app/login/page.tsx` resolves `searchParams.next` through the shared same-origin redirect resolver and passes the safe path to `LoginForm`.
- `src/components/auth/LoginForm.tsx` receives `next`, and its credentials form includes a hidden `next` field.
- `src/components/auth/ProviderButtons.tsx` does not receive or submit `next`; its separate provider form submits only `provider`.
- `src/lib/auth/actions.ts::oauthSignInAction` hardcodes the Supabase OAuth callback destination as `/auth/callback?next=/account`.
- `src/app/auth/callback/route.ts` correctly applies `resolveRedirect` and trusted-origin checks, then redirects to the validated callback destination.
- `/account` is outside the Build workspace shell.

Therefore Google/GitHub *account sign-in initiated from the login page* loses the originating Build destination in the provider action. The callback's open-redirect validation should be preserved; the repair belongs in safe propagation of the already validated destination through ProviderButtons and the server action.

### 2.2 Separate Build GitHub project-import path

`src/components/build/dev/ProjectLauncher.tsx` is a different flow:
- Public repository metadata can be resolved through the existing GitHub metadata API.
- Listing private/user repositories requires the configured server token and operator allowlist.
- Import requires a reachable trusted bridge with project-import capability, an unused destination, and explicit approval.
- The separate `CONNECT GITHUB` action is visibly disabled; the component explicitly says per-user GitHub OAuth and its secure token vault are not configured.

This is not the same OAuth sign-in action above. Do not claim Build has a working per-user GitHub repository connection or sync until that separate integration is implemented and exercised.

### 2.3 Google connector callback is a third, separate flow

The repository's Growth connector OAuth supports Google (and Meta), not GitHub, through:
- `src/app/api/growth/oauth/[provider]/start/route.ts`
- `src/app/api/growth/oauth/[provider]/callback/route.ts`
- `src/lib/growth/connectors/durable-oauth.ts`

The callback deliberately redirects to `/command/connections?oauth=...`, which is outside Build. That flow is for Growth connections and must not be confused with Build sign-in or Google Drive project sync.

A repository search did not find a Google Drive sync implementation under the Build application. This is a verified search result, not proof that no such capability exists elsewhere in the wider product. The owner's exact reported â€œSync with Googleâ€ click still needs to be mapped to its actual button/component and callback before a fix is chosen.

### 2.4 Provider model synchronization

`src/components/build/providers/ProviderProfileView.tsx` exposes â€œSynchronize modelsâ€; its handler delegates to the ProviderStage model-discovery action. This is provider model-catalog synchronization, not repository synchronization. It must remain on the current Build route and report actual discovery results. Do not redirect the user to a generic Home page after this action.

**Required future reproduction:** record the exact Build URL, button label, provider ID, request URL/method, response status, redirect chain, and final pathname for both the GitHub and Google actions the owner uses. Add browser tests that assert pathname, Build shell visibility, active sidebar item, project reference, and workspace state before/after each operation.

## 3. Getting Started / Build entry â€” source-confirmed architecture defect

- `src/app/build/page.tsx` renders `BuildEntry`.
- `src/components/build/dev/BuildEntry.tsx` starts with `HeroBuild`; the real `DevWorkspaceHome` is dynamically mounted only after a user enters, an intent/project reference exists, or the URL hash is `#workspace`.
- `src/components/build/dev/DevWorkspaceShell.tsx` labels `/build` as â€œGetting Startedâ€; â€œBuildâ€ currently points to `/build/pipeline`, which is verification/pipeline functionality.
- `src/app/build/layout.tsx` arms a boot overlay for a fresh `/build` arrival. The one-time session behavior exists, but it does not solve the extra entry gate itself.
- There is no dedicated `/build/get-started` route; previous HTTP 404 for that path is expected, not a missing page to create.

**Owner-directed target:** make `/build` land directly in the operational creation workspace and live preview experience. Preserve the official KNOUX arrival mark, existing atmosphere engine, and one-time signature identity; do not force an additional â€œEnter workspaceâ€ click. Rename the current sidebar â€œBuildâ€ label to â€œPipelineâ€ (or â€œVerification Pipelineâ€) without changing its route or functionality. Keep â€œNew buildâ€ as the explicit create/open-project action.

## 4. Model selection â€” additional confirmed defects

### Build mode
- `DevWorkspaceHome.tsx` renders `ComposerModelPicker` above the main prompt textarea, not as part of one unified composer.
- The generation profile rail and ModelControlsPanel are separate controls beneath the prompt.
- `ComposerModelPicker` is passed `disabled={planning}`; generation profile, build-mode and other controls are also disabled while planning.

### Preview mode
- `GenerationMonitor.tsx` renders the prompt textarea first.
- The model picker is inside a collapsed `<details className={styles.intelligenceInspector}>` titled â€œPlanning model and agentâ€, below the prompt and facts strip.
- The model picker is therefore hidden below the prompt and detached from the primary request composer.

### Responsive defect
- `generator.module.css` changes `.composerPickerPopover` to `position: relative` under 640px. Opening it becomes part of document flow and expands/pushes the composer rather than remaining an anchored overlay.

### Required target
- One canonical composer component and one model-picker placement in Build and Preview.
- Model, provider, and execution profile remain visible inside the prompt composer.
- Searchable provider-grouped model menu opens as an anchored overlay; it must not push the page or prompt down on desktop or mobile.
- Model changes during an in-flight generation must be allowed for the **next request only**. The active request must retain an immutable snapshot of its original provider, model, profile, and routing selection. Never mutate the in-flight request.
- Persist the next-request selection through the existing workspace preference/state mechanism.
- Show only actual registry/provider results and verified metadata; never fabricate model names, provider logos, availability, pricing, free tiers, or context windows.

## 5. Preview / workspace composition

- Preview mode has separate Preview / Workbench compact tabs, with Preview selected by default. The composer is inside Workbench, making the creation action less discoverable on a mobile-first entry.
- The current workspace header renders ten facts (environment, project, framework, branch, HEAD, working tree, runtime, Senshial, routing, config) in a horizontal strip. Existing measurements report a 1078px strip in a 909px visible region at 1672x941 and a 901px strip in a 350px region at 390x844.
- Document width did not overflow in the previous captures; the issue is internal horizontal information density and discoverability.
- Anonymous Preview correctly reports no connected project, no branch, unmeasured host, no active runtime, and unavailable model routing. These must remain truthful. Improve the empty-state visual hierarchy without inventing a live preview, project, runtime, or generation.
- Target hierarchy: a strong central creation composer, real live-preview stage, compact high-signal status cards (4â€“6 maximum), and secondary diagnostics in a contextual inspector. Preserve all actual controls and truthful blocked states.

## 6. Visual identity and transition system

Use the existing Engineering owner reference and Providers visual capture as the gold-accent authority. Keep the KNOUX violet atmosphere; use the existing `--signal-amber: #fbbf24` / amber token as a deliberate gold signal for active status, selection, focus, and premium status cards. Do not globally recolor the Store or replace the official KNOUX mark.

Reference evidence:
- Engineering owner reference: `K:\Knoux Projects\KNOuX Store\refwork\engineering-stage\engineering-workspace-owner-reference.png` â€” SHA-256 `AAD7687373FDE94A98637C4B1DCA6A5B7283473A033A50A47EF9FBC9656C2CAD`.
- Providers capture: `K:\Knoux Projects\KNOuX Store\refwork\providers-stage\after-1672x941.png` â€” SHA-256 `D6FA8483F020622FE425B63FC3812DEA5C7584D387B59968FDBAAD3E5C031209`.
- Current workspace capture: `K:\Knoux Projects\KNOuX Store\refwork\build-experience-audit-20261212\current\workspace-stable-1672x941.png` â€” SHA-256 `EAC49C43C0A1CC5A4E14D0D421B6E395C4AE2F0163979D35310C16991F6CD57E`.
- Model-picker capture: `K:\Knoux Projects\KNOuX Store\refwork\build-experience-audit-20261212\current\workspace-model-picker-1672x941.png` â€” SHA-256 `AC03D574AD8E53E878C988637695195D1E6731EF77B81ED3992759F93A5F895B`.

Existing motion system:
- `BuildBootSequence`: first-entry hold around 1.65s plus 520ms release.
- `BuildRouteTransition`: reveal begins around 220ms with an 8s recovery fallback.
- `SignatureBoot.tsx` and its CSS are untracked in Base and duplicated byte-for-byte in Providers-QA (hashes recorded in the primary audit). They are not wired into the shell.
- Reuse/refine one motion system. Do not stack a second boot system. Route transitions should be quiet, short (about 180â€“260ms), non-blocking, preserve workspace state, and honor reduced motion. The boot must not replay after OAuth return or ordinary navigation.

## 7. Market + Agents references and PR reality

- `K:\Knoux Projects\KNOuX Store\refwork\market-agents-shots` contains **10** original PNG references, not seven: agent-profile, agents-directory, agents-studio, agents-workflows, market-catalog, market-home, market-library, market-remix, market-studio, template-detail. They are reference screenshots, not product artwork; preserve them unchanged.
- PR #205 is OPEN, head `d257f028e795f270844b78dcd1a95206218c00c7`, base `8106aa4d161daaceb6c49d95ef4e87783c184bf4`. Live GitHub workflow run 48993107313 concluded FAILURE. V4 exact-build visual matrix and CodeQL passed; desktop, tablet, and mobile browser jobs failed; aggregate lint/types/build/tests passed but dead-code/dependency-graph step failed. PR is not merge-ready.
- PR #202 is OPEN, head `3db6a33814fe95184cb6098e68e40f5f86df4085`, but its recorded base SHA is stale local main `dda6441735e33ffa87b5250b5017c86cdbea190d`, not current `origin/main` `8106aa4d161daaceb6c49d95ef4e87783c184bf4`. Its latest observed workflow run 48953338885 succeeded across all six jobs, but the PR must be updated/revalidated against current main before merge.
- PR #205 claims seven approved references in its description; the actual local owner reference folder has ten files. Resolve the authority/count discrepancy against the owner-approved reference manifest; do not silently discard three references.
- Existing PR #205 branch asset manifest has three of 46 artwork records (two hero images plus ui-kits category); it has no agent portraits and no template-specific covers. The remaining 43 records are five featured category covers, 18 template covers, and 20 agent portraits. Do not regenerate or overwrite the three existing assets.
- Do not merge either PR as part of this audit. The Market + Agents integration remains a separate track and must not be mixed into the Build workspace/OAuth repair.

## 8. Implementation allowlist and acceptance contract

Primary Build/auth files to inspect and change only when implementation is authorized:
- `src/app/build/page.tsx`, `src/app/build/layout.tsx`
- `src/components/build/dev/BuildEntry.tsx`, `BuildEntryGate.tsx`, `DevWorkspaceShell.tsx`, `DevWorkspaceHome.tsx`, `BuildBootSequence.tsx`, `BuildRouteTransition.tsx`, `ProjectLauncher.tsx`
- `src/components/build/generator/GenerationMonitor.tsx`, `ComposerModelPicker.tsx`, `GenerationProfileRail.tsx`, `ModelControlsPanel.tsx`, `generator.module.css`
- `src/components/build/workspace/BuildWorkspaceHeader.tsx`, `build-os.css`
- `src/components/auth/LoginForm.tsx`, `ProviderButtons.tsx`, `src/lib/auth/actions.ts`, `src/app/auth/callback/route.ts`
- the exact provider/sync component and route discovered by reproducing the owner's reported Google/GitHub action.

Acceptance tests:
1. Google and GitHub sign-in initiated from `/build` and nested Build routes returns to the exact safe Build URL, with active sidebar item and project/workspace context preserved. Malformed/external `next` values remain rejected.
2. Reproduce and test the exact GitHub and Google sync actions separately; assert no unexpected redirect to Home or any route outside Build, unless that is the explicit destination of a distinct product flow.
3. `/build` opens the operational creation workspace without a second entry click; the official arrival identity remains available once, not as a blocking repeat gate.
4. All 14 current-main sidebar destinations remain present, including Proof Lab; active states remain correct for nested routes.
5. Build and Preview use the same composer/model picker. Picker stays usable during generation to change the next request only; in-flight request metadata remains unchanged.
6. Model menu overlays without changing composer or page geometry at desktop/tablet/mobile.
7. Preview empty state remains honest and premium; no fake runtime, project, deployment, sync, or generated artifact.
8. Test direct deep links, reload, back/forward, OAuth return, repeated route changes, slow network, RTL/LTR, reduced motion, keyboard/focus, and 1672x941 / 1440x900 / 1366x768 / 1280x800 / 1024x768 / 768x1024 / 390x844 / 360x800 / 320x720.
9. Run actual project gates: `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`, focused Playwright flows, and exact-build visual/server-provenance verification.
10. Preserve all worktrees, branches, untracked evidence, references, and existing PRs. Do not switch branches, reset, clean, stash, delete, or merge during the audit/design phase.

## 9. Phase status and explicit non-claims

**Verified in this addendum:** fresh local Git state after non-pruning fetch; two live Preview HTTP responses; current local branch and worktree inventory; source-level OAuth sign-in defect; separate GitHub project import gating; Growth Google OAuth callback destination; Build entry architecture; both model-picker placements and planning-time disablement; responsive popover flow behavior; live PR metadata and workflow job results; exact 10-file Market + Agents reference inventory; reference/evidence hashes.

**Not yet verified:** a live authenticated Google/GitHub sign-in; the owner's exact provider sync click and redirect chain; authenticated provider model discovery; immutable in-flight request behavior under a changed next-request model; visual comparison by a fresh authenticated browser session; any code repair; any PR update/merge; production deployment.

**No application source files were changed. No PR was merged. No production deployment or account/provider configuration was changed.**

## 10. Cross-document reconciliation and authority

The following existing documents were also read during this continuation:
- `docs/visual-parity/DECISIONS.md`
- `docs/visual-parity/DEFECTS.md`
- `docs/visual-parity/TOKENS.md`
- `docs/visual-parity/ROUTE_MATRIX.md`
- `docs/visual-parity/BUILD_VISUAL_AUDIT_AND_AGENT_PROMPT.md`
- `docs/visual-parity/AGENT_BUILD_VISUAL_PROMPT.md`
- `docs/visual-parity/BUILD_RECOVERY_20261210.md`
- `docs/build/ACCEPTANCE_REPORT.md`
- `docs/build/BUILD_INTERACTION_MATRIX.md`
- `docs/BUILD_INTEGRATION_CONTRACTS.md`
- the current audit index, visual-generation brief, and asset-intake JSON.

Reconciliation rules:
1. Several earlier documents have stale Git baselines (for example `c30fb943...`, `ff0ee596...`, and older `main`/PR states). Their design constraints and interaction contracts remain useful, but none is current Git authority. The fresh fetched SHA in Section 1 is authoritative for this addendum.
2. `DECISIONS.md` marks the old `/build` arrival as protected. The owner's explicit 2026-12-12 request reopens the **entry behavior and workspace composition** so `/build` becomes the direct creation workspace. Preserve the canonical KNOUX mark, atmosphere, and one-time signature identity; do not preserve the obsolete extra-click gate as a mandatory first screen.
3. Older SignatureBoot prompts describe a standalone component/boot experience. They are not permission to add a second competing boot overlay or to replace the creation workspace. Existing untracked SignatureBoot files are preserved but remain unwired pending a deliberate design decision.
4. `BUILD_INTERACTION_MATRIX.md` and `BUILD_INTEGRATION_CONTRACTS.md` are the functional authority for real controls, adapters, API contracts, permissions, and honest blocked states. Preserve these contracts; do not add mock providers, fake sync, fake project state, fake runtime, or fake generation receipts.
5. `ROUTE_MATRIX.md` is a reference mapping inventory, not proof of visual parity. Its `NOT_ASSESSED` statuses must not be rewritten as PASS without fresh exact-build captures and measured comparison.
6. The previous evidence manifest explicitly states `buildShaAttested: false`, and its browser session was anonymous. Those screenshots are useful diagnostic baselines, but they do not prove the loaded server binary corresponds to the current Git HEAD or that authenticated model discovery works.
7. The prepared incoming asset root `K:\Knoux Projects\KNOuX Store\refwork\build-visual-assets-20261212\incoming\` currently contains the four expected empty subfolders (`workspace`, `market-categories`, `template-covers`, `agent-portraits`) and no image files. No owner-generated image has been received yet.

The visual-generation brief and asset-intake manifest remain the authority for future image creation and mapping. The optional Build empty-preview artwork is not required to implement a premium workspace; the real layout, status cards, composer, preview, and controls must be built in React/CSS from live data.

