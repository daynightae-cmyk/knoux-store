# Repository convergence inventory — 2026-12-28

Read-only inventory taken under the 2026-12-28 freeze (no new features, UI,
refactors, experiments, branches, worktrees or dependency bumps). This note
records the exact state of the canonical checkout
`K:\Knoux Projects\KNOuX Store\Base`, every local branch and external copy,
every dirty/untracked contribution, and the preservation decisions made
without deleting anything.

Companion evidence captured before the convergence edits
(`D:\Temp\opencode\convergence-20261228\`):
`baseline.txt`, `refs-before.txt`, `status-before.txt`, `local-branches.txt`,
`inventory.txt`, `inventory.ps1`, and the preserved unique external report
`owner-curation-integration-report-7bc5cc75.json` (SHA-256
`9339f9094739c10dca3d28249495d31751efcc4e34d12a0a49cd15d9e3da4be3`).

## 1. Canonical refs at the inventory snapshot

| | |
|---|---|
| Checkout | `K:\Knoux Projects\KNOuX Store\Base` |
| Local `main` | `9f246102ec3d806227a45ccdc009ca203fb110f9` |
| `origin/main` | `4df88577deab5ab06529b60a9a1fb99643bfd15a` |
| Ahead / behind `origin/main` | 134 ahead, 0 behind (merge-base = `4df88577`) |
| Delivery branch | `origin/delivery/unified-2026-12-25` = `9f246102` |
| Pull request | #236 (`base main`, `head delivery/unified-2026-12-25`, open) |
| Local branches | 28 (including `main`) |
| Remote branches | `main` + `delivery/unified-2026-12-25` only |
| Lock gate | `node docs/audit/check-locks.mjs b789926dc888c1097bfdc16ba886fd62f4e63a1f` → `الأقفال سليمة` (exit 0) |

The 134 local-main commits ahead of `origin/main` are the accumulated
delivery/P0–P4/R3/QA work already on PR #236; the four convergence commits
already pushed on this branch before the snapshot are:

- `5ee59cb0` fix(build): compact the 412px preview empty state, pin the RTL
  sentinel bubble, align e2e shell contracts
- `fabbe5bb` chore(qa): refresh tracked visual evidence from the verified R3 build
- `15de7af9` test(build): pin buildSessionState agreement with the access guard
- `9f246102` docs(build): preserve the AI workspaces and environments master spec

## 2. Local branches (28) — containment and preservation

Verified with `git rev-list --left-right --count main...<branch>`,
`git merge-base --is-ancestor <branch> archive/pre-consolidation-2026-12-21`
and `git merge-base --is-ancestor <branch> archive/post-consolidation-2026-12-21`.
No branch was deleted, reset, rebased or force-pushed.

### 2.1 Already contained in `main` (0 ahead)

- `main` — `9f246102`
- `audit-fix/2026-12-19` — `bdec7d7f` (0 ahead, 77 behind)
- `integrate-knoux-living-identity-splash-e3c5` — `1026d4f5` (0 ahead, 65 behind)

### 2.2 Untagged branch tips archived on 2026-12-28

Six local branch tips were not reachable from the 2026-12-21 archive tags.
Each tip was tagged and the tags were pushed to `origin` so the commits are
preserved remotely without merging them into the live tree:

| Local branch | Tip | Pushed tag |
|---|---|---|
| `integration/final-20261219` | `d9aaaec7` | `archive/branch/preserve-20261228/integration-final-20261219` |
| `recover/catalog-on-main` | `8c4bbdd2` | `archive/branch/preserve-20261228/recover-catalog-on-main` |
| `wip/r3-agent-recovery-20261219` | `6e5c1dec` | `archive/branch/preserve-20261228/wip-r3-agent-recovery-20261219` |
| `wip/r3-agent-recovery-20261219-r2` | `720a04a0` | `archive/branch/preserve-20261228/wip-r3-agent-recovery-20261219-r2` |
| `wip/r3-agent-recovery-20261219-r3` | `469306a2` | `archive/branch/preserve-20261228/wip-r3-agent-recovery-20261219-r3` |
| `wip/r3-tablet-t16-20261219` | `c96152d2` | `archive/branch/preserve-20261228/wip-r3-tablet-t16-20261219` |

Presence confirmed with
`git ls-remote --tags origin 'refs/tags/archive/branch/preserve-20261228/*'`.

### 2.3 Reachable from existing archive tags (2026-12-21)

Every other non-main local branch tip is an ancestor of either
`archive/pre-consolidation-2026-12-21` (`38a092d0`) or
`archive/post-consolidation-2026-12-21` (`a3f3fef1`):

- `backup/main-pre-squash-2026-12-17` (`5c8d7958`, extra tag `backup/pre-squash-2026-12-17`)
- `ci/providers-catalog-reconcile` (`9a92d8c2`)
- `deliver/r2-repair-integration` (`abebbf31`)
- `feat/build-living-signature` (`4f269b31`)
- `feat/build-preview-workspace` (`1eb52689`)
- `feat/engineering-golden-redesign` (`0b09543d`)
- `feat/free-ai-universe-isolated` (`025a1140`)
- `feat/knoux-signature-transition-performance` (`0c7449ea`)
- `feat/market-agents-data` (`a0b30ca8`)
- `feat/market-agents-integration` (`655d5cbc`)
- `feat/proof-lab-auth-dashboard` (`457de90e`)
- `fix/auth-callback-public-origin` (`bfb3b21f`)
- `fix/build-visual-parity` (`5000dd8d`)
- `integration/knoux-main` (`e9d489c1`)
- `integration/knoux-main-linear` (`4dfa8da7`)
- `integration/main-reconciliation` (`229eeb9e`)
- `integration/studio-v2-base` (`d61a1095`)
- `recovery/local-main-tree` (`cdad5411`)
- `recovery/software-universe-bafc4ba` (`bafc4bab`, extra tag `archive/branch/recovery/software-universe-bafc4ba-not-ready`)

The 2026-12-21 consolidation judged these historical generations superseded by
`main`; this inventory re-verified only reachability and left them untouched.

## 3. External copies outside the canonical checkout

### 3.1 `K:\Knoux Projects\_Integration\knoux-store-visual`

A separate clone parked on its own `main` at `7bc5cc75` (2026-12-19 merge
commit), hosting three worktrees whose branch tips (`52265468`, `7539e995`,
`634175c4`) are already ancestors of `archive/pre-consolidation-2026-12-21`.
Relative to its own stale `origin/main` (`4df88577`) its tree differs by
exactly one file: `qa/owner-curation/integration/report.json` (`A`, 1961
lines), added in `5226546` (“wip: preserve uncommitted work (handoff
20261219)”). That is a 2026-12-06 local capture report (`generatedAt
2026-12-06T13:10:23Z`, base `http://127.0.0.1:3113`) whose referenced
`qa/owner-curation/integration/*.png` screenshots were never committed and do
not exist in any tree checked. It is historical QA evidence, not product
code, and `main` carries the newer curated `qa/owner-curation/{before,after}`
reports. Decision: keep the clone untouched; preserve the single unique file
out-of-tree in the evidence folder
(`owner-curation-integration-report-7bc5cc75.json`, SHA-256 above) rather
than merging stale output into `main`.

### 3.2 `K:\Knoux Projects\KNOuX Store\Base\knoux-store`

A nested clone at `ef2b0dfa` with zero tracked modifications and 92 untracked
files, all under `_audit/fix-run/` (agent logs: `_agents-after-fit.log`,
`_agents-after-font.log`, `_build-all-r3.log`, `_build-film-baseline.log`, …).
Preserved in place, untouched; not part of the canonical working tree.

## 4. Dirty tracked files at the snapshot

| Path | Classification | Convergence action |
|---|---|---|
| `src/components/navigation/KNOUXParticleWordmark.tsx` | Real product fix: signature phase latch advances at most one painted beat per frame | Commit in the navigation fix commit on `main` |
| `e2e/awakening.spec.ts` | Test-harness fix: hydration retry for the header key handoff | Same commit |
| `e2e/starfield-build.spec.ts` | Test-harness fix: Assistant/composer entry follows the real 900px container breakpoint | Same commit |
| `e2e/signature-transition.spec.ts` | Test-harness fix: install the RSC stall gate before navigation; assert recorded phase beats | Same commit |
| `e2e/routes.spec.ts` | Test-harness fix: a visible navigation toggle now counts only when the region it controls carries a `<nav>` (the R3 Sentinel dock was the first visible `[aria-controls][aria-expanded]` match and has no `aria-label`) | Same commit |
| `e2e/home-cinema.spec.ts` | Test-harness fix: the embed fixture is released by a gate instead of a 750 ms timer, so the pre-load still assertions cannot race a slow runner | Same commit |
| `next-env.d.ts` | Local `.next-e2e` build regenerated the tracked `.next-verify/types` references into `.next-e2e/types` | Excluded from commits; restored from the saved HEAD blob after verification |
| `tsconfig.json` | Local `.next-e2e` build appended `.next-e2e/types/**/*.ts` and `.next-e2e/dev/types/**/*.ts` to `include` | Excluded from commits; restored from the saved HEAD blob after verification |

## 5. Untracked files (3,000 entries at 20:10 local)

None were deleted or staged. Grouped by owning directory:

| Count | Path prefix | Nature | Decision |
|---|---|---|---|
| 2,758 | `qa/visual-parity/_ci-desktop-results/` | Downloaded CI job results/logs for investigation | KEEP on disk, out of Git (regenerable external evidence) |
| 68 | `docs/audit/live-2026-12-24/` | Live audit evidence bundle | KEEP in place, not staged (evidence) |
| 30 | `reverify/` | Local re-verification baseline captures | KEEP in place, not staged (evidence) |
| 1 | `.workbuddy-ai/memory/2026-12-20.md` | Another tool's memory file | UNTOUCHED |
| ~143 | `qa/visual-parity/_*.log`, `_*.mjs`, `splash/`, `fau-before/` and other probe outputs | Local probe scripts, logs and captures created by verification runs | KEEP in place, not staged |
| — | `qa/signature-transition/` | Desktop capture output of `signature-transition.spec.ts` | Regenerable test output; keep until post-verification cleanup decision |

`qa/visual-parity` has 732 tracked files; the untracked probe logs are not part
of the tracked visual evidence.

## 6. Convergence changes landed on this branch

Only freeze-compatible repairs were made: one product timing fix and three
e2e harness repairs required to make the required browser checks green.

- **Product** — `KNOUXParticleWordmark.tsx`: the wordmark's semantic phase
  (`reveal → assembly → hold`) now latches one beat per painted frame, so a
  slow mount or stalled frame cannot skip `reveal` or `assembly` before the
  overlay's `dissolution`. `dissolution` and `reduced` still apply
  immediately. Locally verified with repeated runs of
  `signature-transition.spec.ts`.
- **e2e** — `starfield-build.spec.ts`: at 1440px Project Hub the launcher strip
  is visible and the `Assistant` rail tab is hidden by the container query, so
  the helper selects the tab only when the launcher itself is hidden.
- **e2e** — `awakening.spec.ts`: the header key on `/products` is a client
  component that can be clicked before hydration; the test now repeats the
  click until the handoff navigates, only while still on `/products`.
- **e2e** — `signature-transition.spec.ts`: the RSC stall gate is installed
  before `page.goto('/about')` (Next prefetch otherwise races it), the dissolve
  beat is asserted from the recorded phase beats after the overlay leaves, and
  the transition tests carry headroom for slow hosts (120 s test budget, 20 s
  hold/overlay waits, 30 s destination URL waits). Because the wordmark paints
  one beat per animation frame, a loaded host can legitimately take several
  seconds to reach `hold`.
- **e2e** — `routes.spec.ts`: the route-rendering navigation check matched any
  visible `[aria-controls][aria-expanded]` control and asked for its
  `aria-label`. On the R3 shell the first such visible element is the Sentinel
  dock button (no `aria-label`, opens the companion, not navigation), so the
  check returned `null` for every `/build/*` route at mobile widths even though
  the MENU button was visible. A toggle now counts only when it is
  `.mobile-toggle` or controls a region containing a `<nav>`.
- **e2e** — `home-cinema.spec.ts`: the "keeps the authentic still over the
  player until the embed loads" fixture fulfilled the YouTube embed after a
  fixed 750 ms delay. That failed in CI on the tablet project (run
  `52327803772`, job `161838742363`: expected `data-ready="false"`, already
  `"true"`). The fixture now holds the embed request behind a gate until the
  still's pre-load state has been asserted, then releases it.

Local verification evidence (fresh `.next-e2e` build, exit 0; server on
`127.0.0.1:3311`, restarted with `NEXT_DIST_DIR=.next-e2e` because an earlier
server had silently been serving the stale `.next-verify` build):
`qa/visual-parity/_build-r3fix2.log`, `_d-starfield-build.log` (2 passed),
`_d-awakening2.log` (2 passed), `_d-awakening3.log` (11 passed, 2 mobile-only
skipped), `_d-suspects3.log` (template overflow 13+13 passed, home wing
mobile passed, build-cinematic 3 passed, a11y keyboard 3 passed),
`_d-build-routes-mobile2.log` (7 passed), `_d-sig-all2.log` (desktop 9 passed,
tablet 1 passed, mobile 2 passed; home-cinema 8 passed in each project),
`_d-checks.log` (lock gate, lint, typecheck, unit tests).

Fix commits: the product change and the e2e harness repairs are committed
separately on `main` immediately after this inventory; the exact SHAs are the
two commits titled `fix(navigation): paint every signature phase before
dissolution` and `test(e2e): stabilise hydration, R3 navigation and gated
transition/film checks`.

## 6b. Round 2 (2026-12-29): CI blockers, hub layout repair, origin/main merge

CI run `52354441191` on `179e3ede` was green in every job except two browser
jobs: **Browser (desktop)** (8 failures in `build-generator-visual.spec.ts`:
1600x1000, 1440x900, 1366x768, 1280x800, 430x932, 390x844, 375x812, 360x800)
and **Browser (mobile)** (`accessibility.spec.ts` keyboard focus indicator on
`/build`; `build-cinematic.spec.ts` real-preview spec timing out on the hidden
Route select). Root causes and fixes:

- **Mascot dock / assistant launcher.** The fixed Living Sentinel dock
  (136x207 at bottom-inline-end above the footer) covered the rail's KNOuX
  Assistant card — the hub's only assistant entry point — at 1600/1440/1366/1280
  and intercepted the click after a plan run (PLANNED adds the plan banner row).
  The dock is now a compact single row (64px figure + caption pill beside it,
  `dockActions` hidden, `details` popover anchored above) docked above the 28px
  footer: 64x81 at rest, ~260x81 when the caption is present.
  `MascotDock`/`MascotRuntime` split the old `shy` state into `shy` (dim the
  non-interactive layers while over any interactive element) and `dodge` (step
  the whole dock aside only when the pointer is over another control, never on
  its own hover) so the hit target can never flee the pointer.
- **Rail / hub layout.** `.rail` reserves a 30px bottom strip; the assistant
  card uses natural height (`align-self: start`, `height: auto`, two rows);
  `.hubDeployment` gets an explicit 4-row grid (`auto auto auto minmax(0,1fr)`)
  and the deployment targets became one legible row each (name start, state
  end) instead of three wrapping letter-by-letter tiles. Height ladders at
  <=1000/960/860/800/790px compact the rail, hero, quick row and registry
  strip; tableted registry strip becomes tabbed at container <=1080px; short
  phones (<=520) fold the second fact row and compact rhythm; `.r3-plan-banner`
  / `.dev-access-note` reserve the Sentinel corner on desktop and narrow widths.
  `visual-r3.css` bars/footer: footer facts now ellipsize (`flex: 1 1 auto;
  min-width: 0; overflow: hidden`) and the mobile footer no longer collides.
- **Accessibility.** `.projectSearch:focus-within` now also draws an outline
  (`outline: 2px solid var(--warm-4)`), so the `/build` search input reports a
  visible focus indicator in the keyboard walk.
- **Studio preview header.** At <=600px the route `<select>` is no longer hidden;
  the header wraps into two compact rows so both selects stay usable on phones.
- **e2e contracts.** `build-generator-visual.spec.ts` dismisses the mobile
  navigation drawer by clicking the backdrop's right edge (the drawer covers
  the backdrop centre at 360-430px) and asserts the drawer closes;
  `build-cinematic.spec.ts` dispatches the inspector click on the iframe's `h1`
  inside the same-origin document (the fitted 1440px iframe is wider than a
  phone pane, so Playwright's scroll-into-view aimed outside the visible
  stage). The accessibility hydration wait edit was reverted (fixed in CSS).

