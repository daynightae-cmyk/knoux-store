# OWNER OVERRIDE 2026-12-14 — SINGLE UNIFIED BUILD WORKSPACE

Before executing or continuing this older handoff, read and obey this newer owner directive:
K:Knoux Projects	he last refBUILD_WORKSPACE_SINGLE_SURFACE_DIRECTIVE_20261214.md

The new directive supersedes the older two-screen scope wherever they conflict. The Build landing and Workspace/Engineering experiences must be consolidated into ONE canonical workspace. Retire the duplicate page UI only after migrating unique functionality. Keep prompt, Agent/Model/Profile, Preview, Code, Activity, Logs, Output and real Progress together. No outer page scroll. Agent picker opens upward. Use both exact owner PNG references named in the directive. Continue all other applicable overnight Workspace tasks in the master file:
K:Knoux Projects	he last refOVERNIGHT_WORKSPACE_REFERENCE_PARITY_20261214.md

Preserve existing work and all Git safety rules. This is an owner scope override, not permission to reset, clean, overwrite unrelated files, or bypass CI/branch protection.

---
# KNOUX STORE — OVERNIGHT EXECUTION HANDOFF
Date: 2026-12-13
Repository: K:\Knoux Projects\KNOuX Store\Base
Current branch: feat/engineering-golden-redesign
Observed HEAD at handoff: 8fbde09209a3fb7da9682837ba724b9db17ea3cd
Live preview: http://127.0.0.1:3400/build#workspace
Preview process is already running. DO NOT stop it or take port 3400.

## MISSION — EXECUTE, DO NOT JUST PLAN
Continue the existing KNOUX Build implementation first, then deliver TWO additional premium screens in sequence:
1. KNOUX Agents — Agent Studio: /build/agents/studio
2. KNOUX Market — Creator Studio: /build/market/studio

These are the two selected sections. Do not ask the owner to choose another pair. Do not wait for another message. Work autonomously through all phases and report only evidence-backed results.

## NON-NEGOTIABLE PRESERVATION / GIT FORENSICS
The root worktree already contains substantial unique uncommitted work. At handoff, git status showed modified:
- references/KNOuX_VISUAL_REFERENCE_MASTER_MAP.md
- references/owner-curation-20261124/REFERENCE_PAGE_MAP.md
- src/components/build/dev/DevWorkspaceHome.tsx
- src/components/build/dev/DevWorkspaceShell.tsx
- src/components/build/workspace/KnouxBuildWorkspace.tsx
- src/components/build/workspace/MarketplaceControls.tsx
- src/components/build/workspace/WorkspaceCanvas.tsx
- src/lib/build/workspace-state.ts

