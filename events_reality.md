# events_reality — what events are real in this checkout (verified sources only)

Scope: the Build/R3 render/sound/atmosphere events and the Preview Binding Contract event stream, as shipped in this tree. F4 (events reality + Neon Tube Rail + ZIP integrity) will extend this ledger with live-generation evidence; nothing below claims a live authenticated generation run.

## 1. R3 shell UI events (VERIFIED by code read + focused tablet E2E on `0e31097`)

| Event / mechanism | Emitter | Listener / effect | Evidence |
|---|---|---|---|
| `knoux:r3-launcher` (CustomEvent on window) | `R3Shell.tsx` `openLauncher` ("New build" + Getting Started-docked launcher path) and `r3/BuildStudio.tsx:91` ("Bind Runtime") | `DevWorkspaceHome.tsx` `useEffect` sets `launcherOpen=true` → renders the real `<ProjectLauncher onClose=…>` (WorkspaceDialog: native `<dialog>.showModal()`, Escape → onCancel → onClose, focus restored) | Fixed in `0e31097` (was a dead write: state never rendered). E2E atmosphere t2 passed (`D:\Temp\opencode\r4-r3shell-focused2.log`) |
| `cueAtmosphere('wake')` | `R3Shell.tsx` `openLauncher` + `/build` nav link activation; also legacy shell and DevWorkspaceHome | `cueAtmosphere` (`src/components/build/dev/living-atmosphere.ts`, coalesces within `ACTIVATION_DURATION_MS=4800`) → `CosmicSky` listener sets `data-cosmic-energy="active"` on the real stage (`canvas.parentElement` = `.r3-shell`) and writes `data-cosmic-phase`: `prepare → gather → discharge → settle → idle` | Code read `CosmicSky.tsx:291,336,367-370,463-476`; E2E t2 asserted exact phase order + timings and passed on `0e31097` |
| Build sound | Real `<BuildSound />` component (aria-label "Build sound", aria-pressed, Web Audio; requires trusted activation, suspends hidden audio, persists mute) | Mounted in R3Shell replacing the dead `knoux:r3-sound` button (had no listener) | `0a13730`; E2E atmosphere t3 passed |
| `knoux:r3-sound` | **REMOVED** (was dead — zero listeners) | — | grep + `0a13730` |

## 2. Preview Binding Contract (`src/components/build/r3/usePreviewBinding.ts`) — real event sources

Derived FSM: `idle → planning → writing → building → ready | error`. No hand-written status/timers/simulated progress.

| Event | Real source in this checkout | Status |
|---|---|---|
| `plan.created` | `state.engineering.plan` (parseEngineeringPlan / consumePlanStream result) | Verified (source read) |
| `file.planned` | `plan.generatedProject.files` (reviewed proposal files) | Verified (source read) |
| `file.written{path,bytes,sha}` | `execution.source.files` (`GeneratedFileReceipt`) | Verified (source read) |
| `build.finished` | `execution.compiled.build` (`BuildReceipt`) | Verified (source read) |
| `runtime.url` | `execution.preview.url` / `state.runtime.url` | Verified (source read) |
| `error` | engineering / execution / state error | Verified (source read) |
| `build.started`, `test.*` | not published by this checkout | **Unavailable** — shown as indeterminate in the rail head; not invented |

## 3. Neon Tube Rail + ZIP (F4 baseline)

- `src/components/build/r3/NeonTubeRail.tsx` exists: glass tube segments driven by `file.written` receipts + `filesWritten/filesPlanned`; indeterminate when total unknown; reduced motion = colours/text only. **Live generation frame sequence through the rail: UNVERIFIED** (no authenticated generation executed in this session).
- `src/components/build/r3/zip.ts` — byte-compatible browser port of `bundleBuffers()`; **no third-party dependency added** (fflate NOT installed). Unit checks in this run (`D:\Temp\opencode\r4-unit-after-r3shell.log`): `deterministic bundle writer emits a valid ZIP signature and bounded entries` PASS; `export emits a deterministic ZIP whose hash matches the bundle` PASS; `the browser exporter is byte-identical to the repository ZIP tool` PASS; `the archive is a real ZIP with one local header and one CRC per file` PASS; `an empty file list yields a valid empty archive, never a broken download` PASS. **ZIP produced from a live authenticated generation: UNVERIFIED** (same as `repair/REPAIR_REPORT_VISUAL_R3.md` §6).
- `GeneratedFiles.tsx`: real receipts/sha/bytes; Export ZIP disabled with explicit reason while no written files; Evidence Pack marked `included:false` when no artifact captured (no fake evidence).

## 4. Other event-producing surfaces (not re-verified in this session)

- Build activity: bounded real session events via reducer dispatches (`docs/build/BUILD_INTERACTION_MATRIX.md` ACTIVITY row) — no invented history.
- Provider OS: atomic service-role transactions + audit events (`docs/build/PROVIDER_OPERATING_SYSTEM.md` §11) — not exercised in this pass.
- Generation replay / persisted event log: **does not exist** (session state only) — documented as Needs-work in `repair/REPAIR_REPORT_VISUAL_R3.md` §10 idea 5.

## 5. Open for F4

1. Execute one real authenticated generation and capture: Neon Tube Rail frames/segments, `file.written` sequence, a real exported ZIP extracted by an independent unzip tool.
2. Persist event log for replay (feature/backlog — not started, no fake).
3. Re-check `data-cosmic-energy`/`data-cosmic-phase` on all R3 entry points (New build + Getting Started) on the candidate SHA in CI browser projects.
