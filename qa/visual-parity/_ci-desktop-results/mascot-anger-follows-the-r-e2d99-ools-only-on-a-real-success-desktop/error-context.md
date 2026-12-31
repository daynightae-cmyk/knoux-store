# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: mascot.spec.ts >> anger follows the real attempt counter 1 → 2 → 3 and cools only on a real success
- Location: e2e/mascot.spec.ts:110:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('[data-kx-mascot] [data-part="bubble"]')
Expected substring: "المعاينة جاهزة"
Error: strict mode violation: locator('[data-kx-mascot] [data-part="bubble"]') resolved to 2 elements:
    1) <div dir="auto" aria-hidden="true" data-part="bubble" class="djhP_a_bubble">…</div> aka getByText('اقتراحأنا ماسك سياق الخطأ — اطلب مني إعادة المحاولة')
    2) <div dir="auto" aria-hidden="true" data-part="bubble" class="djhP_a_bubble">…</div> aka getByText('تمّالمعاينة جاهزة · أصلحتُ: فشل البناء: failed to compile')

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
          - generic: أنا ماسك سياق الخطأ — اطلب مني إعادة المحاولة
        - generic [aria-hidden]:
          - generic: تمّ
          - generic: "المعاينة جاهزة · أصلحتُ: فشل البناء: failed to compile"
        - button "فاعل التميمة" [ref=e5] [cursor=pointer]:
          - img "KNOuX Sentinel" [ref=e6]:
            - generic [ref=e47]:
              - generic [ref=e48]: K
              - generic [ref=e49]: استجابة
        - button "التفاصيل" [ref=e80] [cursor=pointer]
    - status [ref=e81]: "تمّ: المعاينة جاهزة · أصلحتُ: فشل البناء: failed to compile"
    - banner [ref=e82]:
      - generic [ref=e90]:
        - paragraph [ref=e91]: Project Hub
        - generic [ref=e92]: Getting Started · KNOuX Build OS
      - navigation "Build surfaces" [ref=e94]:
        - button "BUILD" [pressed] [ref=e95] [cursor=pointer]
        - button "PREVIEW" [ref=e96] [cursor=pointer]
        - button "CODE" [ref=e97] [cursor=pointer]
        - button "REGISTRY" [ref=e98] [cursor=pointer]
      - generic [ref=e99]:
        - generic [ref=e100]:
          - generic [ref=e101]: Project
          - generic "UNREAD" [ref=e102]
        - generic [ref=e103]:
          - generic [ref=e104]: Environment
          - generic "PRODUCTION" [ref=e105]
        - generic [ref=e106]:
          - generic [ref=e107]: Branch
          - generic "UNREAD" [ref=e108]
      - generic [ref=e109]:
        - button "Search" [ref=e110] [cursor=pointer]:
          - generic [aria-hidden] [ref=e111]: ⌕
        - button "Notifications" [ref=e112] [cursor=pointer]:
          - generic [aria-hidden] [ref=e113]: ♢
        - generic "Account" [ref=e114]: K
        - 'status "KNOuX indicator: error" [ref=e115]'
        - group [ref=e116]:
          - generic "Details" [ref=e117] [cursor=pointer]
    - generic [ref=e118]:
      - complementary "Workspace navigation" [ref=e119]:
        - generic [ref=e120]:
          - img "KNOuX Sentinel" [ref=e122]:
            - generic [ref=e157]:
              - generic [ref=e158]: K
              - generic [ref=e159]: استجابة
          - strong [ref=e188]: KNOuX
          - generic [ref=e189]: BUILD
        - button "New build" [ref=e190] [cursor=pointer]:
          - text: New build
          - generic [aria-hidden] [ref=e191]: ↗
        - navigation "Destinations" [ref=e192]:
          - group [ref=e193]:
            - generic "Workspace 4 ▸" [ref=e194] [cursor=pointer]:
              - generic [aria-hidden] [ref=e195]: ▣
              - text: Workspace
              - generic [ref=e196]: "4"
              - text: ▸
            - generic [ref=e197]:
              - link "01 Getting Started" [ref=e198] [cursor=pointer]:
                - /url: /build
                - generic [ref=e199]: "01"
                - generic [aria-hidden] [ref=e200]: ▣
                - text: Getting Started
              - link "02 Engineering" [ref=e201] [cursor=pointer]:
                - /url: /build/engineering
                - generic [ref=e202]: "02"
                - generic [aria-hidden] [ref=e203]: ◈
                - text: Engineering
              - link "03 Pipeline" [ref=e204] [cursor=pointer]:
                - /url: /build/pipeline
                - generic [ref=e205]: "03"
                - generic [aria-hidden] [ref=e206]: ⌁
                - text: Pipeline
              - link "04 Apps" [ref=e207] [cursor=pointer]:
                - /url: /build/apps
                - generic [ref=e208]: "04"
                - generic [aria-hidden] [ref=e209]: ⬡
                - text: Apps
          - group [ref=e210]:
            - generic "Ship & Run 5 ▸" [ref=e211] [cursor=pointer]:
              - generic [aria-hidden] [ref=e212]: ⌘
              - text: Ship & Run
              - generic [ref=e213]: "5"
              - text: ▸
          - group [ref=e214]:
            - generic "AI Universe 5 ▸" [ref=e215] [cursor=pointer]:
              - generic [aria-hidden] [ref=e216]: ✣
              - text: AI Universe
              - generic [ref=e217]: "5"
              - text: ▸
          - group [ref=e218]:
            - generic "Platform 3 ▸" [ref=e219] [cursor=pointer]:
              - generic [aria-hidden] [ref=e220]: ⚙
              - text: Platform
              - generic [ref=e221]: "3"
              - text: ▸
        - generic [ref=e222]:
          - generic [ref=e223]: PROJECTS
          - link "KNOUX ONE" [ref=e224] [cursor=pointer]:
            - /url: /build/apps?product=knoux-one
          - link "KNOuX Forge" [ref=e225] [cursor=pointer]:
            - /url: /build/apps?product=kforge
          - link "KNOuX Repair" [ref=e226] [cursor=pointer]:
            - /url: /build/apps?product=knoux-repair
          - link "KNOuX SmartOrganizer" [ref=e227] [cursor=pointer]:
            - /url: /build/apps?product=knoux-smartorganizer
        - generic [ref=e228]:
          - button "Open the Documents hub" [ref=e229] [cursor=pointer]: Documents ▤
          - button "Sigil — Sentinel guide" [ref=e230] [cursor=pointer]: Sigil ◈
      - main [ref=e231]:
        - region "Build workspace" [ref=e233]:
          - generic [ref=e235]:
            - generic [ref=e236]:
              - region "Project Hub" [ref=e237]:
                - generic [ref=e245]:
                  - heading "Project Hub" [level=1] [ref=e246]
                  - paragraph [ref=e247]: Manage real projects, inspect their measured state and continue in Build Studio.
                - generic [ref=e248]: Build. Verify. Ship.
              - region "Workspace summary" [ref=e249]:
                - article [ref=e250]:
                  - generic [ref=e254]:
                    - generic [ref=e255]: Known Projects
                    - strong [ref=e256]: "0"
                    - generic [ref=e257]: 0 current · 0 session
                - article [ref=e258]:
                  - generic [ref=e262]:
                    - generic [ref=e263]: Current Project
                    - strong [ref=e264]: "0"
                    - generic "PROJECT WITHHELD" [ref=e265]
                - article [ref=e266]:
                  - generic [ref=e270]:
                    - generic [ref=e271]: Runtime
                    - strong [ref=e272]: NO RUNTIME REPORTED
                    - generic [ref=e273]: UNKNOWN
                - article [ref=e274]:
                  - generic [ref=e278]:
                    - generic [ref=e279]: Recent Activity
                    - strong [ref=e280]: NONE
                    - generic [ref=e281]: 0 recorded events
              - region "Quick Actions" [ref=e282]:
                - generic [ref=e283]:
                  - heading "Quick Actions" [level=2] [ref=e288]
                  - link "View all actions →" [ref=e289] [cursor=pointer]:
                    - /url: /build/apps
                - generic [ref=e290]:
                  - button "Create New Project Project launcher" [ref=e291] [cursor=pointer]:
                    - generic [ref=e295]:
                      - text: Create New Project
                      - generic [ref=e296]: Project launcher
                  - button "Import from GitHub Existing project flow" [ref=e297] [cursor=pointer]:
                    - generic [ref=e301]:
                      - text: Import from GitHub
                      - generic [ref=e302]: Existing project flow
                  - link "Browse Templates 4 first-party" [ref=e303] [cursor=pointer]:
                    - /url: /build/market/catalog
                    - generic [ref=e307]:
                      - text: Browse Templates
                      - generic [ref=e308]: 4 first-party
                  - link "Open Marketplace Registry and agents" [ref=e309] [cursor=pointer]:
                    - /url: /build/market
                    - generic [ref=e313]:
                      - text: Open Marketplace
                      - generic [ref=e314]: Registry and agents
              - region "My Projects" [ref=e315]:
                - generic [ref=e316]:
                  - heading "My Projects" [level=2] [ref=e321]
                  - generic [ref=e322]:
                    - generic [ref=e323]: Search known projects
                    - searchbox "Search known projects" [ref=e326]
                  - group "Project filters" [ref=e327]:
                    - button "All (0)" [pressed] [ref=e328] [cursor=pointer]
                    - button "Current (0)" [ref=e329] [cursor=pointer]
                    - button "Session (0)" [ref=e330] [cursor=pointer]
                - generic [ref=e332]:
                  - strong [ref=e338]: No readable projects yet
                  - paragraph [ref=e339]: Create or import a project. Reference projects are never inserted into this list.
                  - button "Create or import" [ref=e340] [cursor=pointer]
                - generic [ref=e341]:
                  - generic [ref=e342]: Showing 0 of 0 matching projects
                  - generic [ref=e343]: UNKNOWN
              - generic [ref=e346]:
                - region "Templates Library" [ref=e347]:
                  - generic [ref=e348]:
                    - heading "Templates Library" [level=2] [ref=e354]
                    - link "View all →" [ref=e355] [cursor=pointer]:
                      - /url: /build/market/catalog
                  - generic [ref=e356]:
                    - link [ref=e357] [cursor=pointer]:
                      - /url: /build/market/templates/3d-artist-portfolio
                      - strong [ref=e360]: KNOUX 3D Artist Portfolio
                    - link [ref=e361] [cursor=pointer]:
                      - /url: /build/market/templates/admin-console
                      - strong [ref=e364]: KNOUX Admin Console
                    - link [ref=e365] [cursor=pointer]:
                      - /url: /build/market/templates/agency-website
                      - strong [ref=e368]: KNOUX Agency Website
                    - link [ref=e369] [cursor=pointer]:
                      - /url: /build/market/templates/analytics-dashboard
                      - strong [ref=e372]: KNOUX Analytics Dashboard
                - region "Plugins & Integrations" [ref=e373]:
                  - generic [ref=e374]:
                    - heading "Plugins & Integrations" [level=2] [ref=e380]
                    - link "View all →" [ref=e381] [cursor=pointer]:
                      - /url: /build/settings
                  - paragraph [ref=e382]: No integration inventory is readable on this deployment.
                - region "Deployment Status" [ref=e383]:
                  - generic [ref=e384]:
                    - heading "Deployment Status" [level=2] [ref=e390]
                    - link "View all →" [ref=e391] [cursor=pointer]:
                      - /url: /build/deployments
                  - generic [ref=e396]:
                    - strong [ref=e397]: UNKNOWN
                    - generic [ref=e398]: Deployment adapter
                  - generic [ref=e399]:
                    - generic [ref=e400]:
                      - term [ref=e401]: Verification
                      - definition [ref=e402]: VERIFICATION NOT RUN
                    - generic [ref=e403]:
                      - term [ref=e404]: Head
                      - definition [ref=e405]: UNKNOWN
                  - generic [ref=e406]:
                    - generic "No packaging adapter" [ref=e407]:
                      - strong [ref=e408]: Windows
                      - generic [ref=e409]: UNAVAILABLE
                    - generic "No packaging adapter" [ref=e410]:
                      - strong [ref=e411]: Android
                      - generic [ref=e412]: UNAVAILABLE
                    - generic "no artifact claimed" [ref=e413]:
                      - strong [ref=e414]: Web
                      - generic [ref=e415]: FRAMEWORK TARGET
            - complementary [ref=e416]:
              - region "Project Overview" [ref=e417]:
                - generic [ref=e418]:
                  - heading "Project Overview" [level=2] [ref=e423]
                  - generic [ref=e424]: CURRENT READ
                - generic [ref=e425]:
                  - generic [ref=e427]:
                    - strong [ref=e428]: 0%
                    - generic [ref=e429]: FACTS READ
                  - generic [ref=e430]:
                    - generic [ref=e431]:
                      - term [ref=e432]: Project
                      - definition [ref=e433]: PROJECT WITHHELD
                    - generic [ref=e434]:
                      - term [ref=e435]: Runtime
                      - definition [ref=e436]: NO RUNTIME REPORTED
                    - generic [ref=e437]:
                      - term [ref=e438]: Verification
                      - definition [ref=e439]: VERIFICATION NOT RUN
                    - generic [ref=e440]:
                      - term [ref=e441]: Deployment
                      - definition [ref=e442]: UNKNOWN
                - paragraph [ref=e443]: 0 of 6 workspace facts are readable. This is not a project-health or success score.
                - list "Build journey" [ref=e444]:
                  - listitem [ref=e445]:
                    - generic [ref=e449]:
                      - strong [ref=e450]: Create Project
                      - generic [ref=e451]: NOT CONNECTED
                  - listitem [ref=e452]:
                    - generic [ref=e456]:
                      - strong [ref=e457]: Develop & Enhance
                      - generic [ref=e458]: NO PROPOSAL YET
                  - listitem [ref=e459]:
                    - generic [ref=e463]:
                      - strong [ref=e464]: Test & Verify
                      - generic [ref=e465]: NOT RUN
                  - listitem [ref=e466]:
                    - generic [ref=e470]:
                      - strong [ref=e471]: Build & Deploy
                      - generic [ref=e472]: UNKNOWN
              - region "Recent Activity" [ref=e473]:
                - generic [ref=e474]:
                  - heading "Recent Activity" [level=2] [ref=e475]
                  - generic [ref=e478]: 0 EVENTS
                - paragraph [ref=e479]: No activity has been recorded in this session. Events appear only after a real workspace read, route or request.
              - button "KNOuX Assistant Shared canonical planner · from idea to a build plan Open assistant" [ref=e481] [cursor=pointer]:
                - generic [ref=e485]:
                  - strong [ref=e486]: KNOuX Assistant
                  - generic [ref=e487]: Shared canonical planner · from idea to a build plan
                - generic [ref=e488]:
                  - generic [ref=e489]: Open assistant
                  - generic [aria-hidden] [ref=e490]: →
          - generic [ref=e491]:
            - generic [ref=e492]: Project, provider and environment details require an account.
            - link "SIGN IN TO INSPECT ↗" [ref=e493] [cursor=pointer]:
              - /url: /login?next=%2Fbuild
    - contentinfo "Workspace status" [ref=e494]:
      - generic [ref=e495]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e497]: "UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
      - generic [ref=e498]:
        - button "Build sound" [ref=e499] [cursor=pointer]: Sound
        - button "Activity · 0" [ref=e500] [cursor=pointer]
        - button "Commands" [ref=e501] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e502] [cursor=pointer]: Arrival ↺
  - alert [ref=e503]
