# KNOUX FREE AI UNIVERSE — Shared Base execution handoff

> **DOC DECISION: UPDATE (2026-12-15, WP-R13 / F-T15-002).** The owner override
> below remains in force. Only the "Active execution state" block is a dated
> snapshot (2026-12-14); branch and HEAD are moving values and are not pinned
> here — read them from the checkout (`git branch --show-current`,
> `git rev-parse HEAD`).

> OWNER OVERRIDE — 2026-12-14. This document supersedes the old isolated-workspace workflow. Any instruction below or in older copies that prohibits editing Base, mandates a separate worktree/branch/Qwen Work project, requires a single agent, or blocks integration because PR #205 is active is obsolete. Do not follow it.

## Active execution state
- Repository: daynightae-cmyk/knoux-store
- Working root: K:\Knoux Projects\KNOuX Store\Base
- Current branch: `git branch --show-current` in Base (snapshot 2026-12-14: `feat/engineering-golden-redesign`, later `integration/studio-v2-base`)
- Current HEAD: `git rev-parse HEAD` in Base (snapshot 2026-12-14: `e3e37826a7e213a07323061bea225174e9df6ba1`, which exists in `git log`)
- Continue in the existing KNOuX Store Qwen Work project/task. Use this Base checkout and current branch.

## GitHub integration facts
PR #205 (Market + Agents), #207 (Free AI Universe), #208 (Market + Agents visual follow-up), #209 (security policy) and #210 (Free AI Universe visual follow-up) are merged. PR #207 merge commit is 1f4ec95f143b37c25f52aa7cadcac43b76fe6262. PR #210 merge commit is 10f8374c70353a076fb1016417c1d0cc38b9dee6. Do not wait for PR #205; it is already merged. Base already contains the merged Free AI Universe source. Never replace newer Base source with an older worktree copy.

## Collaboration model
Multiple agents may collaborate directly in the same Base checkout and branch. Delegate UI, backend, data, API, visual design, responsive, accessibility and test tasks freely. No separate isolated project or worktree is required. No mandatory one-agent-only rule or forced layer split. Coordinate file ownership to avoid conflicting writes. One integration owner verifies the full feature, Preview, tests and Git outcome.

## Preserve previous unique work
The former isolated checkout remains at K:\Knoux Projects\KNOuX Store\.worktrees\free-ai-universe-isolated on feat/free-ai-universe-isolated. Keep it intact as a historical comparison/evidence source. Its qa/fau-visual directory contains 49 unique evidence files (34,706,631 bytes) not yet present in Base at the time of inspection. Copy and SHA-256-verify those files into Base\qa\fau-visual before any future cleanup; do not delete the original. Preserve its untracked work and all branches/worktrees until every unique item has been verified elsewhere.

Base already has a large amount of modified and untracked Build/Market/Proof Lab work. Preserve it. Do not reset, clean, stash-drop, overwrite or stage unrelated files.

## Permissions, dependencies and Preview
Use ordinary task permissions required for editing, shell commands, dependency installation when justified, building, testing, screenshots and Git. If a specific host permission blocks an operation, request that exact permission and continue; do not redirect work to an isolated folder. Do not change global Qwen Work model/provider/security settings unless the owner explicitly asks.

Check package.json, lockfile, Node version, installed dependencies and disk space before package changes. Install/update dependencies when actually required and keep the lockfile consistent. Check active Preview ports before starting a server. Port 3000 was confirmed to belong to YaRasoolAllah and must not be touched. Base Preview was started on 3411 for this session. Never stop another project's task or server to free a port.

## Security and delivery quality
Preserve credentials; never print secrets or copy private keys between projects. Provider/free-plan claims must be source-backed. Do not fake API success. Run relevant lint, typecheck, tests, build, responsive/runtime checks and inspect Preview before claiming PASS. Continue on the current Base branch, stage only task-scoped files, preserve all unrelated dirty work, then commit and push verified scoped changes using the existing workflow. Never force-push or delete old evidence/worktrees as cleanup.
