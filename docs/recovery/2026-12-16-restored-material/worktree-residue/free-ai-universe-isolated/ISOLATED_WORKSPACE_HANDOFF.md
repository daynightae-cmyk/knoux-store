# SUPERSEDED — OWNER OVERRIDE 2026-12-14

> Historical record only. Do not follow the isolated root, isolated branch, 3411-only rule, Default Permissions-only rule, single-agent ownership, or PR #205 blocking instructions below. Current execution is directly in K:\Knoux Projects\KNOuX Store\Base, on the branch already checked out there, inside the existing KNOuX Store Qwen Work project/task. Agents may collaborate in the same Base checkout. See Base\AGENTS.md and Base\ISOLATED_WORKSPACE_HANDOFF.md for active instructions.

KNOUX FREE AI UNIVERSE - ISOLATED WORKSPACE HANDOFF

EXECUTION ROOT: K:\Knoux Projects\KNOuX Store\.worktrees\free-ai-universe-isolated
BRANCH: feat/free-ai-universe-isolated
BASE COMMIT: 8106aa4d161daaceb6c49d95ef4e87783c184bf4

The existing active Qwen Market task remains in its own worktree. This new workspace is independent at the working-tree level.

RULES:
- Use this exact folder as the working directory in Qwen Work.
- Keep all source edits, tests, generated assets and reports inside this worktree.
- Dedicated preview port: 3411. Existing 3000 and 3400 are reserved for other active tasks.
- Use a dedicated Next output such as .next-free-ai only after confirming the current Next config supports a configurable distDir; otherwise use this worktree's own .next.
- Do not stop, restart, replace or reconfigure any existing preview or Scheduled Task.
- Do not switch to Base, market-agents-integration, Providers-QA or another worktree.
- node_modules is a directory junction to Base node_modules to conserve disk space. Do not run npm install, npm ci, package updates or dependency rewrites from this worktree. If new packages are essential, document the need and request an isolated dependency plan.
- Do not copy .env files, private keys or secrets from another worktree. Use only already-authorized environment variables and explicitly approved local configuration.
- Read AGENTS.md and all docs/free-ai-universe instructions.
- One agent owns full vertical slices: design, UI, data, backend, real APIs, interactions, responsive states and tests together. Never split backend and visual work between separate agents.

LATER INTEGRATION:
Do not merge, cherry-pick or copy feature source files into Base while the Market/Agents PR is active. Finish on this branch, run checks and preserve the exact commit. After PR #205 is merged and remote main is verified, fetch new main, rebase this branch onto it, resolve conflicts while preserving both features, run regression tests, then open a separate PR for Free AI Universe.

PORT OWNERSHIP:
3000 = existing Build preview; do not touch.
3400 = Qwen Market/Proof Lab preview; do not touch.
3411 = Free AI Universe preview; this worktree only.
