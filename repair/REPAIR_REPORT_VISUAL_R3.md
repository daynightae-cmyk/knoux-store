# VISUAL_R3 — honest repair report

**Scope:** the two owner-priority screens only — Project Hub (`/build`, BUILD surface) and Build Studio / Preview (`/build#workspace`, PREVIEW surface). Repository: `K:\Knoux Projects\KNOuX Store\Base`, local `main`.

**Voided claim:** every PASS previously written for these two screens in `repair/REPAIR_REPORT_VISUAL_R2.md` is rejected. The R3 baseline below was measured from the R2 code, not from its report.

---

## 1. Phase 0.1 — frozen baseline (Verified)

Instrument: `qa/visual-parity/audit-r3.mjs` (replaces `capture-r2.mjs` for measurement). Eight viewports: 1672×941, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 390×844, 360×800.

Artefacts: `qa/visual-parity/r3-before/*.png`, `qa/visual-parity/r3-before/_results.json`.

| Screen | Baseline violations (8 screens × sizes) | Result |
|---|---|---|
| Hub | 1,717 | FAIL |
| Studio | 1,011 | FAIL |
| Total | **2,728** | FAIL |

Baseline by rule: `tiny-font 2002`, `silent-clip 233`, `out-of-frame 375`, `overlap 76`, `duplicate-nav 16`, `panel-gap 16`, `cta-hidden 10`.

The R2 screenshot's 401 responses were **not re-investigated** — reported as **Unverified**, exactly as the owner required.

## 2. Phase 0.2 — verified R2 errors closed

| # | Error | Fix | Status |
|---|---|---|---|
| 1 | BUILD/PREVIEW/CODE/REGISTRY tabs repeated twice in the visible DOM | One tab source in the R3 header; legacy shell row and `bo-head` slot removed from `/build` | Verified — `duplicate-nav = 0` |
| 2 | Content clipped under the footer; Studio composer/CTA off-screen | `100dvh` grid `auto / minmax(0,1fr) / auto`; every child `min-height/min-width:0`; no `overflow:hidden` used to hide live content; bounded grid rows + drawer/pager instead | Verified — `silent-clip = 0` |
| 3 | Fixed floating Documents / Sigil / N badge over content | Moved to reserved lower-sidebar dock and header; global fixed marks suppressed on the two R3 screens; corresponding real events added to `DocumentCenter` and `SentinelGuideLauncher` | Verified — no fixed control over content |
| 4 | 9/10/11px computed fonts | All Build CSS sub-12px declarations raised; R3 shell typography ≥12px | Verified — `tiny-font = 0` |
| 5 | Header of tiny status columns + oversized title | 56px header: mark, title, subtitle, three real pills (Project / Environment / Branch), live Dev Server status, search, notifications, avatar, one Details popover for framework/head/tree/routing/config/registry | Verified by capture |
| 6 | Studio did not match V-REF-01 | New V-REF-01 grid: sidebar 248 (rail 72), preview cols 1–7, right tools column, timeline `clamp(150px,19vh,190px)`, footer 28 | Verified by capture |
| 7 | Hub did not fit | Bounded Hub grid, 3-row project pager, Assistant drawer, adaptive bottom row | Verified — `page-scroll = 0` |
| 8 | R2 FAU 401s | Not touched | **Unverified** |

## 3. Phase 0.3 — progress gate (Verified)

Final instrument run on the production build: `qa/visual-parity/r3-pass6/_results.json` (dist `.next-r3v5`, the build that carries every fix in this report).

| Screen | Violations | Exceptions | Verdict |
|---|---|---|---|
| Hub, all 8 sizes | **0** | 0 | PASS |
| Studio, all 8 sizes | **0** | 0 | PASS |
| **Total** | **0** | **0** | **PASS** |

