# P8 - Visual Recovery Evidence (stage 1 + stage 2a/2b/2d)

Measured: production build on `http://127.0.0.1:3457` (`.next-verify`), Playwright 390×844 `isMobile`, HEAD `575e1956` + working-tree fixes.

Raw evidence: `p8-before.json` (before), `p8-after.json` (after), screenshots in `p8-before-shots/` and `p8-after-shots/`.

---

## 1) `/store` mobile 390px — horizontal overflow 16px — FIXED (root cause)

### Measurement (before)
- `scrollW=406`, `clientW=390`, `overflow=16` — reproduced live (`p8-before.json`, row `/store`).
- Only route of 33 mobile routes with horizontal overflow (matches the 2026-12-24 audit).

### Root cause (measured, not assumed)
`src/components/store/store.module.css` — `.store::before` (decorative violet glow):

```css
inset: 0 clamp(-4vw, -40px, -16px) auto;
```

- At 390px: clamp → `-15.6px` on both inline sides. The `.store` section is full-width
  (its `max-width:1360px` margin is 0 below 1361px), so the glow escapes the viewport
  by ~15.6px → genuine `scrollW≈406`.
- At 1440px desktop there is no overflow because the section's auto margins
  (`(1440-1360)/2 = 40px`) exactly absorb the 40px bleed — the glow ends at the
  viewport edge. This is why only mobile showed the defect.
- Secondary effect: mobile Chromium shrink-to-fit zoomed the page out
  (`window.innerWidth=406` vs `visualViewport.width=390`, `html.scrollLeft=-15`),
  which shifted every element (`main`, `footer`, canvases) uniformly — the shifted
  rects in the probe output are the symptom, not the cause.

### Fix
In the existing `@media (max-width: 820px)` block of `store.module.css`:

```css
.store::before { inset-inline: 0; }
```

Below 820px the section is full-bleed, so the glow stays inside the section. The
desktop composition (glow bleeding to the viewport edge at wide sizes) is untouched.
The radial gradients fade to `transparent` at 66–70% well before the edges, so the
visual change at mobile widths is negligible.

## 2) Mobile screenshots showing the mascot/ambient scene — root-caused, no code change

The audit's `mobile_store.png` (and several old mobile shots) showed the first-visit
intro film scene (Living Sentinel + Earth + rain) instead of route content.

- Fresh probe (`p8-before-shots/mobile_store.png`) captured the REAL route content
  (hero, catalogue panels, cart controls) after waiting for the intro to finish.
- Cause: capture timing during the first-visit intro film (`KnouxIntroV3` +
  `knoux-identity.iife.js` runtime plays the film on first visit, covering the
  viewport while it runs; `firstVisitOnly: true`, no skip/Escape by owner rule).
  The old crawl screenshotted routes while the film was still playing.
- No fixed canvas / ambient layer / z-index defect hides mobile content — verified
  by DOM measurement: content exists and is interactable under the film.
- Splash/Escape/reduced-motion: the V3 intro writes `knoux_seen` only when the film
  finishes; `?splash=off` bypasses it entirely; failures leave the site usable
  (documented owner rules in `KnouxIntroV3.tsx`).

## 3) Tap targets < 48px — footer nav fixed (stage 1)

Measured before: `/store` tapSmall=41, top offenders = footer-division links at
16×14px (`a "النمو"`, `a "البناء"`, …, 9px font).

Fix (`src/app/globals.css`, existing `@media(max-width:760px)` block):

```css
.footer-bottom nav{gap:0 20px}
.footer-bottom nav a{padding:17px 10px;margin:-17px -10px}
```

Hit box becomes ≥48px tall while the visual layout is pixel-identical
(padding + equal negative margin). Remaining per-route small controls
(`/products` 94, `/creative` 86, …) are stage-2 work.

## 4) Images without alt — verified decorative, correct as-is (no change)

Live inspection (`scripts/alt-diag.mjs`):

- `/products`: 0 images missing the alt attribute; 19 images with `alt=""`.
  All are product-art thumbnails inside buttons/links that carry visible text
  (`BUTTON.constellation__node "ONE"`, market buttons "KNOUX ONE", "Forge", …).
  `alt=""` is the correct pattern — a descriptive alt would duplicate the button
  label for screen readers.
