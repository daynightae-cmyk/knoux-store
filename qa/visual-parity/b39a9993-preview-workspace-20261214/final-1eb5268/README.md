# Preview workspace — final evidence (1eb5268)

Source: `feat/build-preview-workspace` @ `1eb526890f658887ac6eacac4fb6a77e342c1901`
Build: `npm run build` exit 0 (isolated worktree, production output)
Served for capture by: `next start -H 127.0.0.1 -p 3399` with
`KNOUX_BUILD_ENVIRONMENT=local` (the same server contract the e2e specs own).
Capture harness: Playwright Chromium, `deviceScaleFactor: 1`, guide seen seeded,
`waitUntil: domcontentloaded` + settle.

## Workspace screens (44px monitor targets final build)

| File | Viewport | Measurements |
| --- | --- | --- |
| `ws2-1672.png` | 1672×941 | document `941/941`; main `888/888` no scroll; sidebar `218`; chip height `44`; evidence band `686→854` fully inside; `overflowX 0`; 0 console errors; `ENVIRONMENT LOCAL` |
| `ws2-1440.png` | 1440×900 | document `900/900`; main `847/847`; band `645→813`; `overflowX 0`; 0 errors |
| `ws2-1024.png` | 1024×768 | document `768/768`; main scrolls internally (`1365/648`), no page scroll; compact shell |
| `ws2-390.png` | 390×844 | document `844/844`; main scrolls internally (`1666/721`); no horizontal document overflow |

## Mobile model picker (final cap)

The sheet measures the trigger and caps itself to the room on the chosen side:

| Viewport | Popover rect (x→right, top→bottom) | Width ratio | Fully in viewport |
| --- | --- | --- | --- |
| 320 | 12→308, 426→792 | 0.925 | yes |
| 360 | 12→348, 53→418 | 0.933 | yes |
| 375 | 12→363, 53→418 | 0.936 | yes |
| 390 | 12→378, 62→427 | 0.938 | yes |
| 430 | 12→418, 61→427 | 0.944 | yes |
| 1672 (desktop) | 1323→1599, 348→891 | — | yes |

`document.documentElement.scrollWidth === innerWidth` at every width. Before the
cap, a 70dvh sheet opened upwards from a low trigger started 34 px above the
viewport on 320×800.

## Gate status at this SHA (local)

- `npm run typecheck` — exit 0
- `npm run lint` — exit 0
- `npm run build` — exit 0
- `npm run audit:dead` — exit 0
- `npm run audit:css-integrity` — exit 0
- `node --test tests/site-copy.test.mjs tests/generation-lifecycle.test.mjs tests/build-command-facts.test.mjs` — 46/46 pass
- `node tests/fixtures/ws-functional.mjs` — 35/35 assertions pass
- `npx playwright test e2e/build-generator-visual.spec.ts e2e/generation-lifecycle.spec.ts --project=desktop` — 13/13 pass
- `npx playwright test e2e/build-cinematic.spec.ts e2e/build-connected.spec.ts --project=desktop` — 17/17 pass

Browser CI (desktop/tablet/mobile) and SonarCloud on this exact head SHA: see
the PR #211 check rollup; do not infer them from this folder.

The 14 pre-existing unit failures (`tests/auth.test.mjs` 10, `tests/site.test.mjs`
4) exist on the base `6d810ec` and are unrelated to this screen.

The screenshots in this folder are evidence of the shipped build, not a claim
about `https://knoux.store`. Production is served from `main`; this PR targets
`feat/engineering-golden-redesign`, which is still unmerged.
