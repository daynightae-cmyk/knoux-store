# Qwen Work — KNOUX FREE AI UNIVERSE (shared Base execution)

OWNER OVERRIDE — 2026-12-14. This guide supersedes all previous isolated-project and isolated-worktree launch instructions. Do not create a new Qwen Work project, a separate Free AI Universe task, a clone, a worktree or a new branch for this feature.

## Existing project and working directory
- Continue in the existing KNOuX Store Qwen Work project and current task/conversation.
- Canonical working directory: K:\Knoux Projects\KNOuX Store\Base
- Branch at this update: feat/engineering-golden-redesign
- Do not use .worktrees/free-ai-universe-isolated as the active execution directory.

## Permissions and collaboration
Use the existing local computer and normal task permissions required to edit files, run shell commands, install justified dependencies, build, test, capture screenshots and perform Git operations. Do not impose a Default-Permissions-only cap or stop because Base is not an isolated directory. If the host blocks a specific required operation, request that exact permission and continue. Do not change global Qwen Work model/provider/security settings unless the owner asks.

Agents may collaborate directly in the same Base checkout and branch. Delegate independent UI, backend, database/API, design, visual QA and test tasks. Coordinate file ownership to prevent simultaneous conflicting writes. There is no mandatory single-agent rule or backend/UI layer split. One integration owner verifies the full result.

## Preflight and preservation
1. Inspect the actual Base Preview. If no Base Preview is running, start it on a genuinely free port without stopping another project.
2. Record git status, HEAD, branch, remotes, branches, PRs, worktrees, stashes, untracked files, active agent sessions and Preview processes.
3. Preserve every modified and untracked file. Do not reset, clean, drop stashes, delete branches/worktrees or overwrite evidence.
4. PRs #205, #207, #208, #209 and #210 are merged. Free AI Universe is already integrated in Base. Do not copy older feature source over newer Base code.
5. Compare the old isolated worktree only to retain genuinely unique files and visual evidence. Its qa/fau-visual folder contains 49 files (34,706,631 bytes); copy and verify them into Base before any future cleanup, and retain the original source.

## Product execution
Read AGENTS.md, ISOLATED_WORKSPACE_HANDOFF.md and the current docs under docs/free-ai-universe, including the approved reference manifest and images. Continue implementation in the real app. Preserve existing navigation, AI registry, Provider OS, credential vault, routing/runtime and authentication. Keep provider/free-plan claims source-backed. No fake API success or invented data.

Use installed dependencies where possible. Install/update packages when justified after checking Node compatibility, package.json, lockfile and disk space. Choose a free Preview port; never terminate another project's server.

## Git delivery
Stay on the current Base branch. Stage only files belonging to the completed task; leave unrelated dirty/untracked work untouched. Run relevant lint, typecheck, tests, build and Preview/runtime checks. Push verified scoped changes using the existing workflow. Never force-push.

Start executing directly from Base. Do not return only a plan and do not ask to create an isolated project.
