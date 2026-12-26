# POST-FIX REPORT — KNOuX Store — resume 2026-12-25

Branch `main`, local only (no push per task rule). Commit chain this run:

| Stage | Commit | Subject |
|---|---|---|
| P1 | `6cba8555` | unit test expectation 401 (previous session) |
| P2 | `51532b2b` | knip dead code removal (previous session) |
| P3 | `3563a814` | asset budget (previous session) |
| P4 | `575e1956` | axe: all 17 routes cleared (previous session) |
| P8 stage 1 | `79d06a2d` | /store mobile overflow root fix + footer 48px tap targets |
| P5 | `31987b90` | guests skip workspace APIs — no 401 console spam |
| P6 | `8de52c63` | RLS flags verified false positives (docs) |
| P7 | `9cf686e0` | /v1 404s verified by-design (docs) |

## Status per item

### P1 — unit test expectation — IMPLEMENTED, VERIFIED
401 is the correct behavior for a guest hitting the cookie-gated build API.
Tests: **1464/1464 pass, exit 0** (2026-12-25, three runs this session).

### P2 — knip dead code — VERIFIED
`npx knip` **exit 0** at current HEAD (re-measured 2026-12-25). The
`ANONYMOUS_SESSION` unused-export note from the 2026-12-24 p5 gate run was
cleaned before the P5 commit; current `src/lib/build/session.ts` contains no
such export.

### P3 — asset budget — VERIFIED (by p3 gate run)
`npm run audit:assets` exit 0 (see `gates/postfix/p3-audit-assets.log`,
103 files, limit respected). Rebuild this session also passed.

### P4 — axe violations — VERIFIED
`p5-verify.json` desktop probe: axe violations = 0 on `/build/ai/usage`,
`/build/engineering`, `/build`, `/build/hub`, `/build/ai/arena`.

### P5 — console 401 spam — IMPLEMENTED, VERIFIED
Build session now carries `canRead` (deployment policy), skips the identity
round-trip without a session cookie, and guest pages skip protected fetches
(rendering an AUTH REQUIRED state). No API guard opened. Live evidence:
worst offenders 8/7/6/5/6 console errors → **0** (`p5-verify.json`).

### P6 — RLS — VERIFIED (0 unprotected tables)
All 6 flags are scanner artifacts (comment text, `on delete` clauses,
schema-qualified table the `public.`-only regex cannot see — the private
table HAS RLS enabled plus revokes, and `storage.objects` is the Supabase
bucket pattern). Evidence: `P6-RLS-VERIFIED.md`. No fake RLS created.

### P7 — backend API 404 — VERIFIED (by design, no fix)
`knoux-api` (external service) defines plans and artifacts as per-id
resources; no list handlers exist by contract. Re-verified live with the
audit API key: control route 200, both paths 404. `P7-API-404-VERIFIED.md`.

### P8 — visuals — stages 1 + 2a IMPLEMENTED, VERIFIED; remainder OPEN
Stage 1 (committed `79d06a2d`, evidence `evidence/postfix/P8-EVIDENCE.md`):
- `/store` 390px overflow **16px → 0** (root cause: `.store::before` glow
  bleed `clamp(-4vw,-40px,-16px)` escaping a full-bleed section; fixed
  below 820px; desktop composition untouched). Measured before/after.
- Mobile screenshots showing the mascot = **first-visit intro film capture
  timing** (film state machine `film → home` observed live; host stays
  mounted as corner mascot). No z-index/canvas defect. No code change.
- Footer division links hit boxes **14px → 48px tall**, visual layout
  pixel-identical (padding + equal negative margin).
- `alt=""` images on `/products` (19) and `/build` (4): verified decorative
  inside labeled buttons/links — correct pattern, no change. Broken images 0.
- Splash: first-visit film plays with no skip/Escape by owner rule;
  `?splash=off` bypass; failures leave the site usable. Verified by code
  review + live state observation.

Stage 2a (committed `5c588b03`):
- `button.mobile-toggle` (header, every route) 59×16 → **63×48** (padding +
  equal negative block margins, ≤860px and ≤1100px).
- Sentinel records controls on `/products` via the existing pointer:coarse
  block: `sr__record-activate` 45×19 → **65×47**, `sr__record-link` 80×12 →
  **96×48**. `/products` route tapSmall count 91 → **81**.
- `/store` hero kicker cleared the fixed header: `.store` padding-top 84px
  below 600px (kickerTop 84 vs headerBottom 68, measured; screenshot
  `p8-s2-shots/mobile_store_s2.png`).
- Non-defect: `constellation__node` 13×3px probe reading is an entry-
  animation artifact — settled size 52–74 × 84–89px (products-settle.mjs).

Stage 2b/2d (2026-12-25) — global text floor + shell hit areas:
- Every CSS font-size rule < 10px in crawled page content raised to 10px:
  152 rules in globals.css + 108 across 16 component modules. Remaining
  <10px rules are only in the awakening intro-film overlays (by design).
- Ultra text (<10px) measured on mobile: /products 193→28, /creative 24→0,
  /store 12→0, /web 28→0, /engineering 13→0, /growth 30→7.
- Shell hit boxes to 48px on touch/small screens: page crumbs (45/route),
  signal-rail links (43/route), actions and tags (border-preserving
  pseudo-element overlays), brand, footer logo, header replay. A +4px row
  overflow this introduced on /growth (nowrap rail) was measured and fixed
  with vertical-only margins — overflow 0 on all nine probed routes.
- Route tapSmall (before → after): /store 39→35, /products 91→75,
  /creative 83→79, /web 60→49, /growth 60→50, /engineering 74→71.
  Evidence: p8-s2d.json, p8-s2-shots/mobile_growth_s2d.png.

Stage 2 remainder OPEN (next session):
- Per-route tap targets < 48px: `/products` 81, `/creative` 83,
  `/engineering` 74, `/web` 60, `/growth` 60, `/build/free-ai-universe` 60
  (page-specific catalog rows at ~18px height — per-route design pass).
- Tiny text < 11px on `/products` (286 tiny / 193 ultra), `/wordpress/*`,
  `/work`, `/command/*` (raise < 10px first, then < 12px).
- `/store` mobile: hero kicker under the fixed transparent header — FIXED in
  stage 2a (`5c588b03`).

## Gates (2026-12-25, this session)

| Gate | Result |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 |
| `npm test` | 1464/1464, exit 0 |
| `npm run build` (.next-verify) | exit 0 ×2 |
| `npx knip` | exit 0 |
| live probes (postfix-probe.mjs) | exit 0, evidence JSONs committed |

## Decisions required from owner

1. **Push**: ~95 local commits on `main`, no push (task rule). Authorize push
   route when ready.
2. **P8 stage 2 scope**: continue tap-target/tiny-text work route by route
   (large surface; footer + /store done), or accept documented state.
3. **knoux-api list endpoints** (`/v1/plans`, `/v1/workspace/artifacts`):
   adding list handlers belongs to the external backend project
   (`E:\KNOUX\06_ASSISTANT\Backend`), not this repo.
