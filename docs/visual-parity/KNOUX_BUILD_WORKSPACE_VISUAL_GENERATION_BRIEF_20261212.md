# KNOUX Build — Gold Visual Language & Image Generation Brief

**Version:** 1.0 · 2026-12-12  
**Purpose:** Prepare the next owner-led image-generation round. This is a visual/asset specification, not permission to replace existing assets or invent product data.

## 1. Visual authority

### Primary composition reference

`K:\Knoux Projects\KNOuX Store\refwork\engineering-stage\engineering-workspace-owner-reference.png`

SHA-256: `AAD7687373FDE94A98637C4B1DCA6A5B7283473A033A50A47EF9FBC9656C2CAD`

Use this as the primary reference for the Engineering/Build workspace composition: stable global header, high-signal status cards, preview region, central creation workbench, contextual project information, and a clear prompt composer.

### Secondary color/interaction reference

`K:\Knoux Projects\KNOuX Store\refwork\providers-stage\after-1672x941.png`

SHA-256: `D6FA8483F020622FE425B63FC3812DEA5C7584D387B59968FDBAAD3E5C031209`

Use this for the Provider page's restrained gold/amber signals, status chips, selection emphasis, and the balance between dark surfaces and readable information.

### Existing art that must remain unchanged

In the PR #205 worktree:

- `public/images/market-agents/hero/market-hero.webp`
- `public/images/market-agents/hero/agents-hero.webp`
- `public/images/market-agents/categories/ui-kits.webp`

These are already registered in `public/images/market-agents/manifest.json`. Do not regenerate, rename, overwrite, or silently replace them.

The ten screenshots in `refwork/market-agents-shots` are visual references, not production artwork. Keep all ten read-only.

## 2. Color and material direction

Use a premium KNOUX night-workspace language:

- Near-black / midnight canvas and charcoal glass surfaces.
- Existing KNOUX violet and nebula atmosphere as secondary identity.
- Warm antique gold / amber as the **primary interaction accent**: active selection, status-card edge, focused control, small badge, progress indicator, and key CTA.
- Ivory/high-contrast text and quiet secondary metadata.
- Brushed gold, champagne-metal edges, restrained glass refraction, soft directional illumination, and carefully controlled depth.

The source token already exists: `--signal-amber: #fbbf24`. Use it as the design anchor for the gold accent. Do not invent a second global palette or turn the entire interface yellow. Violet remains part of the KNOUX identity; gold makes the interactive hierarchy clear.

Avoid cheap neon, saturated rainbow gradients, random glows, excessive blur, heavy gold fills, busy particles behind small text, and stacks of generic cards.

## 3. Workspace composition rules

The actual product interface must be built from real React components and existing data. Image generation must not attempt to generate a fake application screenshot.

- Desktop: a clear Preview zone, central prompt/workbench, and contextual project/status zone. Use a stable top header and a compact set of 4–6 luminous status cards.
- Mid-size: preserve Preview and composer without squeezing labels into tiny chips.
- Mobile: the prompt composer must remain immediately reachable; do not hide the primary creation action behind a low-discoverability tab.
- Model selection belongs in the prompt composer. Its catalogue is an anchored floating popover, not a new panel that pushes content down.
- Preview empty state must remain honest when there is no connected runtime. Artwork may enrich the empty state, but must never pretend to be a running project.
- Use Lucide for interface actions and official provider logos for provider identities. Do not generate provider logos, KNOUX logos, model logos, UI icons, or text labels.

### Optional workspace-only artwork

If the owner wants one image for the disconnected preview state, generate:

- Intake filename: `workspace/preview-empty-state.webp`
- Target after approval: `public/images/build/workspace/preview-empty-state.webp`
- Ratio: 16:9, target 1600×900 or larger.
- Subject: an elegant empty preview chamber / suspended glass canvas / architectural frame, with restrained gold edge lighting and violet ambient depth.
- No screen mockup, no browser chrome, no code, no text, no logos, no fake product interface, no human figures.
- Keep the artwork low-contrast behind UI controls so real labels remain readable.

This image is optional. The workspace should not depend on generated artwork to look premium.

## 4. Market + Agents: exact artwork scope

The authoritative data snapshot is the PR #205 worktree's `src/lib/market-agents/registry/seed.json` and current `public/images/market-agents/manifest.json`.

### Category artwork

There are seven categories, six marked featured. `ui-kits` already has artwork. `dashboards` is not featured and currently has a real icon; do not create a category cover for it unless the product owner explicitly changes that rule.

Generate these five category images:

| ID | Target filename | Visual subject |
|---|---|---|
| `portfolios` | `categories/portfolios.webp` | Premium personal/professional portfolio identity |
| `websites` | `categories/websites.webp` | Complete website / landing-page craft |
| `3d` | `categories/3d.webp` | Sculpted 3D product/object scene |
| `motion` | `categories/motion.webp` | Kinetic light, motion trails, interactive energy |
| `knoux-first-party` | `categories/knoux-first-party.webp` | Signature KNOUX-grade craft, without drawing or altering the official logo |

