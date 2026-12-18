# Worktree residue — the only unique contents found in the three extra worktrees

Provenance: read-only comparison on 2026-12-16 of the three worktrees registered
against the canonical repository:

| Worktree | HEAD | Branch | Size on disk |
|---|---|---|---|
| `.worktrees/build-preview-workspace` | `1eb5268` | `feat/build-preview-workspace` | 1,278.8 MB |
| `.worktrees/free-ai-universe-isolated` | `025a114` | `feat/free-ai-universe-isolated` | 306.9 MB |
| `.worktrees/pristine-base-check` | `6d810ec` (detached) | — | 273.5 MB |

All three branches are fully merged into `main` (`0 ahead / 0 behind`), and
`6d810ec` is an ancestor of `main`. The distinct policy and handoff text files below are the unique worktree residue selected for archival. The seven metrics candidates were checked separately against origin/main by raw Git blob SHA; all seven blobs already exist there, so they are not unique.

| Archived path | SHA-256 | Also present in |
|---|---|---|
| `build-preview-workspace/AGENTS.md` | `4805a83a5d40…f9f7e661` | — |
| `free-ai-universe-isolated/AGENTS.md` | `2e29c64792f5…d3829b44` | — |
| `free-ai-universe-isolated/ISOLATED_WORKSPACE_HANDOFF.md` | `a93fbe985c59…b611568e2` | — |
| `free-ai-universe-isolated/docs/free-ai-universe/README.md` | `eea256ec94e6…08ea6f5f` | — |
| `shared/QWENWORK_NEW_PROJECT_AND_TASK.md` | `21e872d1ba59…3b193c901d` | identical copies in all three worktrees |

These texts are archived **as historical data**. They are other agents' policy
and handoff notes, they declare themselves superseded, and they are not
instructions to be followed from here.

Nothing was deleted.

Correction from the origin/main blob audit (2026-12-16): all seven metrics candidates have exact Git blob matches in origin/main. Four distinct metric contents are already present; the three later rerun paths repeat the blob stored at 15-08-41-473Z. They are not unique residue and are intentionally not archived again. The 42 screenshot files have byte-identical counterparts in Base local ignored QA. The size figures above are dominated by `node_modules` and
`.next` build output, not by the archived files (12 files, 30 KB).