**Merge of `origin/main`** (`ff854541` dependabot #240 + `9ce69a4b` #238) into
local `main`: conflicts only in `package.json` / `package-lock.json`.
Resolution keeps our added packages (`@iconify-json/logos`,
`@iconify-json/simple-icons`, `d3-geo`, `topojson-client`, `world-atlas`, and
their `@types`) and accepts the dependabot bumps (`@supabase/supabase-js`
2.121.0, `@vercel/connect` 3.0.8, `three`/`@types/three` 0.188.0, `pglite`
0.6.4, `@playwright/test` 1.66.1, `next` 16.5.3, `eslint` 10.17.0, `knip`
6.58.0, `postcss` 8.5.35, `libphonenumber-js` 1.13.19); `engines.node` stays
`24.x`, `type: module` kept, `requirements-signal.txt` follows `origin/main`.
`npm install` re-synced `node_modules`; lock root lists 24 deps / 16 devDeps.

**knip fix.** The delivery branch had dropped `"supabase/**"` from `knip.json`'s
ignore list (present on `origin/main`), so `npm run audit:dead` failed in CI
run `52526504857` on the two Deno edge functions (jsr/npm specifiers). Commit
`e81c7a8e` restores the ignore entry; `npx knip` exits 0 locally.

Commits in this round on local `main` (pushed to `delivery/unified-2026-12-25`):
`64f02c42` merge, `e81c7a8e` fix(knip).

Local verification (fresh `.next-e2e` build with `NEXT_PUBLIC_KX_TEST_HOOKS=1
VERCEL_ENV=production`, server restarted on 3311 with `NEXT_DIST_DIR=.next-e2e`
after the merged install): `build-generator-visual.spec.ts` desktop 12/12
passed (twice: pre-merge and post-merge), `build-cinematic.spec.ts` mobile
"Real local preview loads…" passed (21.3s) and desktop 12/12 passed,
`accessibility.spec.ts` mobile keyboard passed (34.1s) and desktop keyboard 2/2
passed, `mascot.spec.ts` desktop 6/6 passed, `routes.spec.ts` composition +
`starfield-build.spec.ts` + `build-model-control.spec.ts` 4/4 passed, mobile
batch 4 passed / 1 skipped. Static gates on the merged tree: locks exit 0,
lint exit 0, `tsc --noEmit` exit 0, unit tests 1464/1464, `audit:colors` PASS,
`audit:logical-css` PASS, `knip` exit 0, `npm run build` exit 0.

**Round 2 addendum (SonarCloud gate).** CI run `52537041373` on `edb9469a`\ncompleted **success**: all eight Verification jobs green (verify, Browser\ndesktop/tablet/mobile, V4, local bridge, MCP gateway, CodeQL). The only\nremaining required check was `SonarCloud Code Analysis`: its Quality Gate\nfailed solely on `new_reliability_rating` (actual 3 = C, required A).\nSonarCloud API for PR #236 showed 377 open issues of which exactly 2 were\nBUG — `css:S4656` duplicate `font-size` / `line-height` in the `.bubble`\nrule of `src/components/mascot/mascot.module.css` (lines 179-180, introduced\nby the Round 2 dock compaction; the later 13px/1.5 declarations always won\nthe cascade). Commit `dde79f8f` removes the dead 12px/1.45 pair\n(rendering-identical) so new code carries 0 bugs; local locks gate,\n`audit:colors` and `audit:logical-css` all exit 0. This record and the fix\nare pushed together to `delivery/unified-2026-12-25` for re-analysis.\n\n## 7. Storage notes (not yet cleaned)

No cleanup was performed at the time of this inventory. Recorded local
regenerable build directories in `Base`:

| Directory | Size |
|---|---|
| `.next-verify` | ~1.36 GB |
| `.next-dev` | ~1.0 GB |
| `.next` | ~585 MB |
| `.next-e2e` | ~223 MB |
| `.next-fauverify` | ~175 MB |
| `.next-splash` | ~171 MB |
| `.next-fau` | ~114 MB |

Plus `e2e/.artifacts-*` directories produced by local Playwright runs (26
directories, ~106 MB at snapshot). The existing manifest of previously removed
e2e artifacts is
`D:\Temp\opencode\knoux-e2e-artifacts-manifest-2026-12-28.txt` (713
directories, 39,322 files). Any cleanup must record a size/SHA manifest
first, keep the verified source and evidence, and prove the build still
passes afterwards.
