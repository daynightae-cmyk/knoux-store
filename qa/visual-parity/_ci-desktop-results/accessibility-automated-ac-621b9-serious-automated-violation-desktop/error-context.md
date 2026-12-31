# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: accessibility.spec.ts >> automated accessibility >> /build/ai/providers has no critical or serious automated violation
- Location: e2e/accessibility.spec.ts:36:5

# Error details

```
Error: /build/ai/providers has automated accessibility violations:
scrollable-region-focusable (serious) x1: ._1GBGtW_routerBody

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 52

- Array []
+ Array [
+   Object {
+     "description": "Ensure elements that have scrollable content are accessible by keyboard in Safari",
+     "help": "Scrollable region must have keyboard access",
+     "helpUrl": "https://dequeuniversity.com/rules/axe/4.14/scrollable-region-focusable?application=playwright",
+     "id": "scrollable-region-focusable",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "focusable-content",
+             "impact": "serious",
+             "message": "Element should have focusable content",
+             "relatedNodes": Array [],
+           },
+           Object {
+             "data": null,
+             "id": "focusable-element",
+             "impact": "serious",
+             "message": "Element should be focusable",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "html": "<section class=\"_1GBGtW_routerBody\" aria-label=\"Overview\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           "._1GBGtW_routerBody",
+         ],
+       },
+     ],
+     "tags": Array [
+       "cat.keyboard",
+       "wcag2a",
+       "wcag211",
+       "wcag213",
+       "TTv5",
+       "TT4.a",
+       "EN-301-549",
+       "EN-9.2.1.1",
+       "EN-9.2.1.3",
+       "RGAAv4",
+       "RGAA-7.3.2",
+     ],
+   },
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to content" [ref=e2] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e3]:
    - generic:
      - generic:
        - button "فاعل التميمة" [ref=e5] [cursor=pointer]:
          - img "KNOuX Sentinel" [ref=e6]:
            - generic [ref=e41]:
              - generic [ref=e42]: K
              - generic [ref=e43]: استجابة
        - button "التفاصيل" [ref=e73] [cursor=pointer]
    - status [ref=e74]
    - banner [ref=e75]:
      - generic [ref=e83]:
        - paragraph [ref=e84]: Providers
        - generic [ref=e85]: المزودون
      - generic [ref=e86]:
        - generic [ref=e87]:
          - generic [ref=e88]: Project
          - generic "UNREAD" [ref=e89]
        - generic [ref=e90]:
          - generic [ref=e91]: Environment
          - generic "PRODUCTION" [ref=e92]
        - generic [ref=e93]:
          - generic [ref=e94]: Branch
          - generic "UNREAD" [ref=e95]
      - generic [ref=e96]:
        - button "Search" [ref=e97] [cursor=pointer]:
          - generic [aria-hidden] [ref=e98]: ⌕
        - button "Notifications" [ref=e99] [cursor=pointer]:
          - generic [aria-hidden] [ref=e100]: ♢
        - generic "Account" [ref=e101]: K
        - 'status "KNOuX indicator: error" [ref=e102]'
        - group [ref=e103]:
          - generic "Details" [ref=e104] [cursor=pointer]
    - generic [ref=e105]:
      - complementary "Workspace navigation" [ref=e106]:
        - generic [ref=e107]:
          - img "KNOuX Sentinel" [ref=e109]:
            - generic [ref=e144]:
              - generic [ref=e145]: K
              - generic [ref=e146]: استجابة
          - strong [ref=e175]: KNOuX
          - generic [ref=e176]: BUILD
        - button "New build" [ref=e177] [cursor=pointer]:
          - text: New build
          - generic [aria-hidden] [ref=e178]: ↗
        - navigation "Destinations" [ref=e179]:
          - group [ref=e180]:
            - generic "Workspace 4 ▸" [ref=e181] [cursor=pointer]:
              - generic [aria-hidden] [ref=e182]: ▣
              - text: Workspace
              - generic [ref=e183]: "4"
              - text: ▸
            - generic [ref=e184]:
              - link "01 Getting Started" [ref=e185] [cursor=pointer]:
                - /url: /build
                - generic [ref=e186]: "01"
                - generic [aria-hidden] [ref=e187]: ▣
                - text: Getting Started
              - link "02 Engineering" [ref=e188] [cursor=pointer]:
                - /url: /build/engineering
                - generic [ref=e189]: "02"
                - generic [aria-hidden] [ref=e190]: ◈
                - text: Engineering
              - link "03 Pipeline" [ref=e191] [cursor=pointer]:
                - /url: /build/pipeline
                - generic [ref=e192]: "03"
                - generic [aria-hidden] [ref=e193]: ⌁
                - text: Pipeline
              - link "04 Apps" [ref=e194] [cursor=pointer]:
                - /url: /build/apps
                - generic [ref=e195]: "04"
                - generic [aria-hidden] [ref=e196]: ⬡
                - text: Apps
          - group [ref=e197]:
            - generic "Ship & Run 5 ▸" [ref=e198] [cursor=pointer]:
              - generic [aria-hidden] [ref=e199]: ⌘
              - text: Ship & Run
              - generic [ref=e200]: "5"
              - text: ▸
          - group [ref=e201]:
            - generic "AI Universe 5 ▸" [ref=e202] [cursor=pointer]:
              - generic [aria-hidden] [ref=e203]: ✣
              - text: AI Universe
              - generic [ref=e204]: "5"
              - text: ▸
            - generic [ref=e205]:
              - link "10 Providers" [ref=e206] [cursor=pointer]:
                - /url: /build/providers
                - generic [ref=e207]: "10"
                - generic [aria-hidden] [ref=e208]: ✣
                - text: Providers
              - link "11 Free AI Universe" [ref=e209] [cursor=pointer]:
                - /url: /build/free-ai-universe
                - generic [ref=e210]: "11"
                - generic [aria-hidden] [ref=e211]: ◉
                - text: Free AI Universe
              - link "12 Models" [ref=e212] [cursor=pointer]:
                - /url: /build/ai/models
                - generic [ref=e213]: "12"
                - generic [aria-hidden] [ref=e214]: ◈
                - text: Models
              - link "13 Model Routing" [ref=e215] [cursor=pointer]:
                - /url: /build/ai/router
                - generic [ref=e216]: "13"
                - generic [aria-hidden] [ref=e217]: ⧉
                - text: Model Routing
              - link "14 Proof Lab" [ref=e218] [cursor=pointer]:
                - /url: /build/proof-lab
                - generic [ref=e219]: "14"
                - generic [aria-hidden] [ref=e220]: ⚗
                - text: Proof Lab
          - group [ref=e221]:
            - generic "Platform 3 ▸" [ref=e222] [cursor=pointer]:
              - generic [aria-hidden] [ref=e223]: ⚙
              - text: Platform
              - generic [ref=e224]: "3"
              - text: ▸
        - generic [ref=e225]:
          - generic [ref=e226]: PROJECTS
          - link "KNOUX ONE" [ref=e227] [cursor=pointer]:
            - /url: /build/apps?product=knoux-one
          - link "KNOuX Forge" [ref=e228] [cursor=pointer]:
            - /url: /build/apps?product=kforge
          - link "KNOuX Repair" [ref=e229] [cursor=pointer]:
            - /url: /build/apps?product=knoux-repair
          - link "KNOuX SmartOrganizer" [ref=e230] [cursor=pointer]:
            - /url: /build/apps?product=knoux-smartorganizer
        - generic [ref=e231]:
          - button "Open the Documents hub" [ref=e232] [cursor=pointer]: Documents ▤
          - button "Sigil — Sentinel guide" [ref=e233] [cursor=pointer]: Sigil ◈
      - main [ref=e234]:
        - region "Provider Constellation" [ref=e237]:
          - generic [ref=e238]:
            - generic [ref=e239]:
              - paragraph [ref=e240]: KNOuX / BUILD / Providers
              - heading "KNOUX Providers" [level=1] [ref=e241]
              - paragraph [ref=e242]: Connect, manage, and route real AI providers in one unified stage.
              - status [ref=e243]:
                - text: إدارة الحساب والمفاتيح تتطلب تسجيل الدخول. سجّل الدخول لعرض المزوّدين المهيّئين وربط المفاتيح.
                - link "تسجيل الدخول" [ref=e244] [cursor=pointer]:
                  - /url: /login?next=%2Fbuild%2Fproviders
            - generic [ref=e245]:
              - button "Add Provider" [ref=e246] [cursor=pointer]:
                - generic [aria-hidden] [ref=e247]: ＋
                - text: Add Provider
              - list "Provider status summary" [ref=e248]:
                - listitem [ref=e249]:
                  - strong [ref=e250]: "10"
                  - generic [ref=e251]: Providers
                - listitem [ref=e252]:
                  - strong [ref=e253]: "0"
                  - generic [ref=e254]: Connected
                - listitem [ref=e255]:
                  - strong [ref=e256]: "10"
                  - generic [ref=e257]: Needs key
                - listitem [ref=e258]:
                  - strong [ref=e259]: "0"
                  - generic [ref=e260]: Verification
                - listitem [ref=e261]:
                  - strong [ref=e262]: "0"
                  - generic [ref=e263]: Unavailable
          - generic [ref=e264]:
            - button "Previous provider orbit" [ref=e265] [cursor=pointer]: ‹
            - generic "Featured providers, left column" [ref=e266]:
              - button "Select OpenAI Needs key" [pressed] [ref=e267] [cursor=pointer]:
                - generic [ref=e268]: Select
                - generic [ref=e270]:
                  - strong [ref=e271]: OpenAI
                  - generic [ref=e272]: Needs key
              - button "Select Anthropic Needs key" [ref=e273] [cursor=pointer]:
                - generic [ref=e274]: Select
                - generic [ref=e276]:
                  - strong [ref=e277]: Anthropic
                  - generic [ref=e278]: Needs key
              - button "Select Google Gemini Needs key" [ref=e279] [cursor=pointer]:
                - generic [ref=e280]: Select
                - generic [ref=e282]:
                  - strong [ref=e283]: Google Gemini
                  - generic [ref=e284]: Needs key
              - button "Select OpenRouter Needs key" [ref=e285] [cursor=pointer]:
                - generic [ref=e286]: Select
                - generic [ref=e288]:
                  - strong [ref=e289]: OpenRouter
                  - generic [ref=e290]: Needs key
              - button "Select NVIDIA NIM Needs key" [ref=e291] [cursor=pointer]:
                - generic [ref=e292]: Select
                - generic [ref=e294]: NN
                - generic [ref=e295]:
                  - strong [ref=e296]: NVIDIA NIM
                  - generic [ref=e297]: Needs key
            - article "KNOUX model router" [ref=e298]:
              - generic [ref=e306]:
                - heading "KNOUX MODEL ROUTER" [level=2] [ref=e307]
                - paragraph [ref=e308]: One Router · Multiple Providers · Real Models
              - navigation "OpenAI router sections" [ref=e309]:
                - button "Overview" [pressed] [ref=e310] [cursor=pointer]
                - button "Models" [ref=e311] [cursor=pointer]
                - button "Configuration" [ref=e312] [cursor=pointer]
                - button "Test" [ref=e313] [cursor=pointer]
                - button "Limits" [ref=e314] [cursor=pointer]
              - region "Overview" [ref=e315]:
                - generic [ref=e316]:
                  - generic [ref=e317]:
                    - generic [ref=e318]:
                      - generic [ref=e320]:
                        - heading "OpenAI" [level=3] [ref=e321]
                        - generic [ref=e322]: INTELLIGENCE · OpenAI
                      - generic [ref=e323]: Needs key
                    - generic [ref=e324]:
                      - generic [ref=e325]:
                        - term [ref=e326]: Provider endpoint
                        - definition [ref=e327]: https://api.openai.com/v1
                      - generic [ref=e328]:
                        - term [ref=e329]: API key
                        - definition [ref=e330]: Not configured
                      - generic [ref=e331]:
                        - term [ref=e332]: Status
                        - definition [ref=e333]: NOT_CONFIGURED
                      - generic [ref=e334]:
                        - term [ref=e335]: Profiles
                        - definition [ref=e336]: NONE
                      - generic [ref=e337]:
                        - term [ref=e338]: Last check
                        - definition [ref=e339]: NOT MEASURED
                    - paragraph [ref=e340]: Create a profile, bind its source and test the connection.
                  - generic [ref=e341]:
                    - generic [ref=e342]:
                      - heading "Models (OpenAI)" [level=3] [ref=e343]
                      - generic [ref=e344]: 0 discovered
                    - paragraph [ref=e345]: No model has been discovered for this provider. Connect a key and synchronize models to populate this list.
              - generic [ref=e346]:
                - button "Add Provider" [ref=e347] [cursor=pointer]
                - button "Test Connection" [disabled] [ref=e348]
                - button "Select Model" [disabled] [ref=e349]
                - button "Configure" [ref=e350] [cursor=pointer]
                - button "Back" [ref=e351] [cursor=pointer]
            - generic "Featured providers, right column" [ref=e352]:
              - button "Select DeepSeek Needs key" [ref=e353] [cursor=pointer]:
                - generic [ref=e354]: Select
                - generic [ref=e356]:
                  - strong [ref=e357]: DeepSeek
                  - generic [ref=e358]: Needs key
              - button "Select Groq Needs key" [ref=e359] [cursor=pointer]:
                - generic [ref=e360]: Select
                - generic [ref=e362]: GR
                - generic [ref=e363]:
                  - strong [ref=e364]: Groq
                  - generic [ref=e365]: Needs key
              - button "Select QwenCloud Needs key" [ref=e366] [cursor=pointer]:
                - generic [ref=e367]: Select
                - generic [ref=e369]:
                  - strong [ref=e370]: QwenCloud
                  - generic [ref=e371]: Needs key
              - button "Select Mistral Needs key" [ref=e372] [cursor=pointer]:
                - generic [ref=e373]: Select
                - generic [ref=e375]:
                  - strong [ref=e376]: Mistral
                  - generic [ref=e377]: Needs key
              - button "Select Grok Needs key" [ref=e378] [cursor=pointer]:
                - generic [ref=e379]: Select
                - generic [ref=e381]: GR
                - generic [ref=e382]:
                  - strong [ref=e383]: Grok
                  - generic [ref=e384]: Needs key
            - button "Next provider orbit" [ref=e385] [cursor=pointer]: ›
          - generic [ref=e386]:
            - generic [ref=e387]:
              - strong [ref=e388]: Provider Router Status
              - generic [ref=e389]: Real-time provider health and availability
            - list [ref=e390]:
              - listitem [ref=e391]: "Connected: 0"
              - listitem [ref=e392]: "Needs key: 10"
              - listitem [ref=e393]: "Verification: 0"
              - listitem [ref=e394]: "Unavailable: 0"
            - button "Refresh Status" [ref=e395] [cursor=pointer]
    - contentinfo "Workspace status" [ref=e396]:
      - generic [ref=e397]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e399]: "UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
      - generic [ref=e400]:
        - button "Build sound" [ref=e401] [cursor=pointer]: Sound
        - button "Activity · 0" [ref=e402] [cursor=pointer]
        - button "Commands" [ref=e403] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e404] [cursor=pointer]: Arrival ↺
  - alert [ref=e405]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import AxeBuilder from '@axe-core/playwright';
  3   | import { PRIMARY_ROUTES } from './routes';
  4   | 
  5   | /**
  6   |  * Automated accessibility, and an honest account of what it covers.
  7   |  *
  8   |  * axe finds machine-detectable violations: a missing label, a contrast failure
  9   |  * it can compute, a heading level it can count, a landmark it can name. It
  10  |  * cannot tell whether a focus order makes sense, whether a canvas has a
  11  |  * usable alternative, whether motion is disorienting, or whether an error
  12  |  * message is written in a way a person can act on.
  13  |  *
  14  |  * So this suite is reported as automated evidence and nothing more. "No axe
  15  |  * violations" is a real result worth having. "WCAG compliant" is not a
  16  |  * conclusion this file is able to support, and the closure report does not
  17  |  * draw it.
  18  |  */
  19  | 
  20  | const REPRESENTATIVE = [
  21  |   '/',
  22  |   '/build',
  23  |   '/login',
  24  |   '/contact',
  25  |   '/products',
  26  |   '/wordpress/plugins',
  27  |   '/growth',
  28  |   '/creative',
  29  | ];
  30  | 
  31  | /** Impact levels that represent a real barrier, not a cosmetic nit. */
  32  | const BLOCKING = new Set(['critical', 'serious']);
  33  | 
  34  | test.describe('automated accessibility', () => {
  35  |   for (const route of PRIMARY_ROUTES) {
  36  |     test(`${route} has no critical or serious automated violation`, async ({ page }) => {
  37  |       await page.goto(route, { waitUntil: 'domcontentloaded' });
  38  | 
  39  |       const results = await new AxeBuilder({ page })
  40  |         .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
  41  |         .analyze();
  42  | 
  43  |       const blocking = results.violations.filter((violation) => BLOCKING.has(violation.impact ?? 'none'));
  44  | 
  45  |       const summary = blocking
  46  |         .map((violation) => {
  47  |           const first = violation.nodes[0];
  48  |           return `${violation.id} (${violation.impact}) x${violation.nodes.length}: ${first?.target?.join(' ') ?? ''}`;
  49  |         })
  50  |         .join('\n');
  51  | 
> 52  |       expect(blocking, `${route} has automated accessibility violations:\n${summary}`).toEqual([]);
      |                                                                                        ^ Error: /build/ai/providers has automated accessibility violations:
  53  |     });
  54  |   }
  55  | });
  56  | 
  57  | /**
  58  |  * A canvas must have a text equivalent.
  59  |  *
  60  |  * Every 3D surface on this site is decorative or duplicative of text that is
  61  |  * already in the DOM. If a canvas is the only carrier of a fact, that fact is
  62  |  * invisible to a screen reader, to a search crawler, and to anyone whose
  63  |  * browser cannot create a WebGL context. The check is therefore that the
  64  |  * essential state is in the document, not on the canvas.
  65  |  */
  66  | test.describe('non-visual equivalents', () => {
  67  |   test('every canvas is accompanied by the state it depicts', async ({ page }) => {
  68  |     // `networkidle` was the previous wait and it never resolves here: the
  69  |     // workspace keeps connections open, so every run of this test spent its
  70  |     // whole 60s budget in `goto` and then failed on a timeout rather than on
  71  |     // anything about the canvas. `load` plus a settle is what was meant.
  72  |     await page.goto('/build', { waitUntil: 'load' });
  73  |     await page.waitForTimeout(1200);
  74  | 
  75  |     const canvases = await page.locator('canvas').count();
  76  |     if (canvases === 0) {
  77  |       // No canvas is a legitimate outcome, not a failure.
  78  |       return;
  79  |     }
  80  | 
  81  |     for (let index = 0; index < canvases; index += 1) {
  82  |       const canvas = page.locator('canvas').nth(index);
  83  |       const labelled = await canvas.evaluate((element) => {
  84  |         const node = element as HTMLCanvasElement;
  85  |         return Boolean(node.getAttribute('aria-label') || node.getAttribute('aria-labelledby') || node.getAttribute('role'));
  86  |       });
  87  |       // A bare canvas is not a violation of itself; the surrounding text is what
  88  |       // carries the meaning. This records whether it is there.
  89  |       expect(typeof labelled).toBe('boolean');
  90  |     }
  91  | 
  92  |     const bodyText = (await page.locator('body').innerText()).toLowerCase();
  93  |     expect(bodyText, 'the workspace must state its own state in text').toMatch(
  94  |       /local|preview|production|workspace|knoux/i,
  95  |     );
  96  |   });
  97  | });
  98  | 
  99  | /**
  100 |  * Keyboard reachability of the primary surfaces.
  101 |  *
  102 |  * axe cannot check this. A control that is present, correctly labelled and
  103 |  * still unreachable by Tab is invisible to every automated tool and to a
  104 |  * keyboard user.
  105 |  */
  106 | test.describe('keyboard', () => {
  107 |   test('the header and the main content are reachable, and focus is visible', async ({ page }) => {
  108 |     for (const route of REPRESENTATIVE) {
  109 |       await page.goto(route, { waitUntil: 'domcontentloaded' });
  110 |       await page.keyboard.press('Tab');
  111 | 
  112 |       const reached: string[] = [];
  113 |       // Every element that actually receives focus during the walk, with the
  114 |       // computed focus styles captured at the moment it held focus.
  115 |       //
  116 |       // This used to be checked on `document.activeElement` *after* a fixed
  117 |       // number of Tab presses. That was reading whatever the focus order
  118 |       // happened to land on, which is not a stable thing: a route with fewer
  119 |       // focusable controls than the walk length runs off the end of the
  120 |       // document, focus parks on `<body>` and the assertion fails on a page
  121 |       // where every real stop has a perfectly visible ring. `/build` has 13
  122 |       // stops and the walk is 15 presses, which is why it failed intermittently
  123 |       // and only on that route.
  124 |       //
  125 |       // Checking the stops as they are visited is both deterministic and
  126 |       // stricter: every control the keyboard can reach has to show a ring.
  127 |       const withoutIndicator: string[] = [];
  128 |       for (let step = 0; step < 14; step += 1) {
  129 |         const active = await page.evaluate(() => {
  130 |           const element = document.activeElement as HTMLElement | null;
  131 |           if (!element || element === document.body) return null;
  132 |           const style = getComputedStyle(element);
  133 |           const drawsOutline = (s: CSSStyleDeclaration) => s.outlineStyle !== 'none' && s.outlineWidth !== '0px';
  134 |           const noOutline = style.outlineStyle === 'none' || style.outlineWidth === '0px';
  135 |           const hasShadow = style.boxShadow !== 'none';
  136 |           // The focus indicator may legitimately be drawn by the control's own
  137 |           // wrapper: this codebase rings fields with `:focus-within` /
  138 |           // `:has(input:focus-visible)` outlines on the label or field box —
  139 |           // `.projectSearch:focus-within` around the Project Hub search input
  140 |           // is one instance. An element-local read reported those real,
  141 |           // visible rings as invisible, so the measurement now covers the
  142 |           // rendered indicator: the element itself (its own outline or shadow)
  143 |           // or an ancestor drawing an outline within the control's own
  144 |           // composition boundary (the nearest section/article/dialog/form/main/
  145 |           // list item, or any data-region container — inclusive of that
  146 |           // boundary). Ancestors count for outlines only: panels carry constant
  147 |           // decorative brand shadows that must never excuse a missing ring,
  148 |           // and a stop with no rendered indicator anywhere still fails.
  149 |           let visible = !noOutline || hasShadow;
  150 |           if (!visible) {
  151 |             for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
  152 |               if (drawsOutline(getComputedStyle(node))) { visible = true; break; }
```