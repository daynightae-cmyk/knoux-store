# KNOUX MARKET + AGENTS — DEFECT AND ASSET MATRIX · 2026-12-12

Statuses are the only three the mission allows: **VERIFIED**, **INCOMPLETE**, **BLOCKED**.

## 1. PR #205 gate defects

| ID | Area | Severity | Root cause (evidence) | Repair | Evidence | Status |
|---|---|---|---|---|---|---|
| D-01 | dependency audit | P0 | `src/lib/market-agents/types.ts` imports `zod`, absent from `package.json` — knip log: `zod  src/lib/market-agents/types.ts:1:19` | declared `zod@^4.6.7` (installed version) as a direct dependency | `package.json` diff, knip clean locally | VERIFIED locally |
| D-02 | dead code | P1 | `assetCoverage()` exported, no consumer — knip log line | removed the export; category artwork is now consumed by the home tiles instead | knip: no unused exports | VERIFIED locally |
| D-03 | Playwright routes | P0 | new `/build/market/templates/[slug]` and `/build/agents/[slug]` made family `build` dynamic, but `SEGMENT_SAMPLES['build']` cannot describe both — CI: *"No real slug is registered for /build"* | added `PATH_SAMPLES`, keyed by longest static prefix, sourced from the registry so the sample is a published route | `e2e/routes.ts` | VERIFIED locally; CI pending |
| D-04 | Sonar reliability | P0 | 22 new-code issues: S4624 nested template literal, S6479 index key, S4138 index-only loop, S6819 `role=group`, S9440 unguarded transitions, S6759 mutable props, S6749 redundant fragments | nested literal → helper; stable keys; `fieldset/legend`; transitions moved behind `prefers-reduced-motion: no-preference`; `Readonly<>` props; fragments unwrapped | Sonar API issue list (22) → re-scan pending | INCOMPLETE (awaiting re-analysis) |
| D-05 | Sonar duplication | P0 | card and hero markup repeated across home, catalogue, related and directory surfaces | extracted `shared/cards.tsx` (TemplateCard, AgentCard) and `shared/hero.tsx` (SectionHero); four call sites now import them | diff | INCOMPLETE (awaiting re-analysis) |
| D-06 | dependency vulnerabilities | P2 | 4 low-severity transitive `minimatch` advisories | not modified — transitive through the test toolchain, and the audit step reports them as low | CI log | INCOMPLETE (pre-existing) |

## 2. Artwork coverage (real files only)

| Group | Required | Present | Missing | Status |
|---|---:|---:|---|---|
| Heroes | 2 | 2 | — | VERIFIED |
| Categories | 7 | 4 (`ui-kits`, `portfolios`, `websites`, `dashboards`) | `3d`, `motion`, `knoux-first-party` | BLOCKED — provider returned *"Upstream service busy"* (code 3003) on the fourth request |
| Templates | 18 | 0 | 18 | BLOCKED — same provider limit |
| Agents | 20 | 0 | 20 | BLOCKED — same provider limit |

Rules honoured: no letter monogram is presented as final artwork in the data model — the
fallback is an explicit "registry artwork not generated yet" slot; the manifest lists only
files that exist, with real dimensions, byte size and SHA-256.

Manifest: `public/images/market-agents/manifest.json` — 6 entries, each resolving to a real
WebP. Typed view: `src/lib/market-agents/assets.generated.ts`.

## 3. Functional state (honest)

| Surface | Real behaviour | Not claimed |
|---|---|---|
| Market home / catalogue | real registry records, search, category filter, sort, detail links | price, rating, download count |
| Template detail | real manifest fields, licence rights, slots, install/use steps | checkout / install |
| Library | real empty state, real counts (0 owned) | owned or saved items |
| Creator Studio / Remix | real package inspection in a three-pane workbench | authoring save / remix execution |
| Agents directory / profile | 20 real definitions, capabilities, tools, approval, budget, workflows | agent execution |
| Agent Studio / Workflows | 8 real DAGs with derived levels and approval gates | run history, orchestration |

## 4. Verification evidence

- `tsc --noEmit` — clean.
- `eslint` on the new surfaces — clean.
- `knip` — clean.
- `next build` (Turbopack, isolated `.next-mkt`) — 0 errors; 10 routes + 5 APIs emitted.
- Playwright capture, 1672×941, 10 routes — all `200`, `scrollWidth == clientWidth`, one `h1`
  each, only the expected anonymous `401` in console.
- Preview: `http://localhost:3400`.

## 5. Not started in this pass (explicit)

Build creation workspace redesign, composer/model-picker rework, generation immutability,
Project Preview runtime, Lab OAuth/synchronization repair, AI Command Center separation,
singularity transition, Windows/Android packaging. These are in the master directive and
remain **INCOMPLETE** — no claim is made about them here.