# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: mascot.spec.ts >> a real failure drives error pose, anger and a caption with the literal code and location
- Location: e2e/mascot.spec.ts:78:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('[data-kx-mascot] [data-part="bubble"]')
Expected substring: "TS2322"
Error: strict mode violation: locator('[data-kx-mascot] [data-part="bubble"]') resolved to 2 elements:
    1) <div dir="auto" aria-hidden="true" data-part="bubble" class="djhP_a_bubble">…</div> aka getByText('اقتراحصلّح الأنواع الأول — أنا شايف الملف، ابعتلي أعدّله معاك')
    2) <div dir="auto" aria-hidden="true" data-part="bubble" class="djhP_a_bubble">…</div> aka getByText('غاضب لأنخطأ أنواع TS2322 —')

Call log:
  - Expect "toContainText" locator('[data-kx-mascot] [data-part="bubble"]') with timeout 15000ms
  - waiting for locator('[data-kx-mascot] [data-part="bubble"]')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to content" [ref=e2] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e3]:
    - generic:
      - generic:
        - generic [aria-hidden]:
          - generic: اقتراح
          - generic: صلّح الأنواع الأول — أنا شايف الملف، ابعتلي أعدّله معاك
        - generic [aria-hidden]:
          - generic: غاضب لأن
          - generic: "خطأ أنواع TS2322 — src/Hub.tsx:42: Type 'string' is not assignable to type 'number'"
        - button "فاعل التميمة" [ref=e5] [cursor=pointer]:
          - img "KNOuX Sentinel" [ref=e6]:
            - generic [ref=e41]:
              - generic [ref=e42]: K
              - generic [ref=e43]: استجابة
        - button "التفاصيل" [ref=e79] [cursor=pointer]
    - status [ref=e80]: "غاضب لأن: خطأ أنواع TS2322 — src/Hub.tsx:42: Type 'string' is not assignable to type 'number'"
    - banner [ref=e81]:
      - generic [ref=e89]:
        - paragraph [ref=e90]: Project Hub
        - generic [ref=e91]: Getting Started · KNOuX Build OS
      - navigation "Build surfaces" [ref=e93]:
        - button "BUILD" [pressed] [ref=e94] [cursor=pointer]
        - button "PREVIEW" [ref=e95] [cursor=pointer]
        - button "CODE" [ref=e96] [cursor=pointer]
        - button "REGISTRY" [ref=e97] [cursor=pointer]
      - generic [ref=e98]:
        - generic [ref=e99]:
          - generic [ref=e100]: Project
          - generic "UNREAD" [ref=e101]
        - generic [ref=e102]:
          - generic [ref=e103]: Environment
          - generic "PRODUCTION" [ref=e104]
        - generic [ref=e105]:
          - generic [ref=e106]: Branch
          - generic "UNREAD" [ref=e107]
      - generic [ref=e108]:
        - button "Search" [ref=e109] [cursor=pointer]:
          - generic [aria-hidden] [ref=e110]: ⌕
        - button "Notifications" [ref=e111] [cursor=pointer]:
          - generic [aria-hidden] [ref=e112]: ♢
        - generic "Account" [ref=e113]: K
        - 'status "KNOuX indicator: error" [ref=e114]'
        - group [ref=e115]:
          - generic "Details" [ref=e116] [cursor=pointer]
    - generic [ref=e117]:
      - complementary "Workspace navigation" [ref=e118]:
        - generic [ref=e119]:
          - img "KNOuX Sentinel" [ref=e121]:
            - generic [ref=e156]:
              - generic [ref=e157]: K
              - generic [ref=e158]: استجابة
          - strong [ref=e187]: KNOuX
          - generic [ref=e188]: BUILD
        - button "New build" [ref=e189] [cursor=pointer]:
          - text: New build
          - generic [aria-hidden] [ref=e190]: ↗
        - navigation "Destinations" [ref=e191]:
          - group [ref=e192]:
            - generic "Workspace 4 ▸" [ref=e193] [cursor=pointer]:
              - generic [aria-hidden] [ref=e194]: ▣
              - text: Workspace
              - generic [ref=e195]: "4"
              - text: ▸
            - generic [ref=e196]:
              - link "01 Getting Started" [ref=e197] [cursor=pointer]:
                - /url: /build
                - generic [ref=e198]: "01"
                - generic [aria-hidden] [ref=e199]: ▣
                - text: Getting Started
              - link "02 Engineering" [ref=e200] [cursor=pointer]:
                - /url: /build/engineering
                - generic [ref=e201]: "02"
                - generic [aria-hidden] [ref=e202]: ◈
                - text: Engineering
              - link "03 Pipeline" [ref=e203] [cursor=pointer]:
                - /url: /build/pipeline
                - generic [ref=e204]: "03"
                - generic [aria-hidden] [ref=e205]: ⌁
                - text: Pipeline
              - link "04 Apps" [ref=e206] [cursor=pointer]:
                - /url: /build/apps
                - generic [ref=e207]: "04"
                - generic [aria-hidden] [ref=e208]: ⬡
                - text: Apps
          - group [ref=e209]:
            - generic "Ship & Run 5 ▸" [ref=e210] [cursor=pointer]:
              - generic [aria-hidden] [ref=e211]: ⌘
              - text: Ship & Run
              - generic [ref=e212]: "5"
              - text: ▸
          - group [ref=e213]:
            - generic "AI Universe 5 ▸" [ref=e214] [cursor=pointer]:
              - generic [aria-hidden] [ref=e215]: ✣
              - text: AI Universe
              - generic [ref=e216]: "5"
              - text: ▸
          - group [ref=e217]:
            - generic "Platform 3 ▸" [ref=e218] [cursor=pointer]:
              - generic [aria-hidden] [ref=e219]: ⚙
              - text: Platform
              - generic [ref=e220]: "3"
              - text: ▸
        - generic [ref=e221]:
          - generic [ref=e222]: PROJECTS
          - link "KNOUX ONE" [ref=e223] [cursor=pointer]:
            - /url: /build/apps?product=knoux-one
          - link "KNOuX Forge" [ref=e224] [cursor=pointer]:
            - /url: /build/apps?product=kforge
          - link "KNOuX Repair" [ref=e225] [cursor=pointer]:
            - /url: /build/apps?product=knoux-repair
          - link "KNOuX SmartOrganizer" [ref=e226] [cursor=pointer]:
            - /url: /build/apps?product=knoux-smartorganizer
        - generic [ref=e227]:
          - button "Open the Documents hub" [ref=e228] [cursor=pointer]: Documents ▤
          - button "Sigil — Sentinel guide" [ref=e229] [cursor=pointer]: Sigil ◈
      - main [ref=e230]:
        - region "Build workspace" [ref=e232]:
          - generic [ref=e234]:
            - generic [ref=e235]:
              - region "Project Hub" [ref=e236]:
                - generic [ref=e244]:
                  - heading "Project Hub" [level=1] [ref=e245]
                  - paragraph [ref=e246]: Manage real projects, inspect their measured state and continue in Build Studio.
                - generic [ref=e247]: Build. Verify. Ship.
              - region "Workspace summary" [ref=e248]:
                - article [ref=e249]:
                  - generic [ref=e253]:
                    - generic [ref=e254]: Known Projects
                    - strong [ref=e255]: "0"
                    - generic [ref=e256]: 0 current · 0 session
                - article [ref=e257]:
                  - generic [ref=e261]:
                    - generic [ref=e262]: Current Project
                    - strong [ref=e263]: "0"
                    - generic "PROJECT WITHHELD" [ref=e264]
                - article [ref=e265]:
                  - generic [ref=e269]:
                    - generic [ref=e270]: Runtime
                    - strong [ref=e271]: NO RUNTIME REPORTED
                    - generic [ref=e272]: UNKNOWN
                - article [ref=e273]:
                  - generic [ref=e277]:
                    - generic [ref=e278]: Recent Activity
                    - strong [ref=e279]: NONE
                    - generic [ref=e280]: 0 recorded events
              - region "Quick Actions" [ref=e281]:
                - generic [ref=e282]:
                  - heading "Quick Actions" [level=2] [ref=e287]
                  - link "View all actions →" [ref=e288] [cursor=pointer]:
                    - /url: /build/apps
                - generic [ref=e289]:
                  - button "Create New Project Project launcher" [ref=e290] [cursor=pointer]:
                    - generic [ref=e294]:
                      - text: Create New Project
                      - generic [ref=e295]: Project launcher
                  - button "Import from GitHub Existing project flow" [ref=e296] [cursor=pointer]:
                    - generic [ref=e300]:
                      - text: Import from GitHub
                      - generic [ref=e301]: Existing project flow
                  - link "Browse Templates 4 first-party" [ref=e302] [cursor=pointer]:
                    - /url: /build/market/catalog
                    - generic [ref=e306]:
                      - text: Browse Templates
                      - generic [ref=e307]: 4 first-party
                  - link "Open Marketplace Registry and agents" [ref=e308] [cursor=pointer]:
                    - /url: /build/market
                    - generic [ref=e312]:
                      - text: Open Marketplace
                      - generic [ref=e313]: Registry and agents
              - region "My Projects" [ref=e314]:
                - generic [ref=e315]:
                  - heading "My Projects" [level=2] [ref=e320]
                  - generic [ref=e321]:
                    - generic [ref=e322]: Search known projects
                    - searchbox "Search known projects" [ref=e325]
                  - group "Project filters" [ref=e326]:
                    - button "All (0)" [pressed] [ref=e327] [cursor=pointer]
                    - button "Current (0)" [ref=e328] [cursor=pointer]
                    - button "Session (0)" [ref=e329] [cursor=pointer]
                - generic [ref=e331]:
                  - strong [ref=e337]: No readable projects yet
                  - paragraph [ref=e338]: Create or import a project. Reference projects are never inserted into this list.
                  - button "Create or import" [ref=e339] [cursor=pointer]
                - generic [ref=e340]:
                  - generic [ref=e341]: Showing 0 of 0 matching projects
                  - generic [ref=e342]: UNKNOWN
              - generic [ref=e345]:
                - region "Templates Library" [ref=e346]:
                  - generic [ref=e347]:
                    - heading "Templates Library" [level=2] [ref=e353]
                    - link "View all →" [ref=e354] [cursor=pointer]:
                      - /url: /build/market/catalog
                  - generic [ref=e355]:
                    - link [ref=e356] [cursor=pointer]:
                      - /url: /build/market/templates/3d-artist-portfolio
                      - strong [ref=e359]: KNOUX 3D Artist Portfolio
                    - link [ref=e360] [cursor=pointer]:
                      - /url: /build/market/templates/admin-console
                      - strong [ref=e363]: KNOUX Admin Console
                    - link [ref=e364] [cursor=pointer]:
                      - /url: /build/market/templates/agency-website
                      - strong [ref=e367]: KNOUX Agency Website
                    - link [ref=e368] [cursor=pointer]:
                      - /url: /build/market/templates/analytics-dashboard
                      - strong [ref=e371]: KNOUX Analytics Dashboard
                - region "Plugins & Integrations" [ref=e372]:
                  - generic [ref=e373]:
                    - heading "Plugins & Integrations" [level=2] [ref=e379]
                    - link "View all →" [ref=e380] [cursor=pointer]:
                      - /url: /build/settings
                  - paragraph [ref=e381]: No integration inventory is readable on this deployment.
                - region "Deployment Status" [ref=e382]:
                  - generic [ref=e383]:
                    - heading "Deployment Status" [level=2] [ref=e389]
                    - link "View all →" [ref=e390] [cursor=pointer]:
                      - /url: /build/deployments
                  - generic [ref=e395]:
                    - strong [ref=e396]: UNKNOWN
                    - generic [ref=e397]: Deployment adapter
                  - generic [ref=e398]:
                    - generic [ref=e399]:
                      - term [ref=e400]: Verification
                      - definition [ref=e401]: VERIFICATION NOT RUN
                    - generic [ref=e402]:
                      - term [ref=e403]: Head
                      - definition [ref=e404]: UNKNOWN
                  - generic [ref=e405]:
                    - generic "No packaging adapter" [ref=e406]:
                      - strong [ref=e407]: Windows
                      - generic [ref=e408]: UNAVAILABLE
                    - generic "No packaging adapter" [ref=e409]:
                      - strong [ref=e410]: Android
                      - generic [ref=e411]: UNAVAILABLE
                    - generic "no artifact claimed" [ref=e412]:
                      - strong [ref=e413]: Web
                      - generic [ref=e414]: FRAMEWORK TARGET
            - complementary [ref=e415]:
              - region "Project Overview" [ref=e416]:
                - generic [ref=e417]:
                  - heading "Project Overview" [level=2] [ref=e422]
                  - generic [ref=e423]: CURRENT READ
                - generic [ref=e424]:
                  - generic [ref=e426]:
                    - strong [ref=e427]: 0%
                    - generic [ref=e428]: FACTS READ
                  - generic [ref=e429]:
                    - generic [ref=e430]:
                      - term [ref=e431]: Project
                      - definition [ref=e432]: PROJECT WITHHELD
                    - generic [ref=e433]:
                      - term [ref=e434]: Runtime
                      - definition [ref=e435]: NO RUNTIME REPORTED
                    - generic [ref=e436]:
                      - term [ref=e437]: Verification
                      - definition [ref=e438]: VERIFICATION NOT RUN
                    - generic [ref=e439]:
                      - term [ref=e440]: Deployment
                      - definition [ref=e441]: UNKNOWN
                - paragraph [ref=e442]: 0 of 6 workspace facts are readable. This is not a project-health or success score.
                - list "Build journey" [ref=e443]:
                  - listitem [ref=e444]:
                    - generic [ref=e448]:
                      - strong [ref=e449]: Create Project
                      - generic [ref=e450]: NOT CONNECTED
                  - listitem [ref=e451]:
                    - generic [ref=e455]:
                      - strong [ref=e456]: Develop & Enhance
                      - generic [ref=e457]: NO PROPOSAL YET
                  - listitem [ref=e458]:
                    - generic [ref=e462]:
                      - strong [ref=e463]: Test & Verify
                      - generic [ref=e464]: NOT RUN
                  - listitem [ref=e465]:
                    - generic [ref=e469]:
                      - strong [ref=e470]: Build & Deploy
                      - generic [ref=e471]: UNKNOWN
              - region "Recent Activity" [ref=e472]:
                - generic [ref=e473]:
                  - heading "Recent Activity" [level=2] [ref=e474]
                  - generic [ref=e477]: 0 EVENTS
                - paragraph [ref=e478]: No activity has been recorded in this session. Events appear only after a real workspace read, route or request.
              - button "KNOuX Assistant Shared canonical planner · from idea to a build plan Open assistant" [ref=e480] [cursor=pointer]:
                - generic [ref=e484]:
                  - strong [ref=e485]: KNOuX Assistant
                  - generic [ref=e486]: Shared canonical planner · from idea to a build plan
                - generic [ref=e487]:
                  - generic [ref=e488]: Open assistant
                  - generic [aria-hidden] [ref=e489]: →
          - generic [ref=e490]:
            - generic [ref=e491]: Project, provider and environment details require an account.
            - link "SIGN IN TO INSPECT ↗" [ref=e492] [cursor=pointer]:
              - /url: /login?next=%2Fbuild
    - contentinfo "Workspace status" [ref=e493]:
      - generic [ref=e494]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e496]: "UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
      - generic [ref=e497]:
        - button "Build sound" [ref=e498] [cursor=pointer]: Sound
        - button "Activity · 0" [ref=e499] [cursor=pointer]
        - button "Commands" [ref=e500] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e501] [cursor=pointer]: Arrival ↺
  - alert [ref=e502]
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * KNOuX Living Sentinel — browser contract.
  5   |  *
  6   |  * These specs run against a production build that was compiled with
  7   |  * NEXT_PUBLIC_KX_TEST_HOOKS=1 (webServer.env in playwright.config.ts), which
  8   |  * exposes `window.__kxMascot.emit`. The hook only feeds the SAME `reduce`
  9   |  * function the real runtime uses; it never renders anything by itself.
  10  |  */
  11  | 
  12  | type MascotEvent = Record<string, unknown> & { type: string; runId?: string };
  13  | 
  14  | declare global {
  15  |   interface Window {
  16  |     __kxMascot?: { emit: (event: MascotEvent) => void };
  17  |   }
  18  | }
  19  | 
  20  | const rig = (page: Page) => page.locator('[data-kx-mascot] svg').first();
  21  | const bubble = (page: Page) => page.locator('[data-kx-mascot] [data-part="bubble"]');
  22  | 
  23  | async function openBuild(page: Page) {
  24  |   await page.goto('/build', { waitUntil: 'domcontentloaded' });
  25  |   await expect(rig(page)).toBeVisible({ timeout: 60_000 });
  26  |   await page.waitForFunction(() => Boolean(window.__kxMascot));
  27  | }
  28  | 
  29  | async function emit(page: Page, ...events: MascotEvent[]) {
  30  |   await page.evaluate((list) => {
  31  |     for (const event of list) window.__kxMascot?.emit(event);
  32  |   }, events);
  33  | }
  34  | 
  35  | test('the rig is pure vector: real <text> nodes, no images, no base64, ≤600 nodes', async ({ page }) => {
  36  |   await openBuild(page);
  37  |   const audit = await page.evaluate(() => {
  38  |     const svg = document.querySelector('[data-kx-mascot] svg');
  39  |     if (!svg) return null;
  40  |     const all = [svg, ...svg.querySelectorAll('*')];
  41  |     const backgrounds = all
  42  |       .map((node) => getComputedStyle(node).backgroundImage)
  43  |       .filter((value) => value && value !== 'none');
  44  |     const texts = [...svg.querySelectorAll('text')];
  45  |     const k = texts.find((node) => node.textContent === 'K');
  46  |     const ar = texts.find((node) => node.textContent === 'استجابة');
  47  |     return {
  48  |       nodes: all.length,
  49  |       images: svg.querySelectorAll('img, image, picture, video, canvas').length,
  50  |       backgrounds,
  51  |       base64: /data:image|base64/i.test(svg.outerHTML),
  52  |       hasK: Boolean(k),
  53  |       hasAr: Boolean(ar),
  54  |       kFont: k ? getComputedStyle(k).fontFamily : null,
  55  |       arFont: ar ? getComputedStyle(ar).fontFamily : null,
  56  |       kTag: k?.tagName.toLowerCase() ?? null,
  57  |       arTag: ar?.tagName.toLowerCase() ?? null,
  58  |       arabicToken: getComputedStyle(document.documentElement).getPropertyValue('--font-arabic').trim(),
  59  |     };
  60  |   });
  61  |   expect(audit).not.toBeNull();
  62  |   expect(audit!.nodes).toBeLessThanOrEqual(600);
  63  |   expect(audit!.images).toBe(0);
  64  |   expect(audit!.backgrounds).toEqual([]);
  65  |   expect(audit!.base64).toBe(false);
  66  |   expect(audit!.kTag).toBe('text');
  67  |   expect(audit!.arTag).toBe('text');
  68  |   expect(audit!.hasK).toBe(true);
  69  |   expect(audit!.hasAr).toBe(true);
  70  |   // The text nodes use the Arabic font token (--font-arabic from layout.tsx),
  71  |   // not a path or an image. Computed style resolves the variable, so compare
  72  |   // against the token's own computed value.
  73  |   expect(audit!.arabicToken.length).toBeGreaterThan(0);
  74  |   expect(audit!.kFont?.startsWith(audit!.arabicToken)).toBe(true);
  75  |   expect(audit!.arFont?.startsWith(audit!.arabicToken)).toBe(true);
  76  | });
  77  | 
  78  | test('a real failure drives error pose, anger and a caption with the literal code and location', async ({ page }) => {
  79  |   await openBuild(page);
  80  |   await emit(
  81  |     page,
  82  |     { type: 'gen.started', runId: 'e2e-error' },
  83  |     {
  84  |       type: 'gen.failed',
  85  |       runId: 'e2e-error',
  86  |       failure: {
  87  |         kind: 'typecheck',
  88  |         code: 'TS2322',
  89  |         file: 'src/Hub.tsx',
  90  |         line: 42,
  91  |         message: "Type 'string' is not assignable to type 'number'",
  92  |         attempt: 1,
  93  |       },
  94  |     },
  95  |   );
  96  | 
  97  |   await expect(rig(page)).toHaveAttribute('data-pose', 'error');
  98  |   await expect(rig(page)).toHaveAttribute('data-anger', '1');
> 99  |   await expect(bubble(page)).toContainText('TS2322');
      |                              ^ Error: expect(locator).toContainText(expected) failed
  100 |   await expect(bubble(page)).toContainText('src/Hub.tsx:42');
  101 |   await expect(bubble(page)).toContainText("Type 'string' is not assignable to type 'number'");
  102 |   await expect(bubble(page)).toContainText('غاضب لأن');
  103 | 
  104 |   // The visually hidden live region receives the same sentence (throttled, never dropped).
  105 |   const status = page.locator('[role="status"][data-part="announce"]');
  106 |   await expect(status).toContainText('TS2322', { timeout: 5_000 });
  107 |   await expect(status).toContainText('src/Hub.tsx:42');
  108 | });
  109 | 
  110 | test('anger follows the real attempt counter 1 → 2 → 3 and cools only on a real success', async ({ page }) => {
  111 |   await openBuild(page);
  112 |   await emit(page, { type: 'gen.started', runId: 'e2e-anger' });
  113 |   for (const attempt of [1, 2, 3, 4]) {
  114 |     await emit(page, {
  115 |       type: 'gen.failed',
  116 |       runId: 'e2e-anger',
  117 |       failure: { kind: 'build', message: 'failed to compile', attempt },
  118 |     });
  119 |     await expect(rig(page)).toHaveAttribute('data-anger', String(Math.min(3, attempt)));
  120 |   }
  121 |   await expect(rig(page)).toHaveAttribute('data-pose', 'error');
  122 | 
  123 |   await emit(page, { type: 'preview.ready', runId: 'e2e-anger' });
  124 |   await expect(rig(page)).toHaveAttribute('data-pose', 'success');
  125 |   await expect(rig(page)).toHaveAttribute('data-anger', '0');
  126 |   await expect(bubble(page)).toContainText('المعاينة جاهزة');
  127 |   await expect(bubble(page)).toContainText('أصلحتُ');
  128 | });
  129 | 
  130 | test('a stale run never changes the current run', async ({ page }) => {
  131 |   await openBuild(page);
  132 |   await emit(page, { type: 'gen.started', runId: 'old-run' }, { type: 'gen.started', runId: 'new-run' });
  133 |   await expect(rig(page)).toHaveAttribute('data-pose', 'idle');
  134 | 
  135 |   await emit(page, {
  136 |     type: 'gen.failed',
  137 |     runId: 'old-run',
  138 |     failure: { kind: 'typecheck', code: 'TS2322', file: 'src/Hub.tsx', line: 42, message: 'stale', attempt: 3 },
  139 |   });
  140 |   await expect(rig(page)).toHaveAttribute('data-pose', 'idle');
  141 |   await expect(rig(page)).toHaveAttribute('data-anger', '0');
  142 |   await expect(bubble(page)).toContainText('بدأ التوليد');
  143 | 
  144 |   // An event with an empty runId is rejected outright.
  145 |   await emit(page, { type: 'gen.failed', runId: '', failure: { kind: 'build', message: 'no run', attempt: 2 } });
  146 |   await expect(rig(page)).toHaveAttribute('data-pose', 'idle');
  147 |   await expect(rig(page)).toHaveAttribute('data-anger', '0');
  148 | });
  149 | 
  150 | test('the dock is fixed, keeps pointer-events off its container, never changes scrollHeight and never covers editor lines', async ({ page }) => {
  151 |   await openBuild(page);
  152 |   const before = await page.evaluate(() => document.documentElement.scrollHeight);
  153 | 
  154 |   await emit(
  155 |     page,
  156 |     { type: 'gen.started', runId: 'e2e-layout' },
  157 |     { type: 'gen.file.begin', runId: 'e2e-layout', path: 'src/components/build/r3/BuildStudio.tsx' },
  158 |     { type: 'gen.chunk', runId: 'e2e-layout', path: 'src/components/build/r3/BuildStudio.tsx', line: 12, lineLengths: [12, 48, 72, 36, 9, 61] },
  159 |     { type: 'gen.failed', runId: 'e2e-layout', failure: { kind: 'lint', code: 'no-unused-vars', file: 'src/Hub.tsx', line: 42, message: 'unused variable', attempt: 2 } },
  160 |   );
  161 |   await expect(rig(page)).toHaveAttribute('data-pose', 'error');
  162 |   await expect(rig(page)).toHaveAttribute('data-anger', '2');
  163 |   await page.waitForTimeout(350);
  164 | 
  165 |   const layout = await page.evaluate(() => {
  166 |     const dock = document.querySelector('[data-kx-mascot]') as HTMLElement | null;
  167 |     const svg = dock?.querySelector('svg') ?? null;
  168 |     const bub = dock?.querySelector('[data-part="bubble"]') as HTMLElement | null;
  169 |     if (!dock || !svg) return null;
  170 |     const d = dock.getBoundingClientRect();
  171 |     const s = svg.getBoundingClientRect();
  172 |     const b = bub?.getBoundingClientRect() ?? null;
  173 |     const lines = [...document.querySelectorAll<HTMLElement>('.bo-code__line, textarea.bo-code__body, [data-active-line]')];
  174 |     const overlaps = (a: DOMRect, c: DOMRect) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
  175 |     const covered = b ? lines.filter((line) => overlaps(b, line.getBoundingClientRect())).length : 0;
  176 |     return {
  177 |       position: getComputedStyle(dock).position,
  178 |       pointerEvents: getComputedStyle(dock).pointerEvents,
  179 |       scrollHeight: document.documentElement.scrollHeight,
  180 |       innerWidth: window.innerWidth,
  181 |       innerHeight: window.innerHeight,
  182 |       dock: { left: d.left, top: d.top, right: d.right, bottom: d.bottom },
  183 |       svg: { left: s.left, top: s.top, right: s.right, bottom: s.bottom, width: s.width },
  184 |       bubble: b ? { left: b.left, top: b.top, right: b.right, bottom: b.bottom } : null,
  185 |       editorLines: lines.length,
  186 |       covered,
  187 |     };
  188 |   });
  189 |   expect(layout).not.toBeNull();
  190 |   expect(layout!.position).toBe('fixed');
  191 |   expect(layout!.pointerEvents).toBe('none');
  192 |   expect(layout!.scrollHeight).toBe(before);
  193 |   expect(layout!.bubble).not.toBeNull();
  194 |   expect(layout!.covered).toBe(0);
  195 |   // The whole dock stays inside the viewport on every supported width.
  196 |   expect(layout!.dock.left).toBeGreaterThanOrEqual(0);
  197 |   expect(layout!.dock.top).toBeGreaterThanOrEqual(0);
  198 |   expect(layout!.dock.right).toBeLessThanOrEqual(layout!.innerWidth);
  199 |   expect(layout!.dock.bottom).toBeLessThanOrEqual(layout!.innerHeight);
```