```

# Test source

```ts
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
  99  |   await expect(bubble(page)).toContainText('TS2322');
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
> 126 |   await expect(bubble(page)).toContainText('المعاينة جاهزة');
      |                              ^ Error: expect(locator).toContainText(expected) failed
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
  200 | });
  201 | 
  202 | test('reduced motion renders a static pose with no running animations', async ({ page }) => {
  203 |   await page.emulateMedia({ reducedMotion: 'reduce' });
  204 |   await openBuild(page);
  205 |   await emit(page, { type: 'gen.started', runId: 'e2e-motion' }, { type: 'gen.needs-input', runId: 'e2e-motion', reason: 'الخطة جاهزة للمراجعة' });
  206 |   await expect(rig(page)).toHaveAttribute('data-pose', 'waiting');
  207 |   await expect(bubble(page)).toContainText('الخطة جاهزة للمراجعة');
  208 |   const running = await page.evaluate(() => {
  209 |     const dock = document.querySelector('[data-kx-mascot]');
  210 |     if (!dock) return -1;
  211 |     return dock.getAnimations({ subtree: true }).filter((animation) => animation.playState === 'running').length;
  212 |   });
  213 |   expect(running).toBe(0);
  214 |   const transition = await rig(page).evaluate((node) => getComputedStyle(node).transitionDuration);
  215 |   expect(['0s', '0ms']).toContain(transition.split(',')[0].trim());
  216 | });
  217 | 
```