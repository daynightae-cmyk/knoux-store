# Status-bar scroll region — evidence (KNOUX MAX, run 4)

Defect: `scrollable-region-focusable (serious) x1: .*_statusBar` on `/build` and
`/build/platform` at mobile width (PR #187's CI, run `48201946163`, jobs
*Browser (tablet)* and *Browser (mobile)*).

## Fix
`src/components/build/dev/BuildCommandRails.module.css`, inside the
`@media (max-width: 640px)` block:

- `.statusBar { overflow: clip }` — a clip box cannot scroll, so the strip can
  never be a scroll container.
- `.statusBarLabel`, `.statusBarValue` get `min-width: 0` (label also
  `white-space: normal; overflow-wrap: anywhere`) so a long value wraps inside
  its own grid cell instead of overflowing the bar.

Commit `92a11c7a46c9fac3b12d57ab59be5f0c89b7a417`, based on `origin/main`
`8cf7fa36ad5693b467b556c5ddb52ff4ac76dca3`.

## Verification (production build, `next start` on 127.0.0.1:4471)
- `e2e/accessibility.spec.ts --project=mobile` — **45 passed**.
- `e2e/accessibility.spec.ts --project=tablet` — **45 passed**.
- `e2e/accessibility.spec.ts --project=mobile -g /build` — **20 passed** (all
  `/build/*` routes, re-run on the committed SHA).
- `npm run lint` 0 errors (1 pre-existing warning in `BuildBootSequence.tsx`);
  `npm run typecheck` clean; `npm run build` exit 0;
  `npm run audit:css-integrity` PASS (68 documents, 26 byte-matched stylesheets).

## `measurement-92a11c7.json`
Geometry and overflow read from the live page by `measure-statusbar.mjs` at
Pixel 7 and 1440x900, reduced motion:

| context | route | overflow-y | scrollable X | scrollable Y | clipped children |
|---|---|---|---|---|---|
| mobile 412x839 | /build | clip | false | false | none |
| mobile 412x839 | /build/platform | clip | false | false | none |
| desktop 1440x900 | /build | visible | false | false | none |
| desktop 1440x900 | /build/platform | visible | false | false | none |

## What this does NOT prove
A control run on the pre-fix stylesheet (`fix/rail-seam-overflow`, rebuilt) read
`overflow-y: hidden` on the strip with no clipped children — i.e. the axe
trigger is composition-dependent and did not reproduce on that tree at that
instant, so the before/after axe comparison is **not** captured here. The
defect's own report (the PR #187 CI log naming `.*_statusBar`) is the "before";
the fix makes the scroll container impossible by construction rather than by
hoping the content fits. This is evidence, not a perceptual score.
