# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: routes.spec.ts >> route rendering >> /build/hub renders with a heading and a language
- Location: e2e/routes.spec.ts:154:5

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('h1')
Expected: 1
Received: 0
Timeout:  15000ms

Call log:
  - Expect "toHaveCount" locator('h1') with timeout 15000ms
  - waiting for locator('h1')
    33 × locator resolved to 0 elements
       - unexpected value "0"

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
        - paragraph [ref=e84]: KNOuX Build OS
        - generic [ref=e85]: Project workspace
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
          - group [ref=e205]:
            - generic "Platform 3 ▸" [ref=e206] [cursor=pointer]:
              - generic [aria-hidden] [ref=e207]: ⚙
              - text: Platform
              - generic [ref=e208]: "3"
              - text: ▸
        - generic [ref=e209]:
          - generic [ref=e210]: PROJECTS
          - link "KNOUX ONE" [ref=e211] [cursor=pointer]:
            - /url: /build/apps?product=knoux-one
          - link "KNOuX Forge" [ref=e212] [cursor=pointer]:
            - /url: /build/apps?product=kforge
          - link "KNOuX Repair" [ref=e213] [cursor=pointer]:
            - /url: /build/apps?product=knoux-repair
          - link "KNOuX SmartOrganizer" [ref=e214] [cursor=pointer]:
            - /url: /build/apps?product=knoux-smartorganizer
        - generic [ref=e215]:
          - button "Open the Documents hub" [ref=e216] [cursor=pointer]: Documents ▤
          - button "Sigil — Sentinel guide" [ref=e217] [cursor=pointer]: Sigil ◈
      - main [ref=e218]:
        - generic [ref=e220]:
          - tablist "أقسام غرفة القيادة" [ref=e221]:
            - tab "نظرة عامة" [selected] [ref=e222] [cursor=pointer]:
              - generic [aria-hidden] [ref=e223]: "01"
            - tab "المنصات" [ref=e225] [cursor=pointer]:
              - generic [aria-hidden] [ref=e226]: "02"
            - tab "القوالب" [ref=e228] [cursor=pointer]:
              - generic [aria-hidden] [ref=e229]: "03"
          - tabpanel "نظرة عامة" [ref=e231]:
            - region "غرفة قيادة KNOuX" [ref=e232]:
              - generic [ref=e233]:
                - paragraph [ref=e234]:
                  - generic [ref=e235]: KNOUX BUILD OS
                  - generic [aria-hidden] [ref=e236]: ◆
                  - generic [ref=e237]: غرفة القيادة
                - heading "غرفة قيادة KNOuX" [level=2] [ref=e238]
                - paragraph [ref=e239]: حالة المشروع والتشغيل والمزوّدين وسلامة السجل وقوالب المكتبة — كل رقم مقروء من مصدره.
                - group "حالة الجلسة" [ref=e240]:
                  - generic [ref=e241]: "المشروع: تعذّر قراءة المشروع"
                  - generic [ref=e243]: "التشغيل: لا تشغيل مُبلَّغ"
                  - generic [ref=e245]: "المحوّل: المحوّل غير مقروء"
                  - generic [ref=e247]: "Git: Git غير مقروء"
              - generic [ref=e249]:
                - link "ابدأ بناءً" [ref=e250] [cursor=pointer]:
                  - /url: /build/pipeline
                  - text: ابدأ بناءً
                  - generic [aria-hidden] [ref=e251]: ←
                - link "تصفّح السوق" [ref=e252] [cursor=pointer]:
                  - /url: /build/market
                  - text: تصفّح السوق
                  - generic [aria-hidden] [ref=e253]: ↗
            - group "مؤشرات سريعة" [ref=e254]:
              - article [ref=e255]:
                - heading "منتجات KNOuX المسجّلة" [level=3] [ref=e256]
                - paragraph [ref=e257]: "7"
                - generic [ref=e258]: من سجل المنتجات الداخلي
              - article [ref=e260]:
                - heading "المشروع الحالي" [level=3] [ref=e261]
                - paragraph [ref=e262]: تعذّر قراءة المشروع
                - link "افتح مساحة العمل" [ref=e264] [cursor=pointer]:
                  - /url: /build
                  - text: افتح مساحة العمل
                  - generic [aria-hidden] [ref=e265]: ↗
              - article [ref=e266]:
                - heading "التشغيل" [level=3] [ref=e267]
                - paragraph [ref=e268]: لا تشغيل مُبلَّغ
                - link "افتح الإعدادات لربط runtime" [ref=e270] [cursor=pointer]:
                  - /url: /build/settings
                  - text: افتح الإعدادات لربط runtime
                  - generic [aria-hidden] [ref=e271]: ↗
              - article [ref=e272]:
                - heading "آخر نشاط" [level=3] [ref=e273]
                - paragraph [ref=e274]: لا نشاط مسجّل في هذه الجلسة
                - generic [ref=e275]: الجلسة الحالية
            - group "المنصات والسجلات" [ref=e277]:
              - article [ref=e278]:
                - heading "سجل البرمجيات" [level=3] [ref=e283]
                - paragraph [ref=e284]: كتالوج منتجات KNOuX الداخلي.
                - paragraph [ref=e285]: 7 منتجات مسجّلة
                - link "افتح التطبيقات" [ref=e287] [cursor=pointer]:
                  - /url: /build/apps
                  - text: افتح التطبيقات
                  - generic [aria-hidden] [ref=e288]: ↗
              - article [ref=e289]:
                - heading "دليل الوكلاء" [level=3] [ref=e296]
                - paragraph [ref=e297]: سجلات الوكلاء وقدراتهم من ملف السجل.
                - paragraph [ref=e298]: 20 وكيلًا في السجل
                - link "افتح الوكلاء" [ref=e300] [cursor=pointer]:
                  - /url: /build/agents
                  - text: افتح الوكلاء
                  - generic [aria-hidden] [ref=e301]: ↗
              - article [ref=e302]:
                - heading "كتالوج المزوّدين" [level=3] [ref=e307]
                - paragraph [ref=e308]: من بيئة التشغيل الحقيقية.
                - status [ref=e309]: تعذّر قراءة حالة المزوّدين الآن.
                - generic [ref=e310]:
                  - button "إعادة المحاولة" [ref=e311] [cursor=pointer]
                  - link "افتح المزوّدين" [ref=e312] [cursor=pointer]:
                    - /url: /build/providers
                    - text: افتح المزوّدين
                    - generic [aria-hidden] [ref=e313]: ↗
              - 'article "من ملفات السجل: القوالب 18/18 · الوكلاء 20/20 · workflows 8/8" [ref=e314]':
                - heading "سلامة سجل السوق" [level=3] [ref=e320]
                - paragraph [ref=e321]: القوالب والوكلاء والـ workflows من ملفات السجل.
                - paragraph [ref=e322]: 46 سجلًا (18 قالبًا + 20 وكيلًا + 8 workflows) — 0 مفقود
                - link "افتح السوق" [ref=e324] [cursor=pointer]:
                  - /url: /build/market
                  - text: افتح السوق
                  - generic [aria-hidden] [ref=e325]: ↗
            - region "قوالب المكتبة (6 من 18)" [ref=e326]:
              - generic [ref=e327]:
                - generic [ref=e328]:
                  - paragraph [ref=e329]:
                    - generic [ref=e330]: LIBRARY
                    - generic [aria-hidden] [ref=e331]: ◆
                    - generic [ref=e332]: مكتبة القوالب
                  - heading "قوالب المكتبة (6 من 18)" [level=2] [ref=e333]:
                    - text: قوالب المكتبة
                    - generic [ref=e334]: (6 من 18)
                - navigation "صفحات القوالب" [ref=e335]:
                  - button "السابق" [disabled] [ref=e336]
                  - generic [ref=e337]: صفحة 1 من 3
                  - button "التالي" [ref=e338] [cursor=pointer]
              - generic [ref=e339]:
                - article [ref=e340]:
                  - generic [ref=e341]:
                    - img "A sculpted dark bust fragment floating above a violet gallery plinth" [ref=e342]
                    - generic: v1.0.0
                  - generic [ref=e343]:
                    - heading [level=3] [ref=e344]:
                      - link "KNOUX 3D Artist Portfolio" [ref=e345] [cursor=pointer]:
                        - /url: /build/market/templates/3d-artist-portfolio
                    - paragraph [ref=e346]: Portfolios
                - article [ref=e347]:
                  - generic [ref=e348]:
                    - img "A floating violet glass dashboard volume with empty luminous chart geometry" [ref=e349]
                    - generic: v1.0.0
                  - generic [ref=e350]:
                    - heading [level=3] [ref=e351]:
                      - link "KNOUX Admin Console" [ref=e352] [cursor=pointer]:
                        - /url: /build/market/templates/admin-console
                    - paragraph [ref=e353]: Dashboards and Admin Interfaces
                - article [ref=e354]:
                  - generic [ref=e355]:
                    - img "Overlapping dark editorial planes with a gold rule across a violet grid" [ref=e356]
                    - generic: v1.0.0
                  - generic [ref=e357]:
                    - heading [level=3] [ref=e358]:
                      - link "KNOUX Agency Website" [ref=e359] [cursor=pointer]:
                        - /url: /build/market/templates/agency-website
                    - paragraph [ref=e360]: Websites and Landing Pages
                - article [ref=e361]:
                  - generic [ref=e362]:
                    - img "A floating dark console volume with empty luminous chart geometry" [ref=e363]
                    - generic: v1.0.0
                  - generic [ref=e364]:
                    - heading [level=3] [ref=e365]:
                      - link "KNOUX Analytics Dashboard" [ref=e366] [cursor=pointer]:
                        - /url: /build/market/templates/analytics-dashboard
                    - paragraph [ref=e367]: Dashboards and Admin Interfaces
                - article [ref=e368]:
                  - generic [ref=e369]:
                    - img "An obsidian armored figure silhouette on a glass stage under violet rim light" [ref=e370]
                    - generic: v1.0.0
                  - generic [ref=e371]:
                    - heading [level=3] [ref=e372]:
                      - link "KNOUX Character Showcase" [ref=e373] [cursor=pointer]:
                        - /url: /build/market/templates/character-showcase
                    - paragraph [ref=e374]: 3D Models and Scenes
                - article [ref=e375]:
                  - generic [ref=e376]:
                    - img "Three overlapping translucent violet panels holding empty luminous frames" [ref=e377]
                    - generic: v1.0.0
                  - generic [ref=e378]:
                    - heading [level=3] [ref=e379]:
                      - link "KNOUX Creative Studio Portfolio" [ref=e380] [cursor=pointer]:
                        - /url: /build/market/templates/creative-studio-portfolio
                    - paragraph [ref=e381]: Portfolios
    - contentinfo "Workspace status" [ref=e382]:
      - generic [ref=e383]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e385]: "UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
      - generic [ref=e386]:
        - button "Build sound" [ref=e387] [cursor=pointer]: Sound
        - button "Activity · 0" [ref=e388] [cursor=pointer]
        - button "Commands" [ref=e389] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e390] [cursor=pointer]: Arrival ↺
  - alert [ref=e391]
