# KNOUX Store — Visual Tokens (Phase 0 extraction)

Baseline source: `src/app/globals.css` at HEAD `c30fb943122f06fb34788d4b53d1647f1ed94ef2`.
The file is the global authority for the current site vocabulary. The Build shell adds a small set of aliases and page-scoped component tokens; they are listed separately and must not be promoted to global tokens without an explicit decision.

## Palette — existing global CSS variables

| Token | Current value | Usage / constraint |
|---|---|---|
| `--bg` | `#08090a` | Near-black canvas |
| `--surface` | `#101113` | Primary surface |
| `--surface-2` | `#16171a` | Raised surface |
| `--panel` | `#0d0e10` | Panel surface |
| `--panel-2` | `#0b0c0e` | Deep panel |
| `--text` | `#f1eee8` | Primary copy |
| `--text-dim` | `#b8b5b4` | Secondary copy |
| `--muted` | `#9a9899` | Muted copy |
| `--dim` | `#8a8c8f` | Lowest contrast global text token; existing comment records 4.77:1 on `--bg` |
| `--line` | `#292a2d` | Architectural divider |
| `--line-soft` | `#1c1d20` | Subtle divider |
| `--line-strong` | `#3d3e43` | Emphasis divider |
| `--violet` | `#a78bfa` | Restrained identity signal |
| `--violet-dim` | `#a5a0c8` | Secondary violet |
| `--violet-soft` | `#d8b4fe` | Light violet accent |
| `--vivid` | `#a855f7` | Saturated accent; use only where existing surfaces do |
| `--vivid-hot` | `#c084fc` | Highlight |
| `--vivid-deep` | `#7c3aed` | Deep accent |
| `--magenta` | `#e879f9` | Limited secondary accent |
| `--signal-green` | `#86efac` | Positive status |
| `--signal-amber` | `#fbbf24` | Warning status |
| `--signal-red` | `#c98d7d` | Error/status alias |

The global source comments document the contrast correction for `--dim` and `--violet-dim`. Do not regress essential copy to the older low-contrast values.

## Typography — existing stacks

| Token | Current value |
|---|---|
| `--sans` | `Arial, Helvetica, sans-serif` |
| `--mono` | `ui-monospace, SFMono-Regular, Cascadia Mono, Menlo, Consolas, monospace` |
| `--font-mono` | `var(--mono)` |
| `--serif` | `Georgia, Times New Roman, serif` |

The global root does not expose a central type-size scale. Existing page styles use measured values and `clamp()`; do not invent a new global type scale in Phase 0. Batch 1 must record actual reference and rendered h1/lede/label sizes per Build surface before making changes.

## Spacing, geometry and borders

| Token | Current value |
|---|---|
| `--space-1` through `--space-10` | 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px |
| `--radius-0` | 0 |
| `--radius-xs` | 2 px |
| `--radius-sm` | 4 px |
| `--rail` | 74 px |

Current Build OS alias in `src/components/build/workspace/build-os.css`:
- `--bo-rail: 76px`
- `--bo-line: var(--line)`
- `--bo-line-bright: var(--line-strong)`
- `--bo-line-faint: color-mix(in srgb, var(--line) 55%, transparent)`
- `--bo-ink: var(--text)`, `--bo-ink-2: var(--text-dim)`, `--bo-ink-3: var(--muted)`, `--bo-ink-4: var(--dim)`
- `--bo-violet: var(--violet)`, `--bo-violet-soft: var(--violet-soft)`, `--bo-green: var(--signal-green)`, `--bo-amber: var(--signal-amber)`, `--bo-red: #c98d7d`
- `--bo-sans: var(--sans)`, `--bo-mono: var(--mono)`

The Build Provider Hero has local-scoped values in `src/components/build/providers/provider-hero.module.css`:
- `--line: rgba(196, 164, 255, .22)`
- `--panel: rgba(23, 13, 42, .78)`
- `--violet: #a855f7`, `--violet-soft: #c084fc`, `--muted: #b9a7d6`, `--dim: #a99bc4`

Build signature local motion tokens in `src/components/build/dev/build-signature.css`:
- `--kn-ease: cubic-bezier(.16, .84, .34, 1)`
- `--kn-spring: cubic-bezier(.22, 1.18, .32, 1)`
- local rail colors are component-scoped, not global aliases.

## Material, shadow and blur

Existing global recipes:
- `--glass-line: rgba(216, 180, 254, 0.5)`
- `--glass-bg: linear-gradient(160deg, rgba(58, 28, 105, 0.66), rgba(17, 9, 34, 0.82))`
- `--glass-glow: 0 24px 70px rgba(0,0,0,.55), 0 0 42px rgba(168,85,247,.22), inset 0 1px 0 rgba(243,232,255,.28), inset 0 0 38px rgba(168,85,247,.12)`

These are pre-existing site-wide tokens; they are not permission to add glass or glow to every Build surface. The accepted Build reference language is matte graphite, off-white, restrained lavender and thin architectural borders. New work should prefer the local system tokens and use blur/glow only where the assigned primary reference demonstrates it.

## Motion and reduced-motion behavior

- Global `@media(prefers-reduced-motion: reduce)` sets animation and transition duration to `.01ms`, forces scroll-behavior auto, and removes backdrop filters.
- Existing arrival/copy components contain separate reduced-motion overrides to reveal text without waiting for an animation.
- Build signature defines the two easing tokens above; other Build components contain page-scoped timings.
- No global motion-duration token exists in the inspected root. Batch 1 must not invent one; document any measured, route-scoped motion decision in DECISIONS.md.

## Direction and responsive rules

- The global source has no universal RTL switch. Direction is owned by route/component language state.
- Growth Campaign Studio and WordPress Arabic Studio are the present RTL visual references. Other Arabic-capable routes require derived RTL review; do not claim reference parity for RTL where no owner reference exists.
- Required widths from the master prompt: 320, 360, 390, 768, 1024, 1280, 1366, 1440 and 1920 px.
- The Build component CSS contains local media queries; responsive behavior must be captured from the production build rather than inferred from token names.

## Phase 0 policy

No CSS token was changed by this extraction. One-off CSS values that already exist in a reference-matched page are not globally normalized in Phase 0. A future change must cite the exact route, reference, existing token, measured delta and reason.
