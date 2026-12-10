# KNOUX Store — Route / Reference Matrix

Generated: 2026-12-10T03:56:55.277Z

- HEAD: c30fb943122f06fb34788d4b53d1647f1ed94ef2
- Branch: feat/living-knoux-hero
- origin/main: df48ec9ba75396a8d85a00c4484d2a2198b9384a
- Router source: src/app/**/page.tsx
- Actual page routes: 80
- Status counts: REFERENCE_BACKED 25 · SUPPORTING_ONLY 8 · NO_REFERENCE 37 · PROTECTED 2 · BLOCKED_REFERENCE_MISSING 6 · REDIRECT 2

> REFERENCE_BACKED means an assigned primary file exists and its SHA-256 was computed. It does not mean the implementation has been visually compared or passed.

| Route | Page file | Mapping status | Primary reference | State variants | Supporting reference(s) | Missing / blocked | Runtime parity |
|---|---|---|---|---|---|---|---|
| /about | src/app/about/page.tsx | REFERENCE_BACKED | references/owner-cosmic-expansion-20261124/08-origin-room-cinematic.png [9bf3c7b0c204] | — | references/owner-cosmic-expansion-20261124/04-eight-wings-constellation.png [f697728a1d01]<br>references/owner-cosmic-expansion-20261124/07-founder-signature-experience.png [4f62d90a746c] | — | NOT_ASSESSED |
| /account | src/app/account/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /build/ai/arena | src/app/build/ai/arena/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /build/ai/control | src/app/build/ai/control/page.tsx | BLOCKED_REFERENCE_MISSING | — | — | references/build V3/Agent Intelligence Control Dashboard-8.png [702442f08ced] | — | NOT_ASSESSED |
| /build/ai/models | src/app/build/ai/models/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png [107465e84adc] | — | references/owner-curation-20261124/originals/KNOUX Cosmic Provider Router-16.png [a22306ce535e] | build-v3:04<br>supporting:03_Model_Discovery_Real_UI.png | NOT_ASSESSED |
| /build/ai | src/app/build/ai/page.tsx | REDIRECT | — | — | — | — | NOT_ASSESSED |
| /build/ai/providers | src/app/build/ai/providers/page.tsx | REDIRECT | — | — | — | — | NOT_ASSESSED |
| /build/ai/router | src/app/build/ai/router/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/KNOUX Cosmic Provider Router-16.png [a22306ce535e] | — | references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png [107465e84adc] | build-v3:05<br>supporting:04_Model_Router.png | NOT_ASSESSED |
| /build/ai/senshial | src/app/build/ai/senshial/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /build/ai/usage | src/app/build/ai/usage/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /build/apps | src/app/build/apps/page.tsx | BLOCKED_REFERENCE_MISSING | — | — | references/owner-curation-20261124/originals/KNOUX One Platform Command Hub-7.png [cc7e252387eb]<br>references/owner-curation-20261124/originals/KNOUX Build Command Stage-13.png [80f865920fd0]<br>references/nsis/originals/82227.png [22d928d01c96] | build-v3:08<br>owner-curation:86354 | NOT_ASSESSED |
| /build/deployments | src/app/build/deployments/page.tsx | REFERENCE_BACKED | references/approved/store-20261123/09-build-deployment.png [79076ff1232d] | — | references/nsis/originals/82232.png [c0e0b3c60aa7]<br>references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_22 PM-3.png [64ab72d87b63] | build-v3:10<br>owner-curation:86353<br>supporting:02_Live_Release_Center.png<br>supporting:04_Deployments_Real_UI.png | NOT_ASSESSED |
| /build/docs | src/app/build/docs/page.tsx | BLOCKED_REFERENCE_MISSING | — | — | — | build-v3:06<br>owner-curation:86357 | NOT_ASSESSED |
| /build/engineering | src/app/build/engineering/page.tsx | BLOCKED_REFERENCE_MISSING | — | — | references/nsis/originals/82230.png [fac946643d87]<br>references/build V3/Agent Intelligence Control Dashboard-8.png [702442f08ced] | build-v3:02<br>supporting:02_Operations_Real_UI.png | NOT_ASSESSED |
| /build | src/app/build/page.tsx | PROTECTED | — | — | references/owner-curation-20261124/originals/KNOUX Build Command Stage-13.png [80f865920fd0]<br>references/approved/store-20261123/13-build-hub.png [ac47afc82545]<br>references/nsis/originals/82231.png [b3f2df52736f]<br>references/nsis/originals/82227.png [22d928d01c96] | build-v3:01 | NOT_ASSESSED |
| /build/pipeline | src/app/build/pipeline/page.tsx | REFERENCE_BACKED | references/build V3/KNOUX Live Build Orchestration-10.png [a88dcf0be7ec] | — | references/owner-curation-20261124/originals/KNOUX Build Command Stage-13.png [80f865920fd0] | — | NOT_ASSESSED |
| /build/platform | src/app/build/platform/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/KNOUX One Platform Command Hub-7.png [cc7e252387eb] | — | references/nsis/originals/82227.png [22d928d01c96]<br>references/nsis/originals/82236.png [899b12c1c26e] | build-v3:01 | NOT_ASSESSED |
| /build/powershell | src/app/build/powershell/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_26 PM-6.png [d14221a40076] | — | references/nsis/originals/82234.png [6dd2600c4e45] | — | NOT_ASSESSED |
| /build/providers | src/app/build/providers/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/knoux_provider_constellation_dashboard.png [40f92e09b1f1] | references/owner-curation-20261124/originals/knoux_provider_intelligence_dashboard.png [c970c41d0b45] | references/nsis/originals/82228.png [a898ac414f24]<br>references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_23 PM-4.png [9289aef85e10] | build-v3:03 | NOT_ASSESSED |
| /build/services | src/app/build/services/page.tsx | BLOCKED_REFERENCE_MISSING | — | — | — | build-v3:09<br>owner-curation:86355<br>supporting:03_Control_And_Services.png | NOT_ASSESSED |
| /build/settings | src/app/build/settings/page.tsx | BLOCKED_REFERENCE_MISSING | — | — | references/nsis/originals/82235.png [24b57752ce2a]<br>references/nsis/originals/82226.png [0c73fbc10668] | build-v3:07<br>owner-curation:86352<br>supporting:05_Provider_Setup_Real_UI.png | NOT_ASSESSED |
| /build/terminal | src/app/build/terminal/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_26 PM-6.png [d14221a40076] | — | references/nsis/originals/82234.png [6dd2600c4e45] | — | NOT_ASSESSED |
| /command/analytics | src/app/command/analytics/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/automations | src/app/command/automations/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/campaigns | src/app/command/campaigns/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/KNOUX Growth Campaign Studio-12.png [98c6d5b40d87] | — | references/owner-curation-20261124/originals/KNOUX Growth Campaign Studio-14.png [4ed5a3d352e4] | — | NOT_ASSESSED |
| /command/clients | src/app/command/clients/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/KNOUX Growth Client Studio Dashboard.png [1fa023d63d34] | — | references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_28 PM-8.png [e50a3934ca5e] | — | NOT_ASSESSED |
| /command/communities | src/app/command/communities/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/connections | src/app/command/connections/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/creative | src/app/command/creative/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/google | src/app/command/google/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/intelligence | src/app/command/intelligence/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/leads | src/app/command/leads/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command | src/app/command/page.tsx | NO_REFERENCE | — | — | references/approved/store-20261123/10-operations-command-center.png [5e16cc7b1b13] | — | NOT_ASSESSED |
| /command/reports | src/app/command/reports/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/settings | src/app/command/settings/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /command/social | src/app/command/social/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /contact | src/app/contact/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /creative/[slug] | src/app/creative/[slug]/page.tsx | SUPPORTING_ONLY | — | — | — | — | NOT_ASSESSED |
| /creative | src/app/creative/page.tsx | REFERENCE_BACKED | references/visual-library/originals/01-vanta-digital-atelier/index.html [b040c7a7622e] | — | — | — | NOT_ASSESSED |
| /docs/kx-private-vpn | src/app/docs/kx-private-vpn/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /engineering | src/app/engineering/page.tsx | REFERENCE_BACKED | references/visual-library/originals/10-golden-mind-lattice/index.html [e41019c08eeb] | — | — | — | NOT_ASSESSED |
| /forgot-password | src/app/forgot-password/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /growth/[slug] | src/app/growth/[slug]/page.tsx | SUPPORTING_ONLY | — | — | — | — | NOT_ASSESSED |
| /growth | src/app/growth/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_27 PM-7.png [c113f23b316a] | — | references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_28 PM-8.png [e50a3934ca5e]<br>references/owner-curation-20261124/originals/KNOUX Growth Campaign Studio-12.png [98c6d5b40d87] | — | NOT_ASSESSED |
| /labs | src/app/labs/page.tsx | REFERENCE_BACKED | references/visual-library/originals/02-science-lab-sdf-dot-matrix/index.html [096de1faefe5] | — | references/visual-library/originals/05-neural-bloom/main.js [e7c7b1550a1d] | visual-library:05-no-index | NOT_ASSESSED |
| /legal/kx-private-vpn/privacy | src/app/legal/kx-private-vpn/privacy/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /login | src/app/login/page.tsx | REFERENCE_BACKED | references/owner-cosmic-expansion-20261124/10-authentication-arrival-chamber.png [ad991df47d00] | — | references/auth/embacy-signin-reference.html [b12e9d7a6034] | — | NOT_ASSESSED |
| / | src/app/page.tsx | PROTECTED | — | — | references/owner-cosmic-expansion-20261124/03-awaken-cinematic-experience.png [a480328da6e0] | — | NOT_ASSESSED |
| /products/[slug] | src/app/products/[slug]/page.tsx | REFERENCE_BACKED | references/owner-cosmic-expansion-20261124/06-product-explorer-live-experience.png [7846f948981c] | — | — | — | NOT_ASSESSED |
| /products | src/app/products/page.tsx | REFERENCE_BACKED | references/owner-cosmic-expansion-20261124/02-software-product-universe.png [bda8de2129bc] | — | references/visual-library/originals/08-detailed-solar-system/index.html [4ab6a35f00aa] | — | NOT_ASSESSED |
| /register | src/app/register/page.tsx | SUPPORTING_ONLY | — | — | references/owner-cosmic-expansion-20261124/10-authentication-arrival-chamber.png [ad991df47d00] | — | NOT_ASSESSED |
| /signal/business | src/app/signal/business/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/claim | src/app/signal/claim/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/lookup | src/app/signal/lookup/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/my-number/activity | src/app/signal/my-number/activity/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/my-number/labels | src/app/signal/my-number/labels/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/my-number | src/app/signal/my-number/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/my-number/privacy | src/app/signal/my-number/privacy/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/my-number/reputation | src/app/signal/my-number/reputation/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal | src/app/signal/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/settings | src/app/signal/settings/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /signal/watchlist | src/app/signal/watchlist/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /software/kx-private-vpn | src/app/software/kx-private-vpn/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /software/kx-private-vpn/releases | src/app/software/kx-private-vpn/releases/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /solutions/[slug] | src/app/solutions/[slug]/page.tsx | SUPPORTING_ONLY | — | — | — | — | NOT_ASSESSED |
| /solutions | src/app/solutions/page.tsx | REFERENCE_BACKED | references/owner-cosmic-expansion-20261124/05-solutions-mission-control.png [551d36cbaa3b] | — | references/visual-library/originals/06-cinematic-organizational-handoff/index.html [ed4094ee6c64]<br>references/visual-library/originals/09-landscape-editorial-process/index.html [935fff59caca] | — | NOT_ASSESSED |
| /store/admin | src/app/store/admin/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /store | src/app/store/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /support/kx-private-vpn | src/app/support/kx-private-vpn/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /update-password | src/app/update-password/page.tsx | NO_REFERENCE | — | — | — | — | NOT_ASSESSED |
| /web/[slug] | src/app/web/[slug]/page.tsx | SUPPORTING_ONLY | — | — | — | — | NOT_ASSESSED |
| /web | src/app/web/page.tsx | REFERENCE_BACKED | references/owner-cosmic-expansion-20261124/01-web-systems-universe.png [d21dcec7b44b] | — | references/visual-library/originals/09-landscape-editorial-process/index.html [935fff59caca] | — | NOT_ASSESSED |
| /wordpress/blocks | src/app/wordpress/blocks/page.tsx | SUPPORTING_ONLY | — | — | references/approved/store-20261123/04-starter-sites-blocks.png [861dd3993694] | — | NOT_ASSESSED |
| /wordpress | src/app/wordpress/page.tsx | REFERENCE_BACKED | references/approved/store-20261123/01-arrival-experience.png [44465e769c49] | — | references/owner-curation-20261124/originals/KNOUX WordPress Studio Dashboard-9.png [d4c9d12c8bd4]<br>references/approved/store-20261123/11-wordpress-studio.png [a59912d59f39]<br>references/approved/store-20261123/02-site-identity-setup.png [49431c1545a1] | — | NOT_ASSESSED |
| /wordpress/patterns | src/app/wordpress/patterns/page.tsx | SUPPORTING_ONLY | — | — | references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_21 PM-2.png [e93bda0d7b66]<br>references/approved/store-20261123/07-visual-website-composer.png [4b54c8c9281f] | — | NOT_ASSESSED |
| /wordpress/plugins | src/app/wordpress/plugins/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/KNOUX WordPress Plugin Hub-10.png [d07cb7af3525] | — | references/approved/store-20261123/05-plugin-intelligence.png [5c63132be1fc] | — | NOT_ASSESSED |
| /wordpress/solutions | src/app/wordpress/solutions/page.tsx | SUPPORTING_ONLY | — | — | references/approved/store-20261123/08-hosting-infrastructure.png [07a90c0e5a37]<br>references/approved/store-20261123/10-operations-command-center.png [5e16cc7b1b13] | — | NOT_ASSESSED |
| /wordpress/starter-sites | src/app/wordpress/starter-sites/page.tsx | REFERENCE_BACKED | references/approved/store-20261123/04-starter-sites-blocks.png [861dd3993694] | — | — | — | NOT_ASSESSED |
| /wordpress/themes | src/app/wordpress/themes/page.tsx | REFERENCE_BACKED | references/owner-curation-20261124/originals/KNOUX Neon WordPress Marketplace-5.png [cb2322702345] | — | references/owner-curation-20261124/originals/KNOUX Neon WordPress Marketplace-6.png [a7331aad9285]<br>references/approved/store-20261123/03-theme-explorer.png [ab75034f315c] | — | NOT_ASSESSED |
| /work | src/app/work/page.tsx | REFERENCE_BACKED | references/visual-library/originals/03-marlow-vance-digital-marketer/index.html [1c42c8b2f837] | — | references/visual-library/originals/16-cinematic-3d-scroll-experience/index.html [e320ce739382] | — | NOT_ASSESSED |

## Non-page visual surfaces

| Surface | Parent route | Mapping status | Authority |
|---|---|---|---|
| /build#workspace | /build | REFERENCE_BACKED | owner-curation/KNOUX Build Cosmic AI Workspace-15.png |
| Build split, preview, code, profile and model views | /build | REFERENCE_BACKED | Build V3 IDs 13, 17, 19, 23, 24, 26, 28 and 32; runtime output remains unverified |

## Interpretation

- Redirects remain explicit rows; their canonical destination owns the composition.
- Protected surfaces are not open redesign targets.
- Supporting references cannot be promoted to primary authority without owner approval.
- Missing references remain gaps. Do not replace them with generated or unrelated artwork.
- No visual parity claim is allowed before production-build capture and numeric image comparison.