- Target ratio: 4:3.
- Target dimensions: 800×600 minimum.
- Keep a common lighting/material system while giving each category a distinct silhouette.
- The existing `categories/ui-kits.webp` remains the visual continuity reference.

### Template covers — 18 separate images

Each template receives its own independent 4:3 cover. Use the exact registry ID as the filename. Do not merge them into a contact sheet.

| Registry ID | Intended visual theme |
|---|---|
| `tpl_3d_artist_portfolio` | Artist portfolio / sculptural 3D work |
| `tpl_admin_console` | Premium admin console / control surface |
| `tpl_agency_website` | Agency website / editorial brand system |
| `tpl_analytics_dashboard` | Analytics dashboard / measured data |
| `tpl_character_showcase` | Character showcase / isolated stylized subject |
| `tpl_creative_studio_portfolio` | Creative studio / portfolio composition |
| `tpl_crm_workspace` | CRM workspace / connected relationship map |
| `tpl_dev_portfolio` | Developer portfolio / code craft |
| `tpl_documentation_studio` | Documentation / knowledge studio |
| `tpl_ecommerce_starter` | Commerce storefront / product presentation |
| `tpl_environment_studio` | Environment / architectural world |
| `tpl_interactive_hero` | Interactive hero / dimensional motion |
| `tpl_launch_experience` | Product launch / cinematic announcement |
| `tpl_photographer_portfolio` | Photography portfolio / lens and light |
| `tpl_product_launch` | Product launch / premium product reveal |
| `tpl_product_showcase_3d` | 3D product showcase / dimensional object |
| `tpl_saas_design_system` | SaaS design system / component architecture |
| `tpl_saas_launch` | SaaS launch / connected product ecosystem |

Target: `templates/{registry-id}.webp`, 1200×900 or larger, 4:3. Each cover should express the actual template's purpose, not show a fake UI screenshot or invented copy.

### Agent portraits — 20 separate images

Each agent receives an individual 1:1 emblem/avatar artwork. These are **AI-agent visual identities**, not human portraits. Use distinct abstract 3D forms, tools, architectural symbols, or energy motifs. Never use a single letter K as a fallback and never repeat one generic image across agents.

| Registry ID | Role from the seed |
|---|---|
| `agent_director` | coordinator |
| `agent_strategist` | product_strategy |
| `agent_planner` | task_planning |
| `agent_researcher` | research |
| `agent_architect` | technical_architecture |
| `agent_ux_researcher` | ux_research |
| `agent_ui_designer` | visual_design |
| `agent_brand_director` | brand_identity |
| `agent_design_system` | design_system_engineering |
| `agent_web_builder` | web_assembly |
| `agent_frontend_engineer` | frontend_engineering |
| `agent_fullstack_engineer` | fullstack_engineering |
| `agent_3d_art_director` | 3d_art_direction |
| `agent_3d_creator` | 3d_asset_creation |
| `agent_motion_studio` | motion_design |
| `agent_copy_studio` | content_writing |
| `agent_code_reviewer` | code_review |
| `agent_visual_qa` | visual_quality_assurance |
| `agent_test_engineer` | test_engineering |
| `agent_security_reviewer` | security_review |

Target: `agents/{registry-id}.webp`, 1024×1024, 1:1. Give each role its own unmistakable visual metaphor while maintaining a shared gold/violet/charcoal material system.

### Workflows

There are eight workflow definitions. No workflow image is currently required. Use clean Lucide iconography and structured workflow diagrams in the interface; do not generate eight decorative pictures unless the owner separately requests them.

## 5. Count reconciliation

The previous handoff described 46 expected art slots. The current seed and manifest reconcile that number:

- 2 hero images (already present).
- 6 featured category covers (one already present: UI Kits).
- 18 template covers (not present in the current image manifest).
- 20 agent portraits (not present in the current image manifest).

**46 total slots; 3 present; 43 outstanding.** The 43 outstanding files are five featured category covers, 18 template covers, and 20 agent portraits. The unfeatured `dashboards` category uses its existing icon and is not included in this 46-slot art count.

## 6. Image-generation quality contract

For every image:

1. Generate one asset per output file. No collages, contact sheets, grids, or phone mockups.
2. No text, letters, numbers, watermark, logo, fake UI copy, pricing, ratings, or fabricated product claims.
3. Preserve the requested aspect ratio and leave safe crop margins for cards.
4. Keep the gold accent consistent but restrained; violet/nebula atmosphere remains secondary.
5. Make agent assets visually distinct by role; make template assets distinct by product type.
6. Use WebP for shipped files after visual inspection and quality conversion. Keep the original generated source separately in the intake folder.
7. After receipt, inspect every image, calculate SHA-256, record width/height/format/bytes, check duplicate hashes, and map it to one exact registry ID.
8. Update `public/images/market-agents/manifest.json` as the asset authority, then regenerate `src/lib/market-agents/assets.generated.ts` using the repository's generator. Never hand-edit generated TypeScript.
9. Do not modify the existing three images or the ten reference screenshots.
10. Do not ship the images until PR #205 is reconciled with latest main and its CI failures are repaired.

