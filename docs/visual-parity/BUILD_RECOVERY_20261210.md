# Build visual recovery — evidence, measurements and parity (2026-12-10)

Scope: the `/build` landing, `/build/engineering`, `/build/terminal` and
`/build/powershell` surfaces, plus the shared Build chrome they depend on.
Platform, Deployments, Providers and Settings were measured but deliberately
not redesigned.

## 1. Baseline, branch and commits

| Item | Value |
|---|---|
| Handoff baseline | `feat/build-living-k-parity` @ `87c5e0e` |
| Repository state at execution | `origin/main` = `62be437` (PR #194 merged); the shared working tree had been switched by the ops ledger agent to `ci/providers-catalog-reconcile` @ `9a92d8c` |
| Recovery branch | `feat/build-living-signature`, six commits on top of `9a92d8c` |
| Commits | `ee3da42` signature engine + arrival gate · `c78177a` orbital landing · `dda59c6` compact runtime · `d654060` Engineering banner · `9fc9959` header/status fix · `93035ae` e2e contracts |
| Push / PR / merge / deploy | NONE. Nothing was pushed, merged or deployed. |

Preserved and untouched: `src/components/build/dev/SignatureBoot.tsx` and
`signature-boot.module.css` (unwired prototype), `KnouxWordmark.tsx` (no longer
imported by the landing, kept in the tree), the `before-baseline` evidence, the
`tsconfig.json` modification that predates this work, and every other worktree.

## 2. Evidence

| Run | Location | Result |
|---|---|---|
| Before | `qa/visual-parity/8c4bbdd…/before-baseline/**` | untouched |
| After, reduced motion | `qa/visual-parity/93035ae…/final-reduced/**` | 18 states (8 routes × 2 viewports, providers in both modes), HTTP 200, overflow 0, page errors 0, unexpected console errors 0, failed requests 0 |
| After, normal motion | `qa/visual-parity/93035ae…/final-normal/**` | 4 states at 1440x900; one aborted `GET /api/build/context` at teardown, not reproducible on a direct load |

## 3. Measurements (reference vs production capture)

Luminance is the mean/median/p90 of the sRGB luma over the frame, sampled on a
3px grid. Band values are the 12×10 relative grid (each row is 10% of the frame
height, each column 8.3% of the width).

| Route | Reference | Capture | Reference bands | Capture bands |
|---|---|---|---|---|
| `/build` | 82231 (1536×1024) mean .0713 / med .0289 / p90 .1429 | 1440×900 mean .0939 / med .0409 / p90 .2661 | title 10–20%; mark 50–70% centre (.233/.358); limb 80–90% centre (.206/.312/.347/.202) | title 10–20%; mark 40–70% centre (.269/.233); limb 80–90% centre (.197/.311/.313/.199) |
| `/build/engineering` banner | 82230 (1536×583, aspect 2.635) mean .0622 / med .0291 / p90 .1093 | 1202×456, aspect 2.636, mean .0669 / med .0213 / p90 .1317 | title 40–50% left (.347/.438/.258); glow 60–70% right (.345/.325/.213) | title 40–50% left (.109–.268); glow 60–70% right (.2/.4/.299) |
| `/build/terminal` | 82234 mean .1173 / med .0698 / p90 .2264 | mean .0868 / med .0585 / p90 .1613 | principal window 36–79% | runtime header 120px at y=50; console panel starts ≤240px |
| `/build/powershell` | 82234 (same) | mean .0854 / med .0591 / p90 .1533 | as above | as above |
| `/build/platform` | 82227 .1229/.0667 · 82236 .1103/.0569 | .1154/.0597 | unchanged surface | unchanged surface |
| `/build/deployments` | 82232 .1049/.0549 | .1008/.0717 | unchanged surface | unchanged surface |
| `/build/providers` | 82228 .1108/.0661 | .1121/.0742 | unchanged surface | unchanged surface |
| `/build/settings` | 82235 (802×1536 portrait) .0811/.0406 | .0959/.0583 | not comparable: portrait reference, landscape functional page | — |

## 4. Per-route scorecards

Status values: MEASURED (numbers above), VISUAL (human/vision review of the
capture against the reference), UNVERIFIED (not assessed).

### `/build` — reference 82231

| Dimension | Status | Note |
|---|---|---|
| Composition | MEASURED | title band, central mark and limb sit in the reference's bands |
| Main-subject placement and scale | MEASURED | mark centre 40–70% vs reference 50–70% |
| Layout geometry | MEASURED | five real destinations on the orbit, limb 80–90% |
| Palette and luminance | MEASURED | mean .0939 vs .0713; the shell rail and status bar are brighter than the reference's clean frame |
| Typography hierarchy | VISUAL | title band is narrower and lighter than the reference's display title |
| Glass surfaces and depth | VISUAL | pills are brighter glass than before, still less luminous than the reference |
| Decorative identity | VISUAL | the official mark replaces the reference's knot — required by the identity rule |
| Responsive adaptation | MEASURED | 390×844 uses a deliberate two-column arrangement, no overflow, 44px targets |

### `/build/engineering` — reference 82230

| Dimension | Status | Note |
|---|---|---|
| Composition | MEASURED | title left, signal upper right, glow lower right |
| Main-subject placement and scale | MEASURED | title 40–50%, glow 60–70% — the reference's bands |
| Layout geometry | MEASURED | aspect 2.636 vs 2.635; console and tabs remain below the banner |
| Palette and luminance | MEASURED | mean within 7% of the reference |
| Typography hierarchy | VISUAL | title block is wider than the reference's single compact title |
| Glass surfaces and depth | VISUAL | the reference has no glass in the banner |
| Decorative identity | MEASURED | canonical mark plus lit planetary rim and sunrise |
| Responsive adaptation | MEASURED | 390×844 captured, banner keeps a 370–390px minimum instead of a fixed desktop height |

### `/build/terminal` and `/build/powershell` — reference 82234

| Dimension | Status | Note |
|---|---|---|
| Composition | VISUAL | deliberately different: the real session panel replaces the reference's decorative window |
| Main-subject placement and scale | MEASURED | console starts at ≤240px; runtime header 120px |
| Layout geometry | MEASURED | three doors, one `aria-current` surface, honest bridge line |
| Palette and luminance | MEASURED | darker than the reference (.0868 vs .1173) |
| Typography hierarchy | VISUAL | utility typography, no display title |
| Glass surfaces and depth | VISUAL | restrained borders by design |
| Decorative identity | VISUAL | compact signature and active-door signal |
| Responsive adaptation | MEASURED | 390×844 captured, no overflow, doors fit |

### `/build/platform`, `/build/deployments`, `/build/providers`, `/build/settings`

Measured only; not redesigned. Luminance is within ~10% of the references on
Platform, Deployments and Providers. Settings is not comparable because its
references are portrait art and the page is a functional two-column surface.

## 5. Remaining mismatches

| Route | Mismatch | Severity |
|---|---|---|
| `/build` | shell rail and status bar are brighter than the reference's clean frame | medium |
| `/build` | nebula is less vibrant; title band narrower than the reference | medium |
| `/build` | pills are less luminous than the reference's holographic pills | low |
| `/build/engineering` | title block wider than the reference's compact title | low |
| `/build/engineering` | upper-right signal is subtler than the reference's highlight | low |
| `/build/terminal`, `/build/powershell` | darker than the reference's holographic mock | accepted: the real terminal is the subject |
| `/build/settings` | portrait references vs landscape functional page | accepted |
| `/build/platform`, `/build/deployments`, `/build/providers` | the audit's optional module rail, catalog layout and station geometry remain open | open, not started |

## 6. Contradictions resolved against the older audit

1. The audit described the Engineering banner as retired and its title on the
   left; the live measurement and the reference both show a wide banner with the
   title in the left quiet field. The banner is now implemented at 2.64:1.
2. The audit described the landing as an orbital welcome already implemented at
   ~75%; the captured baseline showed a wordmark stage with a flat destination
   row. The orbital composition is now implemented and measured.
3. The audit described the Terminal measuring window as the problem; the
   baseline confirmed it and the window is gone.

## 7. Verification

| Gate | Result |
|---|---|
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm run build` | pass |
| `npm run audit:css-integrity` | pass |
| `npm test` | 1389/1389 pass |
| `e2e/build-living-signature.spec.ts` | 7/7 pass |
| Build + navigation suites (desktop) | 62 pass, 3 skipped |
| `e2e/build-atmosphere.spec.ts` | load-sensitive: passes in isolation, one test failed in two long batches |
| `npm run audit:dead` | 2 unused files: `SignatureBoot.tsx` (unwired prototype) and `KnouxWordmark.tsx` (no longer imported) |