- `/build`: 4 images with `alt=""` inside `A.libraryArt` links whose visible text
  names the template ("KNOUX 3D Artist Portfolio", …) → decorative, correct.
- Broken images: 0 on all routes.

## Status

| Item | Status |
|---|---|
| /store 390px overflow | FIXED — VERIFIED after-probe |
| Mascot-on-mobile mystery | ROOT-CAUSED (capture timing) — documented |
| Footer tap targets | FIXED — VERIFIED after-probe |
| Per-route tap targets (products/creative/…) | OPEN — stage 2 |
| Tiny text <11px on /products, /build/*, /wordpress/* | OPEN — stage 2 |
| alt="" images | VERIFIED correct (decorative) |
| Splash first-visit/skip/Escape/reduced-motion | VERIFIED by code review + live probe |
| Mobile hero kicker under fixed header (/store) | OPEN — stage 2 |

## After measurements (p8-after.json + store-after.mjs)

- `/store` mobile 390px: `scrollW=390, clientW=390, overflow=0` (was 406/390/16) ✅
- Clean content screenshot after the intro film reaches `home` state:
  `p8-after-shots/mobile_store_content.png` — full content visible, no clipping,
  mascot back in its corner dock.
- Footer nav link hit boxes on mobile: height **48px** each (was 14px), e.g.
  `{"سيجنال":47×48, "البرمجيات":53×48, "ووردپرس":50×48, "الويب":39×48, "النمو":36×48, "الإبداع":41×48}`.
- Tap-target counts after fix (`p8-after.json`): /store 39 (was 41), /products 91 (94),
  /creative 83 (86), /engineering 74 (77), /web 60 (63), /growth 60 (62),
  /build/free-ai-universe 60 (60). Remaining per-route controls are stage 2.
- Intro film state machine observed live: `film` → `home` after ~30s; host stays
  mounted as the corner mascot afterwards (explains old audit captures).

---

## Stage 2c (2026-12-25) — deep visual composition

**Creative discipline rows (committed `0a9ab342`):**
- Root-caused an inverted hierarchy: markup used `<h3>` for the
  DELIVERABLES/PRINCIPLES eyebrows while CSS styled `.discipline__list h4`
  (matches nothing) — both eyebrows inherited the 40px display size meant
  for the title. Fixed: display style moved to `.discipline h2`
  (clamp 26–42px), eyebrows are 10px mono with a 34px rule accent, and the
  two lists now sit in a two-column grid (1 column < 700px), breaking the
  seven-fold vertical repetition. Verified at 1672×941 and 390×844
  (`p8-s2c-shots/creative_*.png`).

**/build guest view — evaluated, measured, left intact (already strong):**
- Command-center composition with violet/gold edge atmosphere, full
  sidebar, honest zero states ("لا مشاريع بعد", UNKNOWN/WITHHELD labels) —
  matches the owner's visual laws (C1–C7 spirit, no data fabrication).
- Three suspected defects were disproven by live measurement:
  1. broken bidi title "الم Projectو" — actual DOM text is
     "نظرة عامة على المشروع" (screenshot artifact);
  2. "غير م" truncation on Android/Windows chips — actual text
     "غير متاح", overflow: visible, height 15px, nothing clipped;
  3. mascot over the assistant launch button — the dock has
     `pointer-events: none` and `elementFromPoint` at button center
     returns the button itself. No occlusion.

**/growth SystemIndex:** five index rows at opacity 0 until scrolled into
view; verified the reveal fires on `scrollIntoView` (opacity 0 → 1) —
intended reveal-on-scroll, not missing content.

**SignalField (/growth "A signal becomes a system"):** evaluated at real
viewport scale (`growth_signalfield_real.png`) and judged excellent — RTL
readout with display title, INPUT/OUTPUT facts, channel rail with gold
active state. Hover interactivity verified: hovering GR-03 swaps the
readout instantly (`growth_signalfield_hover.png`). Left intact.

