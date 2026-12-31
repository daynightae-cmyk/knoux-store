# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: engineering-plan.spec.ts >> main Build prompt calls the canonical stream and renders a reviewable proposal
- Location: e2e/engineering-plan.spec.ts:39:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByRole('tab', { name: 'Assistant', exact: true })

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
        - paragraph [ref=e84]: Project Hub
        - generic [ref=e85]: Getting Started · KNOuX Build OS
      - navigation "Build surfaces" [ref=e87]:
        - button "BUILD" [pressed] [ref=e88] [cursor=pointer]
        - button "PREVIEW" [ref=e89] [cursor=pointer]
        - button "CODE" [ref=e90] [cursor=pointer]
        - button "REGISTRY" [ref=e91] [cursor=pointer]
      - generic [ref=e92]:
        - generic [ref=e93]:
          - generic [ref=e94]: Project
          - generic "UNREAD" [ref=e95]
        - generic [ref=e96]:
          - generic [ref=e97]: Environment
          - generic "PRODUCTION" [ref=e98]
        - generic [ref=e99]:
          - generic [ref=e100]: Branch
          - generic "UNREAD" [ref=e101]
      - generic [ref=e102]:
        - button "Search" [ref=e103] [cursor=pointer]:
          - generic [aria-hidden] [ref=e104]: ⌕
        - button "Notifications" [ref=e105] [cursor=pointer]:
          - generic [aria-hidden] [ref=e106]: ♢
        - generic "Account" [ref=e107]: K
        - 'status "KNOuX indicator: error" [ref=e108]'
        - group [ref=e109]:
          - generic "Details" [ref=e110] [cursor=pointer]
    - generic [ref=e111]:
      - complementary "Workspace navigation" [ref=e112]:
        - generic [ref=e113]:
          - img "KNOuX Sentinel" [ref=e115]:
            - generic [ref=e150]:
              - generic [ref=e151]: K
              - generic [ref=e152]: استجابة
          - strong [ref=e181]: KNOuX
          - generic [ref=e182]: BUILD
        - button "New build" [ref=e183] [cursor=pointer]:
          - text: New build
          - generic [aria-hidden] [ref=e184]: ↗
        - navigation "Destinations" [ref=e185]:
          - group [ref=e186]:
            - generic "Workspace 4 ▸" [ref=e187] [cursor=pointer]:
              - generic [aria-hidden] [ref=e188]: ▣
              - text: Workspace
              - generic [ref=e189]: "4"
              - text: ▸
            - generic [ref=e190]:
              - link "01 Getting Started" [ref=e191] [cursor=pointer]:
                - /url: /build
                - generic [ref=e192]: "01"
                - generic [aria-hidden] [ref=e193]: ▣
                - text: Getting Started
              - link "02 Engineering" [ref=e194] [cursor=pointer]:
                - /url: /build/engineering
                - generic [ref=e195]: "02"
                - generic [aria-hidden] [ref=e196]: ◈
                - text: Engineering
              - link "03 Pipeline" [ref=e197] [cursor=pointer]:
                - /url: /build/pipeline
                - generic [ref=e198]: "03"
                - generic [aria-hidden] [ref=e199]: ⌁
                - text: Pipeline
              - link "04 Apps" [ref=e200] [cursor=pointer]:
                - /url: /build/apps
                - generic [ref=e201]: "04"
                - generic [aria-hidden] [ref=e202]: ⬡
                - text: Apps
          - group [ref=e203]:
            - generic "Ship & Run 5 ▸" [ref=e204] [cursor=pointer]:
              - generic [aria-hidden] [ref=e205]: ⌘
              - text: Ship & Run
              - generic [ref=e206]: "5"
              - text: ▸
          - group [ref=e207]:
            - generic "AI Universe 5 ▸" [ref=e208] [cursor=pointer]:
              - generic [aria-hidden] [ref=e209]: ✣
              - text: AI Universe
              - generic [ref=e210]: "5"
              - text: ▸
          - group [ref=e211]:
            - generic "Platform 3 ▸" [ref=e212] [cursor=pointer]:
              - generic [aria-hidden] [ref=e213]: ⚙
              - text: Platform
              - generic [ref=e214]: "3"
              - text: ▸
        - generic [ref=e215]:
          - generic [ref=e216]: PROJECTS
          - link "KNOUX ONE" [ref=e217] [cursor=pointer]:
            - /url: /build/apps?product=knoux-one
          - link "KNOuX Forge" [ref=e218] [cursor=pointer]:
            - /url: /build/apps?product=kforge
          - link "KNOuX Repair" [ref=e219] [cursor=pointer]:
            - /url: /build/apps?product=knoux-repair
          - link "KNOuX SmartOrganizer" [ref=e220] [cursor=pointer]:
            - /url: /build/apps?product=knoux-smartorganizer
        - generic [ref=e221]:
          - button "Open the Documents hub" [ref=e222] [cursor=pointer]: Documents ▤
          - button "Sigil — Sentinel guide" [ref=e223] [cursor=pointer]: Sigil ◈
      - main [ref=e224]:
        - region "Build workspace" [ref=e226]:
          - generic [ref=e228]:
            - generic [ref=e229]:
              - region "Project Hub" [ref=e230]:
                - generic [ref=e238]:
                  - heading "Project Hub" [level=1] [ref=e239]
                  - paragraph [ref=e240]: Manage real projects, inspect their measured state and continue in Build Studio.
                - generic [ref=e241]: Build. Verify. Ship.
              - region "Workspace summary" [ref=e242]:
                - article [ref=e243]:
                  - generic [ref=e247]:
                    - generic [ref=e248]: Known Projects
                    - strong [ref=e249]: "0"
                    - generic [ref=e250]: 0 current · 0 session
                - article [ref=e251]:
                  - generic [ref=e255]:
                    - generic [ref=e256]: Current Project
                    - strong [ref=e257]: "0"
                    - generic "PROJECT WITHHELD" [ref=e258]
                - article [ref=e259]:
                  - generic [ref=e263]:
                    - generic [ref=e264]: Runtime
                    - strong [ref=e265]: NO RUNTIME REPORTED
                    - generic [ref=e266]: UNKNOWN
                - article [ref=e267]:
                  - generic [ref=e271]:
                    - generic [ref=e272]: Recent Activity
                    - strong [ref=e273]: NONE
                    - generic [ref=e274]: 0 recorded events
              - region "Quick Actions" [ref=e275]:
                - generic [ref=e276]:
                  - heading "Quick Actions" [level=2] [ref=e281]
                  - link "View all actions →" [ref=e282] [cursor=pointer]:
                    - /url: /build/apps
                - generic [ref=e283]:
                  - button "Create New Project Project launcher" [ref=e284] [cursor=pointer]:
                    - generic [ref=e288]:
                      - text: Create New Project
                      - generic [ref=e289]: Project launcher
                  - button "Import from GitHub Existing project flow" [ref=e290] [cursor=pointer]:
                    - generic [ref=e294]:
                      - text: Import from GitHub
                      - generic [ref=e295]: Existing project flow
                  - link "Browse Templates 4 first-party" [ref=e296] [cursor=pointer]:
                    - /url: /build/market/catalog
                    - generic [ref=e300]:
                      - text: Browse Templates
                      - generic [ref=e301]: 4 first-party
                  - link "Open Marketplace Registry and agents" [ref=e302] [cursor=pointer]:
                    - /url: /build/market
                    - generic [ref=e306]:
                      - text: Open Marketplace
                      - generic [ref=e307]: Registry and agents
              - region "My Projects" [ref=e308]:
                - generic [ref=e309]:
                  - heading "My Projects" [level=2] [ref=e314]
                  - generic [ref=e315]:
                    - generic [ref=e316]: Search known projects
                    - searchbox "Search known projects" [ref=e319]
                  - group "Project filters" [ref=e320]:
                    - button "All (0)" [pressed] [ref=e321] [cursor=pointer]
                    - button "Current (0)" [ref=e322] [cursor=pointer]
                    - button "Session (0)" [ref=e323] [cursor=pointer]
                - generic [ref=e325]:
                  - strong [ref=e331]: No readable projects yet
                  - paragraph [ref=e332]: Create or import a project. Reference projects are never inserted into this list.
                  - button "Create or import" [ref=e333] [cursor=pointer]
                - generic [ref=e334]:
                  - generic [ref=e335]: Showing 0 of 0 matching projects
                  - generic [ref=e336]: UNKNOWN
              - generic [ref=e339]:
                - region "Templates Library" [ref=e340]:
                  - generic [ref=e341]:
                    - heading "Templates Library" [level=2] [ref=e347]
                    - link "View all →" [ref=e348] [cursor=pointer]:
                      - /url: /build/market/catalog
                  - generic [ref=e349]:
                    - link [ref=e350] [cursor=pointer]:
                      - /url: /build/market/templates/3d-artist-portfolio
                      - strong [ref=e353]: KNOUX 3D Artist Portfolio
                    - link [ref=e354] [cursor=pointer]:
                      - /url: /build/market/templates/admin-console
                      - strong [ref=e357]: KNOUX Admin Console
                    - link [ref=e358] [cursor=pointer]:
                      - /url: /build/market/templates/agency-website
                      - strong [ref=e361]: KNOUX Agency Website
                    - link [ref=e362] [cursor=pointer]:
                      - /url: /build/market/templates/analytics-dashboard
                      - strong [ref=e365]: KNOUX Analytics Dashboard
                - region "Plugins & Integrations" [ref=e366]:
                  - generic [ref=e367]:
                    - heading "Plugins & Integrations" [level=2] [ref=e373]
                    - link "View all →" [ref=e374] [cursor=pointer]:
                      - /url: /build/settings
                  - paragraph [ref=e375]: No integration inventory is readable on this deployment.
                - region "Deployment Status" [ref=e376]:
                  - generic [ref=e377]:
                    - heading "Deployment Status" [level=2] [ref=e383]
                    - link "View all →" [ref=e384] [cursor=pointer]:
                      - /url: /build/deployments
                  - generic [ref=e389]:
                    - strong [ref=e390]: UNKNOWN
                    - generic [ref=e391]: Deployment adapter
                  - generic [ref=e392]:
                    - generic [ref=e393]:
                      - term [ref=e394]: Verification
                      - definition [ref=e395]: VERIFICATION NOT RUN
                    - generic [ref=e396]:
                      - term [ref=e397]: Head
                      - definition [ref=e398]: UNKNOWN
                  - generic [ref=e399]:
                    - generic "No packaging adapter" [ref=e400]:
                      - strong [ref=e401]: Windows
                      - generic [ref=e402]: UNAVAILABLE
                    - generic "No packaging adapter" [ref=e403]:
                      - strong [ref=e404]: Android
                      - generic [ref=e405]: UNAVAILABLE
                    - generic "no artifact claimed" [ref=e406]:
                      - strong [ref=e407]: Web
                      - generic [ref=e408]: FRAMEWORK TARGET
            - complementary [ref=e409]:
              - region "Project Overview" [ref=e410]:
                - generic [ref=e411]:
                  - heading "Project Overview" [level=2] [ref=e416]
                  - generic [ref=e417]: CURRENT READ
                - generic [ref=e418]:
                  - generic [ref=e420]:
                    - strong [ref=e421]: 0%
                    - generic [ref=e422]: FACTS READ
                  - generic [ref=e423]:
                    - generic [ref=e424]:
                      - term [ref=e425]: Project
                      - definition [ref=e426]: PROJECT WITHHELD
                    - generic [ref=e427]:
                      - term [ref=e428]: Runtime
                      - definition [ref=e429]: NO RUNTIME REPORTED
                    - generic [ref=e430]:
                      - term [ref=e431]: Verification
                      - definition [ref=e432]: VERIFICATION NOT RUN
                    - generic [ref=e433]:
                      - term [ref=e434]: Deployment
                      - definition [ref=e435]: UNKNOWN
                - paragraph [ref=e436]: 0 of 6 workspace facts are readable. This is not a project-health or success score.
                - list "Build journey" [ref=e437]:
                  - listitem [ref=e438]:
                    - generic [ref=e442]:
                      - strong [ref=e443]: Create Project
                      - generic [ref=e444]: NOT CONNECTED
                  - listitem [ref=e445]:
                    - generic [ref=e449]:
                      - strong [ref=e450]: Develop & Enhance
                      - generic [ref=e451]: NO PROPOSAL YET
                  - listitem [ref=e452]:
                    - generic [ref=e456]:
                      - strong [ref=e457]: Test & Verify
                      - generic [ref=e458]: NOT RUN
                  - listitem [ref=e459]:
                    - generic [ref=e463]:
                      - strong [ref=e464]: Build & Deploy
                      - generic [ref=e465]: UNKNOWN
              - region "Recent Activity" [ref=e466]:
                - generic [ref=e467]:
                  - heading "Recent Activity" [level=2] [ref=e468]
                  - generic [ref=e471]: 0 EVENTS
                - paragraph [ref=e472]: No activity has been recorded in this session. Events appear only after a real workspace read, route or request.
              - button "KNOuX Assistant Shared canonical planner · from idea to a build plan Open assistant" [ref=e474] [cursor=pointer]:
                - generic [ref=e478]:
                  - strong [ref=e479]: KNOuX Assistant
                  - generic [ref=e480]: Shared canonical planner · from idea to a build plan
                - generic [ref=e481]:
                  - generic [ref=e482]: Open assistant
                  - generic [aria-hidden] [ref=e483]: →
          - generic [ref=e484]:
            - generic [ref=e485]: Project, provider and environment details require an account.
            - link "SIGN IN TO INSPECT ↗" [ref=e486] [cursor=pointer]:
              - /url: /login?next=%2Fbuild
    - contentinfo "Workspace status" [ref=e487]:
      - generic [ref=e488]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e490]: "UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
      - generic [ref=e491]:
        - button "Build sound" [ref=e492] [cursor=pointer]: Sound
        - button "Activity · 0" [ref=e493] [cursor=pointer]
        - button "Commands" [ref=e494] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e495] [cursor=pointer]: Arrival ↺
  - alert [ref=e496]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test';
  2   | 
  3   | const sections = ['GOAL', 'PRODUCT TYPE', 'ARCHITECTURE', 'STACK', 'ROUTES', 'DATA MODEL', 'AUTH', 'INTEGRATIONS', 'UI SYSTEM', 'FILES / MODULES', 'TEST PLAN', 'DEPLOYMENT PLAN', 'RISKS', 'EXECUTION PLAN'];
  4   | 
  5   | test.beforeEach(async ({ page }) => {
  6   |   await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Build a portal'));
  7   | });
  8   | 
  9   | /**
  10  |  * R3 migration (CI run 50390278266): the canonical composer lives in the
  11  |  * KNOuX Assistant drawer on /build (BuildDashboard.tsx `compactAssistant =
  12  |  * true`); wide frames keep the launcher strip in the rail, frames at or below
  13  |  * the 1200px hub container move the rail panels behind the real tablist.
  14  |  */
  15  | async function openAssistant(page: Page) {
  16  |   const launcher = page.getByRole('button', { name: /KNOuX Assistant/ });
  17  |   if (!(await launcher.isVisible())) {
> 18  |     await page.getByRole('tab', { name: 'Assistant', exact: true }).click();
      |                                                                     ^ Error: locator.click: Test timeout of 60000ms exceeded.
  19  |   }
  20  |   await launcher.click();
  21  |   await expect(page.getByRole('dialog', { name: 'KNOuX Assistant' })).toBeVisible();
  22  | }
  23  | 
  24  | /**
  25  |  * R3 retarget (replaces the unmounted GenerationMonitor contract): the
  26  |  * finished-plan review surface on /build is the honest `plan-ready` banner
  27  |  * opening Studio → Artifacts, where PlanSystemMap renders the fourteen
  28  |  * parsed sections with verbatim provenance. GenerationMonitor's
  29  |  * `Engineering plan` region, `Review plan` and `Check execution availability`
  30  |  * controls are not mounted by any R3 route, so they are not asserted here.
  31  |  * The same product bar is proven on the live surface instead:
  32  |  * - fourteen section nodes, one keyboard stop, arrows/Enter/Escape;
  33  |  * - EXECUTION PLAN verbatim source opens in `Verbatim plan provenance`;
  34  |  * - the map declares itself a read-only proposal and the session stays
  35  |  *   PLANNED — never EXECUTING / VERIFYING / COMPLETE;
  36  |  * - a proposal without a bounded generatedProject renders no execution
  37  |  *   surface and claims no files were written.
  38  |  */
  39  | test('main Build prompt calls the canonical stream and renders a reviewable proposal', async ({ page }) => {
  40  |   // Explicit browser contract fixture, not evidence of live provider execution.
  41  |   await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { state: 'ROUTING', decision: { selected: { providerId: 'groq', modelId: 'contract-model' }, reasons: ['Isolated browser contract fixture'], fallbackChain: [] } } }));
  42  |   const requests: Record<string, unknown>[] = [];
  43  |   await page.route('**/api/build/ai/stream', async (route) => {
  44  |     requests.push(route.request().postDataJSON());
  45  |     const artifact = Object.fromEntries(sections.map((section) => [section, [`Proposed ${section.toLowerCase()} for a customer portal.`]]));
  46  |     await route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ delta: JSON.stringify(artifact), done: false })}\n\ndata: ${JSON.stringify({ delta: '', done: true, usage: { inputTokens: 12, outputTokens: 40 }, latencyMs: 10 })}\n\n` });
  47  |   });
  48  |   await page.goto('/build');
  49  |   await openAssistant(page);
  50  |   await page.getByLabel('Describe what you want to build').fill('Build a customer portal with React and TypeScript');
  51  |   await page.getByRole('button', { name: 'Generate engineering plan' }).click();
  52  | 
  53  |   // ---- Live R3 capability: the canonical chain reaches the planner. ----
  54  |   // The default buildMode is PRO (workspace-state.ts:235; no switcher UI
  55  |   // exists), so the fixture answers five measured role passes; the first
  56  |   // stream still carries the canonical Architect system contract.
  57  |   await expect(page.locator('.dev-living-mark canvas')).toHaveAttribute('data-state', 'PLANNED');
  58  |   expect(requests[0]?.providerId).toBe('groq');
  59  |   expect(requests[0]?.modelId).toBe('contract-model');
  60  |   expect(requests[0]?.system).toContain('Return ONLY one JSON object');
  61  | 
  62  |   // ---- Live R3 capability: the session-only plan survives navigation. ----
  63  |   await page.getByRole('button', { name: 'Close assistant' }).click();
  64  |   const engineering = page.locator('.r3-nav-link[href="/build/engineering"]');
  65  |   if (!(await engineering.isVisible())) {
  66  |     await page.getByRole('button', { name: 'Open workspace navigation' }).click();
  67  |   }
  68  |   await engineering.click();
  69  |   const menu = page.getByRole('button', { name: 'Open workspace navigation' });
  70  |   if (await menu.isVisible()) await menu.click();
  71  |   await page.locator('.dev-nav-link[href="/build"]').click();
  72  |   await expect(page.locator('[data-region="plan-ready"]')).toBeVisible();
  73  | 
  74  |   // ---- Live R3 finished-plan review: Studio → Artifacts → PlanSystemMap. ----
  75  |   await page.getByRole('button', { name: 'Open Studio', exact: true }).click();
  76  |   await page.getByRole('button', { name: 'Artifacts', exact: true }).click();
  77  |   const review = page.locator('[data-region="artifact-review"]');
  78  |   await expect(review).toBeVisible();
  79  |   await expect(review).toContainText('14 plan sections received from a real proposal.');
  80  |   const map = review.getByRole('region', { name: 'Plan system map', exact: true });
  81  |   await expect(map).toBeVisible();
  82  |   await expect(map).toHaveAttribute('data-map-state', 'proposal');
  83  |   await expect(map).toContainText('Read-only proposal.');
  84  |   const nodes = map.getByRole('list', { name: 'Plan section nodes' });
  85  |   await expect(nodes.getByRole('button')).toHaveCount(14);
  86  |   await expect(nodes.locator('button[tabindex="0"]')).toHaveCount(1);
  87  |   for (const [index, section] of sections.entries()) {
  88  |     await expect(nodes.getByRole('button').nth(index)).toHaveAccessibleName(new RegExp(`^${section.replace('/', '\\/')} · ${section.replace('/', '\\/')}, line 1$`));
  89  |   }
  90  |   const execution = nodes.getByRole('button').nth(sections.indexOf('EXECUTION PLAN'));
  91  |   await execution.focus();
  92  |   await execution.press('Enter');
  93  |   await expect(execution).toHaveAttribute('aria-expanded', 'true');
  94  |   await expect(map.getByLabel('Verbatim plan provenance')).toContainText('§EXECUTION PLAN · line 1');
  95  |   await expect(map.getByLabel('Verbatim plan provenance')).toContainText('Proposed execution plan for a customer portal.');
  96  |   await execution.press('Escape');
  97  |   await expect(map.getByLabel('Verbatim plan provenance')).toHaveCount(0);
  98  |   // A proposal without a bounded generatedProject renders no execution
  99  |   // surface and cannot claim that files were written or a stage advanced.
  100 |   await expect(map.getByRole('heading', { name: 'Reviewed static application' })).toHaveCount(0);
  101 |   await expect(review.getByText('No generated files have been written for this proposal.')).toHaveCount(0);
  102 |   await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
  103 |   await expect(page.locator('#build-workspace')).not.toHaveAttribute('data-stage', /EXECUTING|VERIFYING|COMPLETE/);
  104 | });
  105 | 
  106 | test('main Build refuses to manufacture a plan when no provider is eligible', async ({ page }) => {
  107 |   await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { state: 'CONFIG_REQUIRED', decision: { selected: null, blocker: 'No configured provider', fallbackChain: [] } } }));
  108 |   let streamCalled = false;
  109 |   await page.route('**/api/build/ai/stream', (route) => { streamCalled = true; return route.abort(); });
  110 |   await page.goto('/build');
  111 |   await openAssistant(page);
  112 |   await page.getByLabel('Describe what you want to build').fill('Build a portal');
  113 |   await page.getByRole('button', { name: 'Generate engineering plan' }).click();
  114 |   await expect(page.locator('.dev-plan-error[role="alert"]')).toContainText('No configured provider');
  115 |   // R3: the removed `Engineering plan` region never renders on /build, so
  116 |   // counting it at zero proved nothing; the real absence check is the
  117 |   // plan-ready banner (DevWorkspaceHome.tsx).
  118 |   await expect(page.locator('[data-region="plan-ready"]')).toHaveCount(0);
```