# Qwen Work — Create an isolated project and launch the feature task

This guide is for registering the already-created isolated Git worktree in Qwen Work 2.1.0. Do not create another worktree.

## Exact project settings

- Project name: **KNOUX FREE AI UNIVERSE — Isolated**
- Working directory: **K:\Knoux Projects\KNOuX Store\.worktrees\free-ai-universe-isolated**
- Add exactly this one working directory.
- Do not add the KNOuX Store parent folder, Base, Providers-QA, market-agents-integration, or any other worktree.
- The existing Qwen task stays in its existing project and conversation.

## Qwen Work UI steps

According to the official Qwen Work Projects and Task Management guide:

1. In the left task sidebar, locate **Projects**.
2. Reveal and click its **Create project** button.
3. Create a personal project named **KNOUX FREE AI UNIVERSE — Isolated**.
4. Under **Working directories**, click **Choose a folder** and select only the exact worktree path above.
5. Review the folder list and click **Create project**.
6. Open this new project and start a **New Task**. Do not continue the old KNOuX Store task conversation.
7. Confirm the project selected in the task composer is **KNOUX FREE AI UNIVERSE — Isolated**.
8. Select **This computer** as execution location, not Cloud, because the repository is on this Windows device.
9. Keep the account-wide model/provider defaults unchanged. Select the fastest suitable coding model available for this task at task level; do not change global model settings.
10. Use **Default Permissions** for the initial run. Grant additional permissions only when a specific required operation is understood and approved. Do not select Full Access as a global setting.
11. Submit the launch prompt below.

## Launch prompt — paste into the new Qwen Work task

You are the sole full-stack implementation agent for KNOUX FREE AI UNIVERSE.

Your exclusive working directory is:
K:\Knoux Projects\KNOuX Store\.worktrees\free-ai-universe-isolated

Branch:
feat/free-ai-universe-isolated

Before editing, read:
- AGENTS.md
- ISOLATED_WORKSPACE_HANDOFF.md
- docs/free-ai-universe/README.md
- docs/free-ai-universe/MASTER_EXECUTION_BRIEF.md
- docs/free-ai-universe/ARCHITECTURE_AND_DATA_MAP.md
- docs/free-ai-universe/IMPLEMENTATION_STAGES.md
- docs/free-ai-universe/PREPARATION_STATUS.md
- docs/free-ai-universe/REFERENCE_MANIFEST.json
- every image in docs/free-ai-universe/references/

This is a separate task and a separate project from the existing Qwen Market/Agents task.

STRICT ISOLATION:
- Never open for editing or write to Base, market-agents-integration, Providers-QA, main-integration, or any other worktree.
- Never modify the existing task's files, PR, branches, processes, scheduled task or preview.
- Port 3000 belongs to the existing Build preview; port 3400 belongs to the Qwen Market/Proof Lab task. Never stop or restart either.
- Use only port 3411 for this project's Preview.
- Use the current worktree's own Next build output. Do not share or overwrite .next/.next-mkt directories from other worktrees.
- node_modules is a junction to Base/node_modules for disk savings. Do not run npm install/ci, package-manager upgrades or mutate shared dependencies. Work with installed dependencies; if new packages are essential, stop and report the exact need.
- Do not copy .env files, credentials, private keys or secrets from other worktrees.
- Do not create another Git worktree or clone.
- Do not change global Qwen Work model, provider, permission or application preferences.

IMPLEMENTATION:
Work as ONE integrated full-stack agent. Build each vertical slice with data contracts, database/API implementation, visual design, React UI, actual API wiring, interactions, responsive behavior, error/loading/empty states and tests together. Never split Backend and UI between separate agents. Never return only a plan or mockup.

Start with Stage 0 forensic inspection of THIS isolated worktree and the real running Preview. Do not make changes outside this root. Continue stage-by-stage according to the master brief.

GIT:
- Commit only to feat/free-ai-universe-isolated.
- Do not merge into main or Base, do not cherry-pick into the active Market branch, and do not push a PR while PR #205 remains unresolved.
- Preserve evidence and all changes. Once the feature is complete, hand off the exact SHA and test evidence. Later, after the Market PR is merged and origin/main is verified, rebase this isolated branch onto the updated main and integrate through a separate PR.

Do not claim PASS/complete without evidence. Begin executing in this isolated worktree now.

## Official reference

Qwen Work documentation: Projects and Task Management
https://docs.qwenwork.ai/desktop/projects-and-tasks

The Qwen Work project creation workflow is UI-based. Do not modify Qwen Work's SQLite databases directly to fabricate a project record.