## 7. Intake and final destinations

Owner-generated images should be placed first in:

`K:\Knoux Projects\KNOuX Store\refwork\build-visual-assets-20261212\incoming\`

Subfolders already prepared:

- `incoming/workspace/`
- `incoming/market-categories/`
- `incoming/template-covers/`
- `incoming/agent-portraits/`

After inspection and owner approval, the Market + Agents files will be mapped into the existing PR asset structure:

- `public/images/market-agents/categories/`
- `public/images/market-agents/templates/`
- `public/images/market-agents/agents/`

The optional Build workspace empty-state art, if approved, will go to:

- `public/images/build/workspace/`

Do not create placeholder files or fake manifests for images that have not been received.

## 8. Reusable generation direction

Use this visual direction for the entire new asset batch:

> Premium KNOUX visual identity: deep midnight charcoal and black, controlled violet nebula ambience, warm antique-gold/champagne highlights, refined brushed-metal and translucent-glass materials, elegant dimensional lighting, deliberate negative space, crisp silhouettes, high-end editorial 3D art direction. The gold is a precise focal accent, not a yellow wash. Every image is a separate, complete, centered composition designed for a polished dark UI card. No words, letters, numbers, typography, logos, watermark, collage, contact sheet, screenshot, browser chrome, fake interface, or invented product data.

The final per-image prompt must add the exact registry ID, its role/template meaning, aspect ratio, and unique subject. Do not use one generic prompt result for multiple IDs.


## 9. Artwork must be wired into the actual cards

The separate 3400 Preview proves the Market + Agents routes render, but their current visual fallbacks are deliberate:

- Template cards call `templateAsset(template.slug)`; without a manifest entry, `Artwork` displays a registry monogram.
- Agent cards call `agentAsset(agent.slug)`; without a manifest entry, `Artwork` displays a registry monogram (the live capture shows initials such as `K3` and `KA`).
- Market category tiles currently render `CATEGORY_ICONS` only. The catalogue helper `categoryAsset(category.slug)` exists, but `MarketHomePage` does not call it. Therefore category art must be wired into the tile component; registering category images alone is insufficient.

The final implementation prompt must require:

1. Each template image is resolved by the exact template slug and rendered in the template card's artwork slot.
2. Each agent image is resolved by the exact agent slug and rendered in the agent card's artwork slot.
3. Category tiles use the category artwork lookup where a featured image exists, with the existing Lucide icon retained as a fallback for unfeatured categories.
4. No letter/initial monogram remains as the primary visual for a record once its approved artwork exists.
5. The UI continues to expose a clear, accessible fallback if a file is genuinely absent; never show a broken image or a fabricated stock image.

## 10. Current visual status of the separate Market + Agents Preview

A second local Preview exists at `http://127.0.0.1:3400` (PID 7256). It renders the Market and Agents routes and includes the 14 latest-main destinations plus Market and Agents. The main Base Preview at port 3000 does not yet include those routes. The 3400 screenshot already shows the violet/gold hero direction, but agent and template card art remains monogram-based, category tiles remain icon-only, and the My Library/Creator Studio/Agent Studio execution limitations are real and must remain honest until their backends are connected.

The owner reference folder contains ten screenshots. The PR #205 description says seven; resolve that discrepancy against the owner's approved manifest and preserve all ten files until that decision is explicit.


## 11. Original generated PNGs and optimized branch assets

Three source PNGs are preserved in the KNOuX Store parent directory, outside the Base repository:

- `K:\Knoux Projects\KNOuX Store\market-hero.png` — 2752×1536, SHA-256 `0A7AA99A2BDBF1FF4F83E48347485D52450C543BEBC5C8A01A729621F4A3732D`.
- `K:\Knoux Projects\KNOuX Store\agents-hero.png` — 2752×1536, SHA-256 `8C87050903F1D3176078AE4302A9A959FF43C6F8EEA28DFAB4D02BDA82D22FC7`.
- `K:\Knoux Projects\KNOuX Store\category-ui-kits.png` — 1200×896, SHA-256 `D0D899340F9E6A65035D42EA3C7865F02DDF1548C2AE87C0225BCEB5A0D84491`.

Their optimized WebP derivatives are registered in the PR #205 worktree only. The corresponding `Base/public/images/market-agents` directory is absent from the current Base checkout because PR #205 is not merged. Keep the source PNGs and WebP derivatives intact; do not copy or overwrite them until the PR is reconciled and the final integration destination is confirmed.