It also contains many untracked QA/reference folders, including qa/visual-parity/*, public/qa-capture/, references/owner-curation-20261213/, plus the new KCoreBoot, KTraceTransition, IntelligenceStrip and KFluxFrame files/CSS. Treat ALL of these as potentially valuable unique work. Inspect them and preserve them. Do not reset, checkout, clean, stash, overwrite, delete, cherry-pick blindly, or recreate existing work.

Other existing worktrees were observed:
- .worktrees/free-ai-universe-isolated
- .worktrees/knoux-signature-transition-performance
- .worktrees/main-integration (HEAD 4dfa8da7c7bf4e886051fe5c60fc83faba09efa5)
- .worktrees/market-agents-data
- .worktrees/market-agents-integration
- .worktrees/proof-lab-auth-dashboard
- .worktrees/routine-gate-run10
- Providers-QA
Do not modify, merge, delete, or repurpose any of them. In particular, protect main-integration and the market/agents data/integration worktrees. Inspect their status only if needed; never assume clean.

The current root branch tracks origin/feat/engineering-golden-redesign. Do not assume it equals origin/main. Do not merge origin/main or any other branch as a reflex. Record current HEAD, upstream, all statuses and diff before editing. No destructive Git commands. No cleanup of artifacts. No commit/push/PR/merge until owner has reviewed evidence and explicitly approves.

## PHASE 1 — FINISH BUILD FIRST
The running preview at http://127.0.0.1:3400/build#workspace was confirmed HTTP 200 from the root worktree. Keep this process alive.
Start by inspecting the actual current UI in a browser and capture before/after screenshots. Do not infer from source alone.
Finish the current work already in progress:
- K-FLUX Frame: KFluxFrame.tsx + CSS, integrated around PreviewSurface.
- Intelligence Strip: provider/model/effort/agent/skills/connectors, integrated above GenerationMonitor.
- K-TRACE route transition and K-CORE boot sequence, preserving visible workspace and reduced-motion support.
- MarketplaceControls integration: inspect JSX carefully for duplicate/nested rendering, invalid markup, CSS collisions, duplicate API fetches, and layout regressions. Render the control exactly once in the correct surface. Never invent endpoints or response shapes.
- Preserve the established KNOUX visual identity and existing working features.
Required Build route: /build#workspace (not /build/pipeline). Keep these routes distinct.
Verify that the composer, preview, provider/model/effort controls, generation monitor, transitions, and navigation work. Ensure the workspace is not hidden by an opaque overlay and the main page does not gain unwanted global scrolling.
Fix runtime/console/network errors before proceeding.

## PHASE 2 — SCREEN 1: KNOUX AGENTS / AGENT STUDIO
Route: /build/agents/studio
Existing source entry: src/app/build/agents/studio/page.tsx
Existing shared implementation: src/components/market-agents/* and src/lib/market-agents/catalog.
The current page openly states that an orchestration runtime is not connected and disables Create agent. Do not hide this limitation or fake an execution runtime.
Create a premium, high-density KNOUX Agent Command Center:
- Strong page identity and clear Agent Studio masthead.
- Top operational strip with real registry counts (agents, workflows, nodes, approval gates, handoff contracts, declared tools); derive every value from actual catalog records.
- Three-zone workspace: agent roster/navigation, central workflow/orchestration canvas, contextual inspector for the selected agent/workflow.
- Show real missions, capabilities, provider requirements, permissions, budgets, approval policies, allowlists and typed handoff contracts from the registry.
- Workflow graph must reflect actual DAG definitions and node relationships. If a visual graph is not supported by current data, show a truthful structured workflow view rather than inventing edges.
- Functional search/filter/category/selection, inspect actions, navigation and workflow switching. Every visible interactive control must have a real handler.
- Show run/deploy controls only when a real execution API/runtime exists and is verified. Otherwise show a precise, non-misleading blocked state with the exact missing dependency and keep unsafe execution disabled.
- No fake runs, fake activity, synthetic agents, hard-coded performance numbers, simulated success, or placeholder API calls.
- Make responsive behavior intentional and preserve the KNOUX dark cosmic/violet identity with restrained gold/amber signal accents, luminous borders, strong depth and premium typography.

## PHASE 3 — SCREEN 2: KNOUX MARKET / CREATOR STUDIO
Route: /build/market/studio
Existing source entry: src/app/build/market/studio/page.tsx
Existing workbench: src/components/market-agents/market/studio-workbench and the shared market components.
The current page states that authoring persistence/export runtime is not connected and write actions are disabled. Inspect the real registry and every existing API before deciding what can be enabled.
Create a premium Creator Workbench:
- Three-zone professional layout: package/template navigator, central live composition/preview canvas, contextual properties/customization inspector.
- Top toolbar with selected package, real registry/license/version state, preview mode, and honest save/export status.
- Use actual catalog templates, their art assets, technologies, frameworks, license, entry point and declared customization slots.
- Real interactions: select package, inspect details, change supported local preview/customization values, switch preview modes, reset changes, and navigate to Remix Lab / Catalog / My Library where implemented.
- Any transient, unsaved edits must be explicitly labelled as local preview state; never imply persistence.
- Enable save/export/publish only if a real authenticated storage/build/publish contract is present and verified end-to-end. Otherwise disable it with a clear explanation; do not create fake endpoints, mock payloads, or false success to make the UI look functional.
- Preserve actual licensing and remix restrictions. Never imply a package is downloadable, purchasable, or user-owned unless the registry/service proves it.
- Maintain the same premium KNOUX design language, but give this screen a distinctive creative-workbench composition rather than copying the Agents screen.

## DESIGN / ENGINEERING QUALITY BAR
- Follow the reference map and current visual references under references/ and qa/visual-parity/. Read them; do not replace the official KNOUX mark or invent a new logo.
- Avoid generic dashboard-card grids. Use clear hierarchy, strong shell, intentional negative space, rich layered surfaces, crisp typography, and restrained neon/gold signal effects.
- No full-screen opaque loading veil or tiny centered legacy loader. Keep content visible during transitions.
- No global page scroll if the existing shell is designed as a fixed viewport; use deliberate internal scrolling only where necessary.
- No duplicated sections, nested duplicate controls, dead buttons, fake APIs, hard-coded pretend data, or "success" toast without a real successful operation.
- Keep keyboard access, focus states, semantic labels, reduced motion, contrast, and mobile/tablet responsive behavior.
- Avoid broad refactors and unrelated scope. Reuse current architecture/components where sound. No new project, clone, worktree, branch, or dependency unless essential and justified.

## CONTINUOUS EXECUTION — DO NOT STOP AFTER PLANNING
Work in this exact order:
A. Inspect preview + Git + references + current Build diff.
B. Finish and verify Build.
C. Implement and verify Agents Studio.
D. Implement and verify Market Creator Studio.
E. Run final integrated regression on all three routes.

Do not send a plan and stop. Do not ask the owner for routine decisions. Make reasonable design decisions within this brief and continue.
If one operation is blocked, record the precise blocker, keep working on independent tasks, and return to it later. If an API/runtime is genuinely absent, do not fabricate it; complete all valid UI and real client-side behavior, document the limitation, and continue to the next screen.

## REQUIRED VERIFICATION AND EVIDENCE
For each of the three routes, capture before/after screenshots at desktop and a narrow mobile viewport. Test navigation and every visible control. Inspect browser console, failed network requests, runtime logs, and responsive overflow.
Run the repository's actual scripts, with exit codes:
- npm run lint
- npm run typecheck
- npm test
- npm run build
- npm run audit:css-integrity
- npm run test:e2e where the existing suite/environment supports it
Fix failures caused by your changes. Do not claim PASS if a command was skipped, timed out, or failed.
Record exact screenshots/artifact paths, command outputs, route HTTP status, and current Git SHA. Keep the preview alive.
Before any Git write, provide a full diff/status/evidence summary and wait for owner review. No commit, push, PR, merge, reset, clean, stash, or deletion during this unattended run.

## FINAL HANDOFF
Return a concise evidence-led report with:
- Build / Agents Studio / Market Creator Studio status separately.
- Exact URLs and screenshots.
- Actual changed/new files.
- Functional controls tested and real backend/API contracts used.
- Honest blockers (especially any missing orchestration or authoring runtime).
- Lint/typecheck/tests/build/E2E/CSS integrity results with exit codes.
- Current HEAD and git status.
- Explicit statement that no unrelated worktree or unique artifact was touched.
Continue executing until all achievable tasks above are complete.