**/build/providers + /build/ai:** `/build/ai` is a deliberate 307 redirect
stub to `/build/ai/providers` (verified in the RSC payload:
NEXT_REDIRECT;replace;/build/ai/providers;307). The Providers page is a
full-viewport app shell (no page scroll) — KNOUX MODEL ROUTER stage,
provider rail with honest NEEDS KEY chips, OpenAI detail card with
NOT_CONFIGURED / NOT MEASURED facts and a real status bar. Matches the
owner's data-truth law; left intact. Evidence: `eval_build_providers_top.png`,
`eval_build_ai_top.png` (identical view = correct redirect), `..._mid.png`
(app shell does not scroll).

---

## Stage 2b/2d (2026-12-25) - global text floor + shell hit boxes

**Text floor:** every CSS `font-size` rule below **10px** in crawled page
content was raised to 10px: 152 rules in `globals.css` + 108 rules across 16
component CSS modules (proof-lab, command, wordpress, documents, signal,
kxvpn, i18n, identity, build/dev, navigation). Remaining <10px rules exist
only in the awakening intro-film overlays (`src/components/awakening/*`, 42
rules) — cinematic overlay, not crawled page content, unchanged by design.

**Ultra text (<10px) measured on mobile (before → after):** `/products`
193→28, `/creative` 24→0, `/store` 12→0, `/web` 28→0, `/engineering` 13→0,
`/growth` 30→7, `/command/campaigns` 6, `/wordpress/plugins` 1. Residuals
come from computed styles of dynamic components, not CSS rules.

**Shell hit boxes (padding + equal negative margins under
`(pointer:coarse), (max-width:760px)`; pseudo-element overlays for bordered
controls so the visible border is pixel-identical):**

| Control | Before | After |
|---|---|---|
| `.page-crumb a` (every route) | 48×18 | 48px tall |
| `.signal-rail a` (43 links/route) | ~118×18 | **48px tall** (vertical-only padding — horizontal margins caused a +4px row overflow on `/growth`, measured and fixed) |
| `a.action` | 44px | 44px visible + overlay → 48px hit |
| `.tag--button` | 40px | 40px visible + overlay → 48px hit |
| `.brand`, `.footer-logo`, `.header-replay` | 30/39/44 | 48 |

**Route tapSmall counts (before this run → after, mobile 390px):** `/store`
39→35, `/products` 91→**75**, `/creative` 83→**79**, `/web` 60→**49**,
`/growth` 60→**50**, `/engineering` 74→**71**, `/wordpress/plugins` →77,
`/work` →33, `/command/campaigns` →21. Overflow = 0 on all nine probed
routes (`p8-s2d.json`), console errors 0 everywhere.
Screenshot: `p8-s2-shots/mobile_growth_s2d.png`.

---

## Stage 2a (2026-12-25)

Measured and fixed (all hit-area fixes use padding + equal negative margins or
touch-only media queries, so visual layout is unchanged):

| Control | Before | After | Fix |
|---|---|---|---|
| `.footer-bottom nav a` (every route) | 16×14 | 36–53×**48** | padding 17px + margin −17px (≤760px) |
| `button.mobile-toggle` (header, every route) | 59×16 | 63×**48** | padding 17px 8px + equal block margins (≤860px and ≤1100px) |
| `.sr__record-activate` "إظهار" (/products) | 45×19 | 65×**47** | coarse-pointer padding 18px |
| `.sr__record-link` "REPOSITORY ↗" (/products) | 80×12 | 96×**48** | coarse-pointer padding 18px |
| `/store` hero kicker under fixed header | kicker top ≈26px under 68px header | `.store` padding-top **84px** (≤600px) | clears the header |
| `/products` route tapSmall count | 91 | **81** | footer + sr-panel fixes |

Non-defects verified (no change):
- `button.constellation__node` measured 13×3px by the probe is an **entry-
  animation artifact**; after settle they are 52–74 × 84–89px
  (`scripts/products-settle.mjs` output). Real hit areas are large.

Stage 2 remaining (per-route catalog rows, 18px tall: `/creative` CR-0x rows,
`/engineering`, `/web`, `/growth` division links; tiny-text campaign on
`/products` 286 tiny / 193 ultra and `/wordpress/*`).