```

# Test source

```ts
  66  |  * A responsive run is 1386 navigations spread over an hour on a loaded
  67  |  * machine. The server underneath it is a single Node process, and a TCP
  68  |  * connection can be refused by the operating system for reasons that have
  69  |  * nothing to do with the page: the listen backlog filling, a keep-alive
  70  |  * socket being torn down between the browser's SYN and the server's accept.
  71  |  *
  72  |  * When that happened the suite reported it as a broken route:
  73  |  *
  74  |  *   Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:3311/creative
  75  |  *
  76  |  * The failure named `/creative` at 1024x768, and `/creative` at 1024x768
  77  |  * passed, with an overflow of zero, minutes later in the same run. That is a
  78  |  * transport blip being reported as a layout defect, and it is worse than no
  79  |  * test at all: it sends the next person to look for an overflow that does not
  80  |  * exist.
  81  |  *
  82  |  * So the retry is scoped as narrowly as it can be:
  83  |  *
  84  |  *   - only a connection-level error is retried. An overflow, a missing
  85  |  *     heading, a timeout waiting for an element — none of those are retried,
  86  |  *     because none of them are transport faults;
  87  |  *   - the page is reloaded and re-measured from scratch. The assertion still
  88  |  *     runs against a page that actually loaded;
  89  |  *   - the retry is bounded. If the server is genuinely down, the test still
  90  |  *     fails, with the original connection error.
  91  |  *
  92  |  * A refused request is therefore never converted into a pass. It is only
  93  |  * allowed to become a pass by being replaced by a request that succeeded and
  94  |  * was then measured on its merits.
  95  |  */
  96  | const CONNECTION_LEVEL_ERRORS = [
  97  |   'net::ERR_CONNECTION_REFUSED',
  98  |   'net::ERR_CONNECTION_RESET',
  99  |   'net::ERR_CONNECTION_CLOSED',
  100 |   'net::ERR_EMPTY_RESPONSE',
  101 |   'net::ERR_SOCKET_NOT_CONNECTED',
  102 | ];
  103 | 
  104 | async function gotoRoute(
  105 |   page: import('@playwright/test').Page,
  106 |   route: string,
  107 |   attempts = 4,
  108 | ): Promise<import('@playwright/test').Response | null> {
  109 |   let lastError: unknown;
  110 |   for (let attempt = 1; attempt <= attempts; attempt += 1) {
  111 |     try {
  112 |       return await page.goto(route, { waitUntil: 'domcontentloaded' });
  113 |     } catch (error) {
  114 |       const message = String(error);
  115 |       const transportFault = CONNECTION_LEVEL_ERRORS.some((code) => message.includes(code));
  116 |       if (!transportFault || attempt === attempts) throw error;
  117 |       lastError = error;
  118 |       // Bounded backoff: a server that is restarting needs a moment, and a
  119 |       // server that is gone must not be waited on forever.
  120 |       await page.waitForTimeout(500 * attempt);
  121 |     }
  122 |   }
  123 |   throw lastError;
  124 | }
  125 | 
  126 | test('Home wing descriptions remain fully readable with keyboard focus at narrow widths', async ({ page }) => {
  127 |   // Home's wing block is DivisionGalaxy: eight focusable planets, and the
  128 |   // world panel beside the constellation describes whichever planet holds
  129 |   // focus. Every wing's statement must be fully readable when its planet is
  130 |   // focused, at every narrow width.
  131 |   for (const width of [1440, 820, 768, 390, 360]) {
  132 |     await page.setViewportSize({ width, height: 900 });
  133 |     await page.goto('/');
  134 |     await page.evaluate(() => document.fonts.ready);
  135 |     const planets = page.locator('[data-galaxy-planet]');
  136 |     await expect(planets).toHaveCount(8);
  137 |     const statement = page.locator('[data-galaxy-statement]');
  138 |     for (let index = 0; index < 8; index += 1) {
  139 |       await planets.nth(index).focus();
  140 |       await expect(planets.nth(index)).toHaveAttribute('aria-pressed', 'true');
  141 |       await expect(statement).toBeVisible();
  142 |       const text = (await statement.innerText()).trim();
  143 |       expect(text.length, `Wing ${index + 1} shows no statement at ${width}px`).toBeGreaterThan(0);
  144 |       expect(
  145 |         await statement.evaluate((element) => element.scrollHeight - element.clientHeight),
  146 |         `Wing ${index + 1} statement clipped at ${width}px`,
  147 |       ).toBeLessThanOrEqual(1);
  148 |     }
  149 |   }
  150 | });
  151 | 
  152 | test.describe('route rendering', () => {
  153 |   for (const route of PRIMARY_ROUTES) {
  154 |     test(`${route} renders with a heading and a language`, async ({ page }) => {
  155 |       const response = await gotoRoute(page, route);
  156 |       expect(response?.status(), `${route} must respond 200`).toBe(200);
  157 | 
  158 |       await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  159 |       await expect(page.locator('.store-starfield')).toHaveCount(1);
  160 |       await expect(page.locator('.store-starfield')).toHaveAttribute('aria-hidden', 'true');
  161 | 
  162 |       // A page with no h1 is a page whose structure cannot be navigated. One
  163 |       // h1 is checked rather than several, because several usually means the
  164 |       // composition is accidental.
  165 |       const h1 = page.locator('h1');
> 166 |       await expect(h1).toHaveCount(1);
      |                        ^ Error: expect(locator).toHaveCount(expected) failed
  167 |       const heading = (await h1.first().innerText()).trim();
  168 |       expect(heading.length, `${route} must have a non-empty h1`).toBeGreaterThan(1);
  169 | 
  170 |       // Landmarks: a main region, and a way past the navigation.
  171 |       await expect(page.locator('main, [role="main"]').first()).toBeVisible();
  172 | 
  173 |       /**
  174 |        * The navigation landmark must exist, and it must be reachable.
  175 |        *
  176 |        * The first version asserted `nav` was *visible*, which is true on
  177 |        * desktop and false on every mobile route: below 760px the desktop
  178 |        * navigation is hidden and the mobile panel — a real `<nav>` inside a
  179 |        * collapsed overlay — is what a visitor actually uses. Thirty-three
  180 |        * routes failed for a layout decision that was correct.
  181 |        *
  182 |        * So this asks the question the check was written for: can a keyboard
  183 |        * user get to the navigation from here? At any width that is a visible
  184 |        * navigation control — the desktop bar itself, or the toggle that opens
  185 |        * the mobile panel. A control that is present and visible, and whose
  186 |        * activation reveals a `<nav>`, is the thing that is actually required.
  187 |        */
  188 |       const navigation = await page.evaluate(() => {
  189 |         const visible = (element: Element | null) => {
  190 |           if (!element) return false;
  191 |           const rect = element.getBoundingClientRect();
  192 |           const style = getComputedStyle(element);
  193 |           return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
  194 |         };
  195 |         const navs = Array.from(document.querySelectorAll('nav'));
  196 |         const toggles = Array.from(
  197 |           document.querySelectorAll('.mobile-toggle, [aria-controls][aria-expanded]'),
  198 |         );
  199 |         return {
  200 |           navLandmarks: navs.length,
  201 |           anyNavVisible: navs.some(visible),
  202 |           toggle: toggles.find(visible)?.getAttribute('aria-label') ?? null,
  203 |         };
  204 |       });
  205 | 
  206 |       expect(
  207 |         navigation.navLandmarks,
  208 |         `${route} has no <nav> landmark at all`,
  209 |       ).toBeGreaterThan(0);
  210 |       expect(
  211 |         navigation.anyNavVisible || navigation.toggle !== null,
  212 |         `${route} offers no way to reach the navigation at ${page.viewportSize()?.width}px: ` +
  213 |           `no visible <nav> and no visible navigation control`,
  214 |       ).toBe(true);
  215 |     });
  216 |   }
  217 | });
  218 | 
  219 | /**
  220 |  * No horizontal overflow, at every width the site claims to support.
  221 |  *
  222 |  * This is the one responsive property that is objectively true or false: a
  223 |  * document that scrolls sideways at 375px is broken at 375px, regardless of how
  224 |  * the page looks. It is measured from the document, not from a CSS class, so
  225 |  * a regression introduced anywhere is caught.
  226 |  */
  227 | test.describe('responsive geometry', () => {
  228 |   /**
  229 |    * One route per test, at every width the site claims to support.
  230 |    *
  231 |    * The measurement was a loop inside a single test: one test loaded all
  232 |    * forty-two public routes at one width. Every route was measured exactly as
  233 |    * before, but the test had to finish all of them inside one 60s budget, so
  234 |    * on a real mobile profile — where a page costs a second and a half — the
  235 |    * budget expired before the last route was measured. The failure that came
  236 |    * out of that was a timeout, not a defect, and a timeout hides the route it
  237 |    * happened on.
  238 |    *
  239 |    * The property being claimed is per page: this route does not overflow at
  240 |    * this width. So it is now measured per page, at the same widths, with the
  241 |    * same threshold and the same message. Nothing is skipped, nothing is
  242 |    * relaxed, and a failure names the route and the width that failed.
  243 |    */
  244 |   for (const size of RESPONSIVE_MATRIX) {
  245 |     for (const route of PRIMARY_ROUTES) {
  246 |       test(`no horizontal overflow at ${size.name} · ${route}`, async ({ page }) => {
  247 |         await page.setViewportSize({ width: size.width, height: size.height });
  248 | 
  249 |         await gotoRoute(page, route);
  250 |         await settleLayout(page);
  251 | 
  252 |         const measurement = await page.evaluate(() => {
  253 |           const doc = document.documentElement;
  254 |           // 1px of tolerance: a sub-pixel rounding artefact is not a defect,
  255 |           // and failing on it would train people to ignore this test.
  256 |           const overflow = doc.scrollWidth - doc.clientWidth;
  257 |           const offenders: string[] = [];
  258 |           if (overflow > 1) {
  259 |             for (const el of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
  260 |               const rect = el.getBoundingClientRect();
  261 |               if (rect.width === 0) continue;
  262 |               if (rect.right > doc.clientWidth + 1 || rect.left < -1) {
  263 |                 const id = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${
  264 |                   el.className && typeof el.className === 'string'
  265 |                     ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}`
  266 |                     : ''
```