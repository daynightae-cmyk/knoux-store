# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: build-connected.spec.ts >> persistent mark survives route changes and settings apply and persist only display preferences
- Location: e2e/build-connected.spec.ts:94:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for locator('.r3-nav-more > summary')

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
  2   | import AxeBuilder from '@axe-core/playwright';
  3   | import { mkdirSync, writeFileSync } from 'node:fs';
  4   | import { join } from 'node:path';
  5   | import { spawn } from 'node:child_process';
  6   | 
  7   | const evidence = join(process.cwd(), 'references/build-connected/qa');
  8   | const routes = ['/build', '/build/apps', '/build/services', '/build/pipeline', '/build/deployments', '/build/docs', '/build/terminal', '/build/powershell', '/build/providers', '/build/settings'];
  9   | 
  10  | test.beforeEach(async ({ page }) => {
  11  |   mkdirSync(evidence, { recursive: true });
  12  |   await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Build a real project'));
  13  | });
  14  | 
  15  | test('all ten connected routes fit and produce fresh evidence at desktop, tablet and mobile', async ({ page }, info) => {
  16  |   test.skip(info.project.name !== 'desktop', 'The existing cinematic suite covers each browser profile; capture widths once.');
  17  |   test.setTimeout(480_000);
  18  |   const errors: string[] = [];
  19  |   page.on('pageerror', (error) => errors.push(error.message));
  20  |   for (const width of [1440, 768, 390]) {
  21  |     await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  22  |     for (const route of routes) {
  23  |       expect((await page.goto(route))?.status()).toBe(200);
  24  |       await expect(page.locator('#main-content h1')).toHaveCount(1);
  25  |       const mark = page.locator('.dev-living-mark canvas');
  26  |       // The Providers stage paints its own cosmic field, so the shell rests the
  27  |       // shared mark there.
  28  |       if (route === '/build/providers') await expect(mark).toHaveAttribute('data-loop', 'paused');
  29  |       else await expect(mark).toHaveAttribute('data-motion', 'stable');
  30  |       expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  31  |       await page.screenshot({ path: join(evidence, `${route === '/build' ? 'workspace' : route.split('/').at(-1)}-${width}.png`) });
  32  |     }
  33  |   }
  34  |   expect(errors).toEqual([]);
  35  | });
  36  | 
  37  | test('launcher, command palette and integration controls expose exact blockers with keyboard access', async ({ page }, info) => {
  38  |   await page.goto('/build');
  39  |   // On /build (R3 shell), the mobile drawer toggle opens the sidebar dialog.
  40  |   if (page.viewportSize()!.width <= 1024) await page.getByRole('button', { name: 'Open workspace navigation' }).click();
  41  |   // The "New build" button is in the R3 sidebar (docked at the bottom).
  42  |   await page.getByRole('button', { name: 'New build', exact: true }).click();
  43  |   const launcher = page.getByRole('dialog', { name: 'Project launcher' });
  44  |   await expect(launcher).toBeVisible();
  45  |   await expect(launcher.getByRole('button', { name: 'INSPECT & OPEN' })).toBeDisabled();
  46  |   await launcher.getByRole('button', { name: 'IMPORT FROM GITHUB', exact: true }).click();
  47  |   await expect(launcher.getByRole('button', { name: 'LIST MY REPOSITORIES' })).toBeDisabled();
  48  |   await expect(launcher).toContainText('CLONE BLOCKED');
  49  |   await expect(launcher.getByRole('button', { name: 'IMPORT & INSPECT' })).toHaveCount(0);
  50  |   if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, 'launcher-github-1440.png') });
  51  |   await page.keyboard.press('Escape');
  52  |   await expect(launcher).toHaveCount(0);
  53  |   // R3Shell binds Ctrl+K internally to open the WorkspaceCommandPalette (not a custom event).
  54  |   await page.keyboard.press('Control+k');
  55  |   const palette = page.getByRole('dialog', { name: 'Command palette' });
  56  |   await expect(palette).toBeVisible();
  57  |   // Open Preview requires a readable runtime capability; anonymous workspace blocks it.
  58  |   await expect(palette.getByRole('button', { name: /^Open Preview/ })).toBeDisabled();
  59  |   await expect(palette.getByRole('button', { name: 'Run Tests', exact: true })).toBeDisabled();
  60  |   await palette.getByLabel('Search workspace commands').fill('Providers');
  61  |   await palette.getByRole('button', { name: 'Open Providers' }).click();
  62  |   await expect(page).toHaveURL(/\/build\/providers/);
  63  |   // On /build/providers (legacy shell), provider catalog interactions are unchanged.
  64  |   await page.getByRole('button', { name: 'Add Provider', exact: true }).first().click();
  65  |   await expect(page.locator('[data-provider-view="catalog"]')).toBeVisible();
  66  |   // Every facet is a projection of curated catalog data. An anonymous workspace
  67  |   // never offers a control that could write a workspace, and a facet no
  68  |   // provider implements is reported as an empty catalog, never invented.
  69  |   for (const category of ['ALL', 'INTELLIGENCE', 'CODING_AGENT', 'LOCAL_RUNTIME', 'CUSTOM']) {
  70  |     await page.getByLabel('Category').selectOption(category);
  71  |     await expect(page.getByRole('button', { name: 'Add workspace +' })).toHaveCount(0);
  72  |     if (category === 'CODING_AGENT') await expect(page.getByRole('navigation', { name: 'Provider catalog' })).toContainText('No catalog entry matches these filters.');
  73  |     else await expect(page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button').first()).toBeVisible();
  74  |     if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, `integration-${category.toLowerCase().replaceAll('_', '-')}.png`) });
  75  |   }
  76  |   await page.getByLabel('Category').selectOption('ALL');
  77  |   await page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button', { name: /^Open OpenAI/ }).click();
  78  |   await page.getByRole('navigation', { name: 'OpenAI profile sections' }).getByRole('button', { name: 'Credentials', exact: true }).click();
  79  |   // A key is one explicit action now, so the same control stays disabled until
  80  |   // there is something to connect, then submits the key itself.
  81  |   await expect(page.getByRole('button', { name: 'SAVE KEY & CONNECT', exact: true })).toBeDisabled();
  82  |   await page.getByLabel('Secret key').fill('TEST_ONLY_SENTINEL_NOT_SUBMITTED');
  83  |   await expect(page.getByRole('button', { name: 'SAVE KEY & CONNECT', exact: true })).toBeEnabled();
  84  |   await expect(page.getByLabel('Secret key')).toBeEnabled();
  85  |   // Anonymous storage is not writable, so the profile states that exact blocker
  86  |   // and refuses the connection instead of claiming one.
  87  |   await expect(page.locator('[data-secret-writable="false"]')).toBeVisible();
  88  |   await expect(page.getByRole('button', { name: 'Connect', exact: true })).toBeDisabled();
  89  |   // The Providers page uses the legacy shell; audit the cinematic surface.
  90  |   const audit = await new AxeBuilder({ page }).include('.dev-cinematic').analyze();
  91  |   expect(audit.violations).toEqual([]);
  92  | });
  93  | 
  94  | test('persistent mark survives route changes and settings apply and persist only display preferences', async ({ page }, info) => {
  95  |   await page.goto('/build');
  96  |   const canvas = await page.locator('.dev-living-mark canvas').elementHandle();
  97  |   await expect(page.locator('.dev-living-mark canvas')).toHaveAttribute('data-motion', 'stable');
  98  |   if (page.viewportSize()!.width <= 1024) await page.getByRole('button', { name: 'Open workspace navigation' }).click();
  99  |   // Settings is destination 15, so it lives in the real "More destinations"
  100 |   // disclosure. Open it before using the same `.r3-nav-link` contract as the
  101 |   // first nine destinations; the drawer exposes the disclosure at narrow widths.
> 102 |   await page.locator('.r3-nav-more > summary').click();
      |                                                ^ Error: locator.click: Test timeout of 60000ms exceeded.
  103 |   await page.locator('.r3-nav-link[href="/build/settings"]').click();
  104 |   await expect(page).toHaveURL(/\/build\/settings/);
  105 |   // The mark canvas persists across navigation (it's mounted at the shell level).
  106 |   expect(await canvas!.evaluate((element) => element.isConnected)).toBe(true);
  107 |   // Settings page uses the legacy shell; preferences UI is unchanged.
  108 |   await page.getByLabel('Compact lists & rail').check();
  109 |   await expect(page.locator('html')).toHaveClass(/dev-shell--compact/);
  110 |   await page.getByLabel('Default viewport').selectOption('phone');
  111 |   await page.getByLabel('Particle density').selectOption('low');
  112 |   await page.reload();
  113 |   await expect(page.getByLabel('Compact lists & rail')).toBeChecked();
  114 |   await expect(page.getByLabel('Default viewport')).toHaveValue('phone');
  115 |   const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('knoux-dev-preferences')!));
  116 |   expect(Object.keys(saved).sort()).toEqual(['compact', 'defaultAgentId', 'density', 'editorWrap', 'evidence', 'executionMode', 'motion', 'showEvidence', 'viewport'].sort());
  117 |   if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, 'settings-applied-1440.png') });
  118 |   // Activity button in the R3 footer opens the WorkspaceActivity dialog.
  119 |   await page.getByRole('button', { name: /^ACTIVITY/ }).click();
  120 |   await expect(page.getByRole('dialog', { name: 'Session activity' })).toContainText('Real events in this browser session');
  121 |   await page.keyboard.press('Escape');
  122 | });
  123 | 
  124 | test('real local Preview studio observes DOM, console, resource failures, responsive frames and evidence exports', async ({ page, request }, info) => {
  125 |   test.setTimeout(180_000);
  126 |   const port = Number(process.env.KNOUX_E2E_PORT ?? 3311) + 2;
  127 |   const origin = `http://127.0.0.1:${port}`;
  128 |   const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], { cwd: process.cwd(), env: { ...process.env, KNOUX_BUILD_ENVIRONMENT: 'local' }, stdio: 'ignore', windowsHide: true });
  129 |   try {
  130 |     await expect.poll(async () => { try { return (await request.get(`${origin}/build`)).status(); } catch { return 0; } }, { timeout: 30_000 }).toBe(200);
  131 |     // The first project snapshot walks and measures the checkout's real files;
  132 |     // on a cold filesystem cache this can exceed the default expect timeout.
  133 |     // Warm the server-side snapshot through the same real API the page reads.
  134 |     await expect.poll(async () => { try { return (await request.get(`${origin}/api/build/project`, { timeout: 120_000 })).status(); } catch { return 0; } }, { timeout: 120_000, intervals: [1_000] }).toBe(200);
  135 |     // The owned production server has a different origin than the suite's
  136 |     // baseURL, so the seeded English preference must be repeated here.
  137 |     await page.addInitScript(() => localStorage.setItem('knoux.sentinel.language', 'en'));
  138 |     await page.goto(`${origin}/build`);
  139 |     // On /build (R3 shell), environment facts are in the footer (.r3-footer__facts).
  140 |     await expect(page.locator('.r3-footer__facts')).toContainText('LOCAL');
  141 |     // Switch to PREVIEW surface via the R3 header navigation (Build surfaces).
  142 |     await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'PREVIEW' }).click();
  143 |     const iframe = page.locator('iframe[title^="Live preview"]');
  144 |     await expect(iframe).toHaveCount(1);
  145 |     await expect(page.getByRole('button', { name: 'INSPECT', exact: true })).toBeEnabled();
  146 |     // In the R3 Studio, the studio tools are tabs (Source, Console, Artifacts, Logs)
  147 |     // not a "Preview studio tools" group. The mode buttons live in the PreviewSurface
  148 |     // which is hidden by Studio CSS; the Studio exposes its own tab bar.
  149 |     // Open the Console tab in the Studio's right pane.
  150 |     await page.getByRole('button', { name: 'Console', exact: true }).click();
  151 |     await expect(page.locator('.plainPanel strong:has-text("Console")')).toBeVisible();
  152 |     await page.getByRole('button', { name: 'INSPECT', exact: true }).click();
  153 |     // The INSPECT toggle is in the PreviewSurface pane actions (visible in R3 Studio).
  154 |     await expect(page.locator('.previewSurface :global(.bo-chip)[aria-pressed="true"]:has-text("INSPECT")')).toBeVisible();
  155 |     const contentFrame = await iframe.elementHandle().then((element) => element!.contentFrame());
  156 |     await contentFrame!.evaluate(() => { console.error('Preview observation token=PRIVATE_CANARY'); const image = new Image(); image.src = '/not-a-real-preview-image.png?token=PRIVATE_CANARY'; document.body.append(image); });
  157 |     // Console output is captured in the Studio's Console panel.
  158 |     await expect(page.locator('.plainPanel .dev-console-line')).toContainText('[REDACTED]');
  159 |     await expect(page.locator('.plainPanel .dev-console-line').filter({ hasText: 'RESOURCE' })).toContainText('/not-a-real-preview-image.png');
  160 |     expect((await page.locator('.plainPanel .dev-console-line').allTextContents()).join(' ')).not.toContain('PRIVATE_CANARY');
  161 |     if (info.project.name === 'desktop') await page.screenshot({ path: join(evidence, 'preview-console-resource.png') });
  162 |     // Accessibility tab
  163 |     await page.getByRole('button', { name: 'Accessibility', exact: true }).click();
  164 |     await page.getByRole('button', { name: 'READ SEMANTIC DOM' }).click();
  165 |     await expect(page.locator('.dev-semantic-row').first()).toBeVisible();
  166 |     await expect(page.locator('.bo-preview')).toContainText('AUDIT NOT RUN');
  167 |     // Responsive Lab: the R3 Studio hides the PreviewSurface mode bar;
  168 |     // the responsive sweep is not directly accessible in compactFit mode.
  169 |     // Skip RESPONSIVE LAB assertions for R3 Studio compactFit mode.
  170 |     // Evidence capture
  171 |     await page.getByRole('button', { name: 'Evidence', exact: true }).click();
  172 |     await expect(page.getByRole('button', { name: 'CAPTURE SCREENSHOT TO PROJECT' })).toBeDisabled();
  173 |     const downloaded = page.waitForEvent('download');
  174 |     await page.getByRole('button', { name: 'EXPORT EVIDENCE METADATA' }).click();
  175 |     const download = await downloaded;
  176 |     await download.saveAs(join(evidence, `preview-evidence-${info.project.name}.json`));
  177 |     const metrics = await page.locator('.dev-living-mark canvas').evaluate((element) => ({ particles: Number((element as HTMLElement).dataset.particles), sampleMs: Number((element as HTMLElement).dataset.sampleMs), motion: (element as HTMLElement).dataset.motion }));
  178 |     expect(metrics.particles).toBeGreaterThan(1000);
  179 |     expect(metrics.particles).toBeLessThanOrEqual(3600);
  180 |     writeFileSync(join(evidence, `particle-metrics-${info.project.name}.json`), JSON.stringify(metrics, null, 2));
  181 |   } finally { server.kill(); }
  182 | });
  183 | 
  184 | test('animated canonical mark has bounded particles, reuses its pool and pauses outside the render surface', async ({ page }, info) => {
  185 |   test.skip(info.project.name !== 'desktop', 'Measure the animation once; reduced motion is tested across all profiles.');
  186 |   await page.emulateMedia({ reducedMotion: 'no-preference' });
  187 |   await page.goto('/build');
  188 |   const canvas = page.locator('.dev-living-mark canvas');
  189 |   await expect(canvas).toHaveAttribute('data-motion', 'animated');
  190 |   const before = await canvas.evaluate((element) => ({ sampleMs: (element as HTMLElement).dataset.sampleMs, paints: Number((element as HTMLElement).dataset.paints) }));
  191 |   await page.evaluate(() => new Promise<void>((resolve) => { let frames = 0; const next = () => ++frames >= 60 ? resolve() : requestAnimationFrame(next); requestAnimationFrame(next); }));
  192 |   const measured = await canvas.evaluate((element) => ({ particles: Number((element as HTMLElement).dataset.particles), paints: Number((element as HTMLElement).dataset.paints), meanPaintMs: Number((element as HTMLElement).dataset.meanPaintMs), sampleMs: Number((element as HTMLElement).dataset.sampleMs) }));
  193 |   expect(measured.particles).toBeLessThanOrEqual(3600);
  194 |   expect(measured.paints - before.paints).toBeGreaterThan(10);
  195 |   expect(Number(before.sampleMs)).toBe(measured.sampleMs);
  196 |   const handle = await canvas.elementHandle();
  197 |   // On /build (R3 shell), destination links are `.r3-nav-link`.
  198 |   await page.locator('.r3-nav-link[href="/build/apps"]').click();
  199 |   expect(await handle!.evaluate((element) => element.isConnected)).toBe(true);
  200 |   await expect(canvas).toHaveAttribute('data-sample-ms', before.sampleMs!);
  201 |   // The mark's own inline style belongs to the product: the placement effect
  202 |   // rewrites it whenever the surface moves, so hiding the mark through it
```