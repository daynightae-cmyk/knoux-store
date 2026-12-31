# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dev-bridge-runtime.spec.ts >> the settings bridge check starts unverified and reports what it measured
- Location: e2e/dev-bridge-runtime.spec.ts:84:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.waitForResponse: Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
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
        - button "التفاصيل" [ref=e72] [cursor=pointer]
    - status [ref=e73]
    - banner [ref=e74]:
      - generic [ref=e82]:
        - paragraph [ref=e83]: Settings
        - generic [ref=e84]: الإعدادات
      - generic [ref=e85]:
        - generic [ref=e86]:
          - generic [ref=e87]: Project
          - generic "UNREAD" [ref=e88]
        - generic [ref=e89]:
          - generic [ref=e90]: Environment
          - generic "PRODUCTION" [ref=e91]
        - generic [ref=e92]:
          - generic [ref=e93]: Branch
          - generic "UNREAD" [ref=e94]
      - generic [ref=e95]:
        - button "Search" [ref=e96] [cursor=pointer]:
          - generic [aria-hidden] [ref=e97]: ⌕
        - button "Notifications" [ref=e98] [cursor=pointer]:
          - generic [aria-hidden] [ref=e99]: ♢
        - generic "Account" [ref=e100]: K
        - 'status "KNOuX indicator: error" [ref=e101]'
        - group [ref=e102]:
          - generic "Details" [ref=e103] [cursor=pointer]
    - generic [ref=e104]:
      - complementary "Workspace navigation" [ref=e105]:
        - generic [ref=e106]:
          - img "KNOuX Sentinel" [ref=e108]:
            - generic [ref=e143]:
              - generic [ref=e144]: K
              - generic [ref=e145]: استجابة
          - strong [ref=e174]: KNOuX
          - generic [ref=e175]: BUILD
        - button "New build" [ref=e176] [cursor=pointer]:
          - text: New build
          - generic [aria-hidden] [ref=e177]: ↗
        - navigation "Destinations" [ref=e178]:
          - group [ref=e179]:
            - generic "Workspace 4 ▸" [ref=e180] [cursor=pointer]:
              - generic [aria-hidden] [ref=e181]: ▣
              - text: Workspace
              - generic [ref=e182]: "4"
              - text: ▸
            - generic [ref=e183]:
              - link "01 Getting Started" [ref=e184] [cursor=pointer]:
                - /url: /build
                - generic [ref=e185]: "01"
                - generic [aria-hidden] [ref=e186]: ▣
                - text: Getting Started
              - link "02 Engineering" [ref=e187] [cursor=pointer]:
                - /url: /build/engineering
                - generic [ref=e188]: "02"
                - generic [aria-hidden] [ref=e189]: ◈
                - text: Engineering
              - link "03 Pipeline" [ref=e190] [cursor=pointer]:
                - /url: /build/pipeline
                - generic [ref=e191]: "03"
                - generic [aria-hidden] [ref=e192]: ⌁
                - text: Pipeline
              - link "04 Apps" [ref=e193] [cursor=pointer]:
                - /url: /build/apps
                - generic [ref=e194]: "04"
                - generic [aria-hidden] [ref=e195]: ⬡
                - text: Apps
          - group [ref=e196]:
            - generic "Ship & Run 5 ▸" [ref=e197] [cursor=pointer]:
              - generic [aria-hidden] [ref=e198]: ⌘
              - text: Ship & Run
              - generic [ref=e199]: "5"
              - text: ▸
          - group [ref=e200]:
            - generic "AI Universe 5 ▸" [ref=e201] [cursor=pointer]:
              - generic [aria-hidden] [ref=e202]: ✣
              - text: AI Universe
              - generic [ref=e203]: "5"
              - text: ▸
          - group [ref=e204]:
            - generic "Platform 3 ▸" [ref=e205] [cursor=pointer]:
              - generic [aria-hidden] [ref=e206]: ⚙
              - text: Platform
              - generic [ref=e207]: "3"
              - text: ▸
            - generic [ref=e208]:
              - link "15 Settings" [ref=e209] [cursor=pointer]:
                - /url: /build/settings
                - generic [ref=e210]: "15"
                - generic [aria-hidden] [ref=e211]: ⚙
                - text: Settings
              - link "16 Market" [ref=e212] [cursor=pointer]:
                - /url: /build/market
                - generic [ref=e213]: "16"
                - generic [aria-hidden] [ref=e214]: ⬢
                - text: Market
              - link "17 Agents" [ref=e215] [cursor=pointer]:
                - /url: /build/agents
                - generic [ref=e216]: "17"
                - generic [aria-hidden] [ref=e217]: ⟁
                - text: Agents
        - generic [ref=e218]:
          - generic [ref=e219]: PROJECTS
          - link "KNOUX ONE" [ref=e220] [cursor=pointer]:
            - /url: /build/apps?product=knoux-one
          - link "KNOuX Forge" [ref=e221] [cursor=pointer]:
            - /url: /build/apps?product=kforge
          - link "KNOuX Repair" [ref=e222] [cursor=pointer]:
            - /url: /build/apps?product=knoux-repair
          - link "KNOuX SmartOrganizer" [ref=e223] [cursor=pointer]:
            - /url: /build/apps?product=knoux-smartorganizer
        - generic [ref=e224]:
          - button "Open the Documents hub" [ref=e225] [cursor=pointer]: Documents ▤
          - button "Sigil — Sentinel guide" [ref=e226] [cursor=pointer]: Sigil ◈
      - main [ref=e227]:
        - generic [ref=e230]:
          - generic [ref=e231]:
            - generic [ref=e232]: WORKSPACE / SETTINGS
            - heading "Settings" [level=1] [ref=e233]
            - paragraph [ref=e234]: Non-secret display preferences in this browser, and authenticated bridge setup.
            - generic [ref=e235]: BROWSER-LOCAL PREFERENCES
          - generic [ref=e236]:
            - generic [ref=e237]:
              - region "Workspace preferences" [ref=e238]:
                - heading "Workspace preferences" [level=2] [ref=e239]:
                  - generic [aria-hidden] [ref=e240]: ✦
                  - text: Workspace preferences
                - generic [ref=e241]:
                  - generic [ref=e242] [cursor=pointer]:
                    - generic [ref=e243]:
                      - strong [ref=e244]: Compact lists & rail
                      - generic [ref=e245]: Reduce navigation and list spacing.
                    - checkbox "Compact lists & rail Reduce navigation and list spacing." [ref=e246]
                  - generic [ref=e247] [cursor=pointer]:
                    - generic [ref=e248]:
                      - strong [ref=e249]: Show evidence detail
                      - generic [ref=e250]: Show application provenance rows.
                    - checkbox "Show evidence detail Show application provenance rows." [checked] [ref=e251]
                  - generic [ref=e252] [cursor=pointer]:
                    - generic [ref=e253]:
                      - strong [ref=e254]: Motion level
                      - generic [ref=e255]: System reduced-motion is always respected.
                    - combobox "Motion level System reduced-motion is always respected." [ref=e256]:
                      - option "System preference" [selected]
                      - option "Stable composed mark"
                  - generic [ref=e257] [cursor=pointer]:
                    - generic [ref=e258]:
                      - strong [ref=e259]: Particle density
                      - generic [ref=e260]: Quality remains capped by device capability.
                    - combobox "Particle density Quality remains capped by device capability." [ref=e261]:
                      - option "Balanced" [selected]
                      - option "Low"
                  - generic [ref=e262] [cursor=pointer]:
                    - generic [ref=e263]:
                      - strong [ref=e264]: Default viewport
                      - generic [ref=e265]: Used when the next workspace session opens.
                    - combobox "Default viewport Used when the next workspace session opens." [ref=e266]:
                      - option "Laptop · 1440" [selected]
                      - option "Tablet · 768"
                      - option "Mobile · 390"
                  - generic [ref=e267] [cursor=pointer]:
                    - generic [ref=e268]:
                      - strong [ref=e269]: Wrap document text
                      - generic [ref=e270]: Read long source and documentation lines without scrolling.
                    - checkbox "Wrap document text Read long source and documentation lines without scrolling." [checked] [ref=e271]
                  - generic [ref=e272] [cursor=pointer]:
                    - generic [ref=e273]:
                      - strong [ref=e274]: Allow evidence exports
                      - generic [ref=e275]: Enable explicit Preview metadata downloads.
                    - checkbox "Allow evidence exports Enable explicit Preview metadata downloads." [checked] [ref=e276]
                - paragraph [ref=e277]: Only these display preferences are persisted. Credentials and project contents are never stored here.
              - region "Trusted local bridge" [ref=e278]:
                - heading "Trusted local bridge" [level=2] [ref=e279]:
                  - generic [aria-hidden] [ref=e280]: ✦
                  - text: Trusted local bridge
                - generic [ref=e281]:
                  - status [ref=e282]:
                    - generic [ref=e285]:
                      - strong [ref=e286]: Bridge connectivity
                      - paragraph [ref=e287]:
                        - text: هذه المساحة تتطلب حسابًا معرّفًا.
                        - link "تسجيل الدخول إلى KNOuX ↗" [ref=e288] [cursor=pointer]:
                          - /url: /login?next=%2Fbuild%2Fsettings
                    - button "CHECK BRIDGE CONNECTION" [active] [ref=e289] [cursor=pointer]
                  - paragraph [ref=e290]: Pair a running bridge using its one-time code. The server needs KNOUX_BRIDGE_SIGNING_KEY and KNOUX_BRIDGE_URL; pairing records use the existing owner-scoped Supabase store.
                  - generic [ref=e291]:
                    - generic [ref=e292]: Configured bridge URL
                    - textbox "Configured bridge URL" [ref=e296]:
                      - /placeholder: http://127.0.0.1:7331
                  - generic [ref=e297]:
                    - generic [ref=e298]: One-time pairing code
                    - textbox "One-time pairing code" [ref=e302]
                  - button "PAIR TRUSTED BRIDGE" [disabled] [ref=e303] [cursor=pointer]
                  - paragraph [ref=e306]: Sign in and configure the server bridge before pairing. Hosted Vercel cannot reach your machine through its own localhost. The existing pairing schema accepts loopback origins only. A hosted tunnel/gateway adapter and reviewed schema are still required. Compare the returned bridge fingerprint on the trusted machine.
            - region "Current project" [ref=e307]:
              - heading "Current project" [level=2] [ref=e308]:
                - generic [aria-hidden] [ref=e309]: ✦
                - text: Current project
              - generic [ref=e310]:
                - term [ref=e311]: Adapter
                - definition [ref=e312]: Detecting environment
                - term [ref=e313]: Project
                - definition [ref=e314]: UNKNOWN / WITHHELD
                - term [ref=e315]: Root
                - definition [ref=e316]: UNKNOWN / WITHHELD
                - term [ref=e317]: Framework
                - definition [ref=e318]: UNDETECTED
                - term [ref=e319]: Branch / HEAD
                - definition [ref=e320]: UNKNOWN / UNKNOWN
                - term [ref=e321]: Dirty state
                - definition [ref=e322]: UNKNOWN
    - contentinfo "Workspace status" [ref=e323]:
      - generic [ref=e324]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e326]: "UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
      - generic [ref=e327]:
        - button "Build sound" [ref=e328] [cursor=pointer]: Sound
        - button "Activity · 0" [ref=e329] [cursor=pointer]
        - button "Commands" [ref=e330] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e331] [cursor=pointer]: Arrival ↺
  - alert [ref=e332]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import AxeBuilder from '@axe-core/playwright';
  3   | 
  4   | /**
  5   |  * Bridge availability and authentication UX in a real browser.
  6   |  *
  7   |  * The fixture runs with `VERCEL_ENV=production` and no session, which is what a
  8   |  * public visitor actually gets: the status route answers 401 from the workspace
  9   |  * guard. Every assertion here is about a claim that can be true or false —
  10  |  *
  11  |  *   - an unidentified visitor is told to sign in, not offered pairing
  12  |  *   - the bridge is never shown as connected when it answered nothing
  13  |  *   - no ticket or credential value appears anywhere in the rendered page
  14  |  *
  15  |  * Nothing here starts a shell. Proving the happy path would mean executing a
  16  |  * real command on the host, and a UI claim does not need that to be verified.
  17  |  */
  18  | 
  19  | const DEV_ROUTES = [
  20  |   { path: '/build/terminal', id: 'terminal' },
  21  |   { path: '/build/powershell', id: 'powershell' },
  22  | ];
  23  | 
  24  | for (const route of DEV_ROUTES) {
  25  |   test(`${route.id} asks an unidentified visitor to sign in, not to pair`, async ({ page }) => {
  26  |     const errors: string[] = [];
  27  |     page.on('pageerror', (error) => errors.push(error.message));
  28  | 
  29  |     const response = await page.goto(route.path, { waitUntil: 'load' });
  30  |     expect(response?.status()).toBe(200);
  31  | 
  32  |     // The refusal is stated in terms of the remedy, and pairing is not offered.
  33  |     const signIn = page.getByRole('link', { name: /SIGN IN TO CONNECT/i });
  34  |     await expect(signIn).toBeVisible();
  35  |     await expect(signIn).toHaveAttribute('href', `/login?next=%2Fbuild%2F${route.id}`);
  36  | 
  37  |     // A privileged action must not be reachable from this state.
  38  |     await expect(page.getByRole('link', { name: /PAIR TRUSTED BRIDGE/i })).toHaveCount(0);
  39  |     await expect(page.getByRole('button', { name: /PAIR TRUSTED BRIDGE/i })).toHaveCount(0);
  40  | 
  41  |     // And no session-shaped control is offered.
  42  |     await expect(page.getByRole('button', { name: /OPEN SESSION|START SESSION/i })).toHaveCount(0);
  43  |     expect(errors).toEqual([]);
  44  |   });
  45  | 
  46  |   test(`${route.id} never reports a live session without a bridge`, async ({ page }) => {
  47  |     await page.goto(route.path, { waitUntil: 'load' });
  48  | 
  49  |     // `LIVE`, a pid, or a live stage would each be a false connected state.
  50  |     const body = (await page.locator('body').innerText()).toUpperCase();
  51  |     expect(body).not.toContain('BRIDGE CONNECTED');
  52  |     expect(body).not.toContain('SIGNAL LIVE');
  53  |     await expect(page.locator('.dev-console__bar')).not.toContainText(/PID \d+/);
  54  |   });
  55  | 
  56  |   test(`${route.id} exposes no ticket or key material to the page`, async ({ page }) => {
  57  |     await page.goto(route.path, { waitUntil: 'load' });
  58  | 
  59  |     const html = await page.content();
  60  |     // A signed ticket is a JWT: three base64url segments beginning `eyJ`.
  61  |     expect(html).not.toMatch(/eyJ[A-Za-z0-9_-]{20,}/);
  62  |     expect(html).not.toContain('PRIVATE KEY');
  63  |     expect(html).not.toContain('KNOUX_BRIDGE_SIGNING_KEY');
  64  | 
  65  |     // No network response handed the page a bearer token either.
  66  |     const bodies: string[] = [];
  67  |     page.on('response', async (response) => {
  68  |       if (!response.url().includes('/api/build/bridge')) return;
  69  |       try {
  70  |         bodies.push(await response.text());
  71  |       } catch {
  72  |         /* a body that cannot be read cannot have leaked */
  73  |       }
  74  |     });
  75  |     await page.reload({ waitUntil: 'load' });
  76  |     await page.waitForTimeout(500);
  77  |     for (const body of bodies) {
  78  |       expect(body).not.toMatch(/"ticket"\s*:\s*"[^"]+"/);
  79  |       expect(body).not.toContain('BEGIN PRIVATE KEY');
  80  |     }
  81  |   });
  82  | }
  83  | 
  84  | test('the settings bridge check starts unverified and reports what it measured', async ({ page }) => {
  85  |   await page.goto('/build/settings', { waitUntil: 'load' });
  86  | 
  87  |   const status = page.getByRole('status').filter({ hasText: /Bridge connectivity/i });
  88  |   await expect(status).toBeVisible();
  89  |   await expect(status).toContainText(/Not checked yet/i);
  90  | 
  91  |   // The outcome is announced, not merely painted.
  92  |   await expect(status).toHaveAttribute('aria-live', 'polite');
  93  | 
  94  |   // The answer is observed, not inferred: the status route must actually have
  95  |   // been called, because a check that rendered a conclusion without asking
  96  |   // would be exactly the optimistic state this is meant to prevent.
> 97  |   const answered = page.waitForResponse((response) => response.url().includes('/api/build/bridge/status'));
      |                         ^ Error: page.waitForResponse: Test timeout of 60000ms exceeded.
  98  |   await status.getByRole('button', { name: /CHECK BRIDGE CONNECTION/i }).click();
  99  |   const response = await answered;
  100 | 
  101 |   await expect(status).not.toContainText(/Not checked yet/i);
  102 |   const text = await status.innerText();
  103 | 
  104 |   if (response.status() === 401) {
  105 |     // The refusal names the remedy, and the remedy is a session — never pairing.
  106 |     expect(text).toMatch(/identified account/i);
  107 |     await expect(status.getByRole('link', { name: /Sign in to KNOuX/i })).toHaveAttribute(
  108 |       'href',
  109 |       '/login?next=%2Fbuild%2Fsettings',
  110 |     );
  111 |   } else {
  112 |     expect(text).toMatch(/answered|no bridge|could not be read|shell profile/i);
  113 |   }
  114 | 
  115 |   // Whatever the answer, no live session is implied.
  116 |   expect(text).not.toMatch(/\bLIVE\b/);
  117 | });
  118 | 
  119 | test('a sign-in return path survives the round trip to an off-origin target', async ({ page, baseURL }) => {
  120 |   // The hostile shapes a resolver must refuse. Landing must stay on-origin.
  121 |   const trusted = new URL(baseURL ?? 'http://127.0.0.1:3311').origin;
  122 | 
  123 |   for (const hostile of ['https://evil.example/steal', '//evil.example/steal', '/\\evil.example']) {
  124 |     await page.goto(`/login?next=${encodeURIComponent(hostile)}`, { waitUntil: 'load' });
  125 |     expect(new URL(page.url()).origin, `landing origin for ${hostile}`).toBe(trusted);
  126 | 
  127 |     // The submitted value is already-resolved, never the hostile original.
  128 |     // Two forms carry it: the credentials form and the OAuth provider form,
  129 |     // each inside its own <form>, so both are read and both must be safe.
  130 |     const values = await page
  131 |       .locator('input[name="next"]')
  132 |       .evaluateAll((nodes) => nodes.map((node) => (node as HTMLInputElement).value));
  133 |     for (const value of values) {
  134 |       expect(value).toBe('/account');
  135 |       expect(value).not.toContain('evil.example');
  136 |     }
  137 |   }
  138 | });
  139 | 
  140 | test('a safe return path is carried into the sign-in form', async ({ page }) => {
  141 |   await page.goto('/login?next=%2Fbuild%2Fterminal', { waitUntil: 'load' });
  142 |   // The credentials form carries the target, and the OAuth form carries the
  143 |   // same target so a provider sign-in returns to it as well.
  144 |   const credentials = page.locator('form.auth-credentials input[name="next"]');
  145 |   await expect(credentials).toHaveCount(1);
  146 |   await expect(credentials).toHaveValue('/build/terminal');
  147 |   const provider = page.locator('form.auth-providers__row input[name="next"]');
  148 |   await expect(provider).toHaveCount(1);
  149 |   await expect(provider).toHaveValue('/build/terminal');
  150 | });
  151 | 
  152 | test('DEV bridge routes have no machine-detectable accessibility violations', async ({ page }) => {
  153 |   for (const route of ['/build/terminal', '/build/powershell', '/build/settings']) {
  154 |     await page.goto(route, { waitUntil: 'load' });
  155 |     const results = await new AxeBuilder({ page }).analyze();
  156 |     expect(
  157 |       results.violations.filter((violation) => violation.impact !== 'minor'),
  158 |       `${route} accessibility violations`,
  159 |     ).toEqual([]);
  160 |   }
  161 | });
  162 | 
  163 | test('no horizontal overflow at mobile width on the bridge routes', async ({ page }) => {
  164 |   await page.setViewportSize({ width: 320, height: 720 });
  165 |   for (const route of ['/build/terminal', '/build/powershell', '/build/settings']) {
  166 |     await page.goto(route, { waitUntil: 'load' });
  167 |     expect(
  168 |       await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  169 |       `${route} overflows the viewport at 320px`,
  170 |     ).toBeLessThanOrEqual(1);
  171 |   }
  172 | });
  173 | 
```