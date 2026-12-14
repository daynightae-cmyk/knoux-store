# Preview workspace — post-fix evidence (5061afb)

Source: `feat/build-preview-workspace` @ `5061afbb561d5aff4618462903ca778a454b8016`
Build: `npm run build` exit 0 (isolated worktree, production output)
Served for capture by: `next start -H 127.0.0.1 -p 3399` with
`KNOUX_BUILD_ENVIRONMENT=local` (the same server contract the e2e specs own).
Capture harness: Playwright Chromium, `deviceScaleFactor: 1`, guide seen seeded,
`waitUntil: domcontentloaded` + 8 s settle.

## Screens

| File | Viewport | Measurements |
| --- | --- | --- |
| `ws-local-1672.png` | 1672×941 | `scrollY 0`; document `941/941`; main `888/888`; sidebar `218`; preview frame `435×272` at `(337,346)`; `ENVIRONMENT LOCAL`; 0 console errors |
| `ws-local-1440.png` | 1440×900 | document `900/900`; main `847/847`; sidebar `218`; frame `375×234`; 0 console errors |
| `ws-local-1024.png` | 1024×768 | document `768/768`; main scrolls internally (`1360/648`), no page scroll; compact shell |
| `ws-local-390.png` | 390×844 | document `844/844`; main scrolls internally (`1615/721`); no horizontal document overflow |

The 1024/390 captures intentionally show the compact shell; `body` is the only
scroll owner and the document itself does not grow beyond the viewport.

## Mobile model picker (`.composerPicker` at `max-width: 640px`)

The popover is anchored to the viewport width instead of the 286 px picker box:

| Viewport | Popover width | Ratio | In viewport (horizontal) |
| --- | --- | --- | --- |
| 320 | 296 | 0.925 | yes (12 → 308) |
| 360 | 336 | 0.933 | yes (12 → 348) |
| 375 | 351 | 0.936 | yes (12 → 363) |
| 390 | 366 | 0.938 | yes (12 → 378) |
| 430 | 406 | 0.944 | yes (12 → 418) |

`document.documentElement.scrollWidth === innerWidth` at every width — the wider
popover does not create horizontal page overflow. Before this fix the popover was
286 px at 360 (below the contract's 288 px floor) and the 360×800 browser contract
failed.

## What changed in this evidence run

1. First run is an offer, not a modal. The old tour opened itself after 1.1 s and
   intercepted every pointer event in the workspace; `build-cinematic` and
   `build-connected` timed out on it. The guide button now carries the invitation
   (`data-invite="true"`, label "Take the tour") and no dialog opens on arrival.
2. `useSyncExternalStore` reads the `knoux.build.preview.guide.v1` flag with a
   server snapshot of `seen`, so hydration cannot mismatch.
3. The picker chooses its side from the trigger rect; the intelligence strip at the
   top of the page no longer renders the popover above the viewport.
4. The tour/guide copy is produced by one helper per shape; the four near-identical
   literal blocks SonarCloud counted as 86 duplicated new lines are gone.
5. `e2e/build-connected.spec.ts` opens the `Studio states, canvas, zoom & receipts`
   disclosure before using the studio tools. Every assertion is unchanged.

## Gate status at this SHA (local)

- `npm run typecheck` — exit 0
- `npm run lint` — exit 0
- `npm run build` — exit 0
- `npx playwright test e2e/build-generator-visual.spec.ts --project=desktop` — 12/12 pass
- `node tests/fixtures/ws-functional.mjs` — 35/35 assertions pass
- Browser CI for desktop/tablet/mobile — see the PR check rollup for this SHA;
  do not infer it from this folder.

The screenshots in this folder are evidence of the shipped build, not a claim about
`https://knoux.store`. Production is served from `main`; this PR targets
`feat/engineering-golden-redesign`, which is still unmerged.