`PASS` here means exactly what the owner specified: an empty violations list on both screens at all eight sizes, from `audit-r3.mjs`. Screenshots: `qa/visual-parity/r3-pass6/`. Production build and typecheck also pass (`NEXT_DIST_DIR=.next-r3v5 node node_modules/next/dist/bin/next build`, `npx tsc --noEmit`).

An independent honest check (`qa/visual-parity/_textovl.mjs`, which compares each child's `bottom` against its panel padding box and flags text↔text overlap) reports `overflow=0 textOverlaps=0` at all eight viewports — the ruler's rules and the measured geometry agree.

## 4. §2.2 Preview Binding Contract (Verified)

Single source: `src/components/build/r3/usePreviewBinding.ts`. Derived FSM: `idle → planning → writing → building → ready | error`. No hand-written status, no timers, no simulated progress.

| Event | Real source in this checkout | Status |
|---|---|---|
| `plan.created` | `engineering.plan` from `consumePlanStream` / `parseEngineeringPlan` | Verified |
| `file.planned` | `plan.generatedProject.files` | Verified |
| `file.written{path,bytes,sha}` | `execution.source.files` (`GeneratedFileReceipt`) | Verified |
| `build.finished` | `execution.compiled.build` (`BuildReceipt`) | Verified |
| `runtime.url` | `execution.preview.url` / `state.runtime.url` | Verified |
| `error` | engineering / execution / state error | Verified |
| `build.started`, `test.*` | not published by this checkout | **Unavailable** — rendered as `indeterminate`, shown in the rail head |

`file.written` increments drive one HMR/refresh via the real `preview/refresh` action and one gold scanline only when the event actually arrives. With no `runtime.url`, the frame is an honest empty structure with a real *Bind Runtime* control and the growing file tree — no static image.

## 5. §2.3 Neon Tube Rail (Verified structure, conditional evidence)

`NeonTubeRail.tsx` + `build-studio.module.css`: glass tube, logical-direction segments (RTL right→left), completed segments `--ok`, error `--err`, active violet→gold pulse, light head at `filesWritten/filesPlanned`, indeterminate when the total is unknown, one bead per real `file.written`. Reduced motion: colours/text only. No WebGL, no animated `filter`, no decorative loops.

**Evidence limitation:** no authenticated generation was executed in this session, so the rail was measured in its honest idle/indeterminate state. A frame sequence during a real generation is **Unverified**.

## 6. §2.4 Generated Files and ZIP (Verified implementation, not executed)

`GeneratedFiles.tsx` uses bounded `auto-fit` tiles, a numbered `+N` layer, and real statuses/sha from receipts. `zip.ts` is a byte-compatible browser port of the repository's own `bundleBuffers()` deterministic ZIP store in `lib/build/generated-project-executor.ts`; **no third-party dependency was added**. `fflate` is the proposed small library only if compression becomes necessary — it is not installed. The Export ZIP button is disabled with an explicit reason while there are no written files. The Evidence Pack is marked `included:false` because no screenshot/audit artifact was actually captured in the session — no fake evidence.

Because no real generation ran, a produced ZIP built from live generation output is **Unverified**. The archive writer itself is now verified against real files: `tests/r3-zip-export.test.mjs` → **4/4 pass** (`local header 0x04034b50` + one CRC32 per entry; an independent extractor reproduces every entry byte-for-byte; an empty file list yields a valid empty archive, never a broken download).

## 7. §3 EdgeSmoke (Verified visually)

`EdgeSmoke.tsx` renders three pre-composed violet/violet-deep/gold gradients and one static SVG turbulence grain at 10% opacity behind content, `contain:paint`, `pointer-events:none`, clipped at the frame boundary (§3.1), with optional 34/40s transform-only drift stopped under reduced motion. Panels use the mandated 1px brand border, 24px/80px brand shadows and inset text highlight; the primary panel adds gold. No text or control is covered. Numerical saturation/luminance comparison to the owner's reference is **Unverified** because the named reference images are absent from the repository.

## 8. C5 Sigil Warp (Verified chrome stability)

`R3Shell.tsx` keeps header/sidebar/footer/smoke mounted and swaps only `r3-warp`. Exit 120ms `fade+0.98`, enter 160ms `1.02→1`, one violet→gold beam along the logical inline axis, 120ms fade under reduced motion. `SECTION N / KNOuX` was removed from `BuildRouteTransition.tsx`. There is no `LoadingState`/`AccessGate` pair in this codebase to split — verified by repository search; access refusal is reported in the real header/footer, not behind a fake gate.

`qa/visual-parity/warp-r3.mjs` produced five frames in `qa/visual-parity/warp-frames/`: header `[0,0,1672,56]`, sidebar `[1424,56,248,857]`, footer `[0,913,1672,28]` and document size `[1672,941]` identical in every frame — `chromeStableNoScroll: true`.

## 9. C3 region parity — honest result (Verified measurement, threshold NOT met)

Region maps: `qa/visual-parity/region-maps/hub.json`, `studio.json`. Measurement: `qa/visual-parity/parity-r3.mjs` → `qa/visual-parity/r3-region-parity.json`.

| Screen | Mean region IoU | Threshold | Verdict | SSIM |
|---|---|---|---|---|
| Hub | **0.803** | ≥0.98 @1672×941 | **FAIL** | Unverified — named Hub reference absent |
| Studio | **0.769** | ≥0.98 @1672×941 | **FAIL** | 0.088 against the index's declared primary Preview reference (ID 32); compositions differ, so this is **not** a valid substitute for V-REF-01 |

Per-region detail is in `qa/visual-parity/r3-region-parity.json`. The weakest regions are `hub-quick` (0.231), `prompt-composer` (0.286), `neon-tube-rail` (0.447) and `hub-projects` (0.641) — i.e. the denser custom panels, not the frame chrome (`header`/`sidebar`/`footer` all 1.000). This pass moved Hub from 0.800 → 0.803 by closing the Deployment-card composition gap.

The exact owner-named references (`KNOUX Build OS Project Hub.png` and V-REF-01 `engine-image-00c1ac90…`) are **not present** in the repository. The maps are explicitly spec-derived from §1/§2.1. The Studio SSIM source is now the bitmap the owner's own index declares primary for the Preview surface (`references/build V3/Neon KNOUX App Generation Dashboard-3.png`, index ID 32), not the grouped-away variant ID 21 used previously — but that bitmap is an **English/LTR, left-rail** dashboard while §2.1 requires an **RTL/right-rail** composition, so it is a different design system and its SSIM is a structural-mismatch reading, not a parity verdict. No score has been presented as owner-reference parity; the ≥98% composition acceptance criterion is therefore **not claimed**.

## 10. §4 market ideas — feasibility assessment

| # | Idea | Assessment | Reason |
|---|---|---|---|
| 1 | Honest-State Build | **Feasible — implemented in substance** | Every stage/file carries real receipt, sha, bytes, source event and honest empty states |
| 2 | Neon Tube Rail | **Feasible — implemented** | Bound to real state; animates only on real events (idle verified, live generation unverified) |
| 3 | Live Reference Parity Score | **Needs-work** | User-uploaded image + target element picker and a client IoU engine are not present; owner references are not product input |
| 4 | Click-in-Preview → Prompt | **Needs-work** | Same-origin iframe exists, but the preview explicitly reports `SOURCE MAPPING UNAVAILABLE`; selector-to-file attribution would be invented |
| 5 | Generation Replay | **Needs-work** | Generation events are session state only; no persisted event log or time slider exists |
| 6 | Triple Responsive Lab | **Feasible — implemented and verified** | RESPONSIVE LAB renders three real same-origin documents side-by-side in the R3 frame (LAPTOP 1440×900, TABLET 768×1024, 390×844); all three report `sameOriginLoaded: true` and `SYNC ROUTE · /` |
| 7 | Arabic-first RTL Flip | **Feasible — implemented and verified** | A visible `DOCUMENT DIRECTION` LTR/RTL control drives the previewed document's `<html dir>`; a MutationObserver re-asserts it against the previewed app's hydration. Measured: click RTL → `rtl` stable over 12 samples; click LTR → `ltr` stable |
| 8 | Evidence ZIP | **Needs-work** | Real files + manifest export exists; screenshots/accessibility report are not yet wired to captured artifacts |

Only ideas explicitly marked implemented were built; none was faked.

## 11. Files delivered

See `KNOuX_VISUAL_R3_changes.zip` at the repository root. It contains only files changed/added for this task, each at its repository-relative path.

## 12. How to verify

```bash
cd "K:/Knoux Projects/KNOuX Store/Base"
npx tsc --noEmit
NEXT_DIST_DIR=.next-r3v5 node node_modules/next/dist/bin/next build
# default server — Hub + Studio frame
node node_modules/next/dist/bin/next start -p 4329
# demo server — unlocks the live preview (documented anonymous-demo mode)
KNOUX_BUILD_PUBLIC=1 node node_modules/next/dist/bin/next start -p 4330

BASE_URL=http://127.0.0.1:4329 node qa/visual-parity/audit-r3.mjs qa/visual-parity/recheck  # PASS = empty violations
BASE_URL=http://127.0.0.1:4329 node qa/visual-parity/_textovl.mjs                          # honest overflow/overlap
BASE_URL=http://127.0.0.1:4329 node qa/visual-parity/parity-r3.mjs qa/visual-parity/recheck # C3 IoU/SSIM
BASE_URL=http://127.0.0.1:4329 node qa/visual-parity/warp-r3.mjs                           # C5 chrome stability
BASE_URL=http://127.0.0.1:4330 node qa/visual-parity/verify-studio-modes.mjs               # 6 modes + RESPONSIVE LAB 3-up
BASE_URL=http://127.0.0.1:4330 node qa/visual-parity/_rtl4.mjs                             # RTL/LTR flip
node tests/r3-zip-export.test.mjs                                                          # ZIP receipts 4/4
```

`audit-r3.mjs` exits 0 only with an empty violations list. The scripts accept `BASE_URL` so the same instrument runs against any live port.

## 13. This pass — three deliverable units closed (Verified)

The three units named for this pass are all code-complete and re-measured on `.next-r3v5`:

1. **Hub composition cleaned.** Root cause was `.deploymentFacts` collapsing to one column plus an inert `grid-template-columns` on `.deploymentFacts > div` (no `display: grid`); the rail's `fr` rows also could not express content height. Fixed with a single-column facts list whose rows are real two-column grids, a content-sized Overview row (`minmax(0,1fr)` for Activity), and dropping the per-target matrix from the card (reachable via the card's own *View all →*). Result: `audit-r3.mjs` PASS, `_textovl.mjs` 0/0 at eight viewports; Deployment card slack 12px @1672×941, 6px @1440/1366/1280/1024.
2. **Real RTL/LTR preview flip.** See §10 idea 7. `_rtl4.mjs` reports `controlVisible: true`, `rtlApplied: true`, `ltrApplied: true`.
3. **ZIP with real file receipts.** See §6. `tests/r3-zip-export.test.mjs` 4/4.

Studio modes re-verified on the demo build: six-mode bar (`LIVE PREVIEW / ROUTE ATLAS / RESPONSIVE LAB / ACCESSIBILITY / CONSOLE / EVIDENCE`) present and switchable, and one live same-origin preview iframe.

**Still Unverified (unchanged, not gamed):** a live generation frame sequence through the Neon Tube Rail, a ZIP produced from live generation output, and owner-reference SSIM for both screens (owner bitmaps absent). Hub region IoU 0.803 / Studio 0.769 remain below the ≥0.98 target and are reported as FAIL.
