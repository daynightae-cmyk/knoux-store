# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: build-connected.spec.ts >> all ten connected routes fit and produce fresh evidence at desktop, tablet and mobile
- Location: e2e/build-connected.spec.ts:15:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('.dev-living-mark canvas')
Expected: "paused"
Received: "running"
Timeout:  15000ms

Call log:
  - Expect "toHaveAttribute" locator('.dev-living-mark canvas') with timeout 15000ms
  - waiting for locator('.dev-living-mark canvas')
    4 × locator resolved to <canvas width="1440" height="900" data-paints="2" data-loop="stable" data-sample-ms="0.0" data-motion="stable" data-particles="1700" data-state="LISTENING" data-mean-paint-ms="1.45"></canvas>
      - unexpected value "stable"
    29 × locator resolved to <canvas width="1440" height="900" data-paints="3" data-loop="running" data-sample-ms="0.0" data-motion="stable" data-particles="1700" data-state="LISTENING" data-mean-paint-ms="1.13"></canvas>
       - unexpected value "running"

```

# Page snapshot

```yaml
- generic [active] [ref=f8e1]:
  - link "Skip to content" [ref=f8e2] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=f8e3]:
    - generic:
      - generic:
        - button "فاعل التميمة" [ref=f8e5] [cursor=pointer]:
          - img "KNOuX Sentinel" [ref=f8e6]:
            - generic [ref=f8e41]:
              - generic [ref=f8e42]: K
              - generic [ref=f8e43]: استجابة
        - button "التفاصيل" [ref=f8e73] [cursor=pointer]
    - status [ref=f8e74]
    - banner [ref=f8e75]:
      - generic [ref=f8e83]:
        - paragraph [ref=f8e84]: Providers
        - generic [ref=f8e85]: المزودون
      - generic [ref=f8e86]:
        - generic [ref=f8e87]:
          - generic [ref=f8e88]: Project
          - generic "UNREAD" [ref=f8e89]
        - generic [ref=f8e90]:
          - generic [ref=f8e91]: Environment
          - generic "PRODUCTION" [ref=f8e92]
        - generic [ref=f8e93]:
          - generic [ref=f8e94]: Branch
          - generic "UNREAD" [ref=f8e95]
      - generic [ref=f8e96]:
        - button "Search" [ref=f8e97] [cursor=pointer]:
          - generic [aria-hidden] [ref=f8e98]: ⌕
        - button "Notifications" [ref=f8e99] [cursor=pointer]:
          - generic [aria-hidden] [ref=f8e100]: ♢
        - generic "Account" [ref=f8e101]: K
        - 'status "KNOuX indicator: error" [ref=f8e102]'
        - group [ref=f8e103]:
          - generic "Details" [ref=f8e104] [cursor=pointer]
    - generic [ref=f8e105]:
      - complementary "Workspace navigation" [ref=f8e106]:
        - generic [ref=f8e107]:
          - img "KNOuX Sentinel" [ref=f8e109]:
            - generic [ref=f8e144]:
              - generic [ref=f8e145]: K
              - generic [ref=f8e146]: استجابة
          - strong [ref=f8e175]: KNOuX
          - generic [ref=f8e176]: BUILD
        - button "New build" [ref=f8e177] [cursor=pointer]:
          - text: New build
          - generic [aria-hidden] [ref=f8e178]: ↗
        - navigation "Destinations" [ref=f8e179]:
          - group [ref=f8e180]:
            - generic "Workspace 4 ▸" [ref=f8e181] [cursor=pointer]:
              - generic [aria-hidden] [ref=f8e182]: ▣
              - text: Workspace
              - generic [ref=f8e183]: "4"
              - text: ▸
            - generic [ref=f8e184]:
              - link "01 Getting Started" [ref=f8e185] [cursor=pointer]:
                - /url: /build
                - generic [ref=f8e186]: "01"
                - generic [aria-hidden] [ref=f8e187]: ▣
                - text: Getting Started
              - link "02 Engineering" [ref=f8e188] [cursor=pointer]:
                - /url: /build/engineering
                - generic [ref=f8e189]: "02"
                - generic [aria-hidden] [ref=f8e190]: ◈
                - text: Engineering
              - link "03 Pipeline" [ref=f8e191] [cursor=pointer]:
                - /url: /build/pipeline
                - generic [ref=f8e192]: "03"
                - generic [aria-hidden] [ref=f8e193]: ⌁
                - text: Pipeline
              - link "04 Apps" [ref=f8e194] [cursor=pointer]:
                - /url: /build/apps
                - generic [ref=f8e195]: "04"
                - generic [aria-hidden] [ref=f8e196]: ⬡
                - text: Apps
          - group [ref=f8e197]:
            - generic "Ship & Run 5 ▸" [ref=f8e198] [cursor=pointer]:
              - generic [aria-hidden] [ref=f8e199]: ⌘
              - text: Ship & Run
              - generic [ref=f8e200]: "5"
              - text: ▸
          - group [ref=f8e201]:
            - generic "AI Universe 5 ▸" [ref=f8e202] [cursor=pointer]:
              - generic [aria-hidden] [ref=f8e203]: ✣
              - text: AI Universe
              - generic [ref=f8e204]: "5"
              - text: ▸
            - generic [ref=f8e205]:
              - link "10 Providers" [ref=f8e206] [cursor=pointer]:
                - /url: /build/providers
                - generic [ref=f8e207]: "10"
                - generic [aria-hidden] [ref=f8e208]: ✣
                - text: Providers
              - link "11 Free AI Universe" [ref=f8e209] [cursor=pointer]:
                - /url: /build/free-ai-universe
                - generic [ref=f8e210]: "11"
                - generic [aria-hidden] [ref=f8e211]: ◉
                - text: Free AI Universe
              - link "12 Models" [ref=f8e212] [cursor=pointer]:
                - /url: /build/ai/models
                - generic [ref=f8e213]: "12"
                - generic [aria-hidden] [ref=f8e214]: ◈
                - text: Models
              - link "13 Model Routing" [ref=f8e215] [cursor=pointer]:
                - /url: /build/ai/router
                - generic [ref=f8e216]: "13"
                - generic [aria-hidden] [ref=f8e217]: ⧉
                - text: Model Routing
              - link "14 Proof Lab" [ref=f8e218] [cursor=pointer]:
                - /url: /build/proof-lab
                - generic [ref=f8e219]: "14"
                - generic [aria-hidden] [ref=f8e220]: ⚗
                - text: Proof Lab
          - group [ref=f8e221]:
            - generic "Platform 3 ▸" [ref=f8e222] [cursor=pointer]:
              - generic [aria-hidden] [ref=f8e223]: ⚙
              - text: Platform
              - generic [ref=f8e224]: "3"
              - text: ▸
        - generic [ref=f8e225]:
          - generic [ref=f8e226]: PROJECTS
          - link "KNOUX ONE" [ref=f8e227] [cursor=pointer]:
            - /url: /build/apps?product=knoux-one
          - link "KNOuX Forge" [ref=f8e228] [cursor=pointer]:
            - /url: /build/apps?product=kforge
          - link "KNOuX Repair" [ref=f8e229] [cursor=pointer]:
            - /url: /build/apps?product=knoux-repair
          - link "KNOuX SmartOrganizer" [ref=f8e230] [cursor=pointer]:
            - /url: /build/apps?product=knoux-smartorganizer
        - generic [ref=f8e231]:
          - button "Open the Documents hub" [ref=f8e232] [cursor=pointer]: Documents ▤
          - button "Sigil — Sentinel guide" [ref=f8e233] [cursor=pointer]: Sigil ◈
      - main [ref=f8e234]:
        - region "Provider Constellation" [ref=f8e237]:
          - generic [ref=f8e238]:
            - generic [ref=f8e239]:
              - paragraph [ref=f8e240]: KNOuX / BUILD / Providers
              - heading "KNOUX Providers" [level=1] [ref=f8e241]
              - paragraph [ref=f8e242]: Connect, manage, and route real AI providers in one unified stage.
              - status [ref=f8e243]:
                - text: إدارة الحساب والمفاتيح تتطلب تسجيل الدخول. سجّل الدخول لعرض المزوّدين المهيّئين وربط المفاتيح.
                - link "تسجيل الدخول" [ref=f8e244] [cursor=pointer]:
                  - /url: /login?next=%2Fbuild%2Fproviders
            - generic [ref=f8e245]:
              - button "Add Provider" [ref=f8e246] [cursor=pointer]:
                - generic [aria-hidden] [ref=f8e247]: ＋
                - text: Add Provider
              - list "Provider status summary" [ref=f8e248]:
                - listitem [ref=f8e249]:
                  - strong [ref=f8e250]: "10"
                  - generic [ref=f8e251]: Providers
                - listitem [ref=f8e252]:
                  - strong [ref=f8e253]: "0"
                  - generic [ref=f8e254]: Connected
                - listitem [ref=f8e255]:
                  - strong [ref=f8e256]: "10"
                  - generic [ref=f8e257]: Needs key
                - listitem [ref=f8e258]:
                  - strong [ref=f8e259]: "0"
                  - generic [ref=f8e260]: Verification
                - listitem [ref=f8e261]:
                  - strong [ref=f8e262]: "0"
                  - generic [ref=f8e263]: Unavailable
          - generic [ref=f8e264]:
            - button "Previous provider orbit" [ref=f8e265] [cursor=pointer]: ‹
            - generic "Featured providers, left column" [ref=f8e266]:
              - button "Select OpenAI Needs key" [pressed] [ref=f8e267] [cursor=pointer]:
                - generic [ref=f8e268]: Select
                - generic [ref=f8e270]:
                  - strong [ref=f8e271]: OpenAI
                  - generic [ref=f8e272]: Needs key
              - button "Select Anthropic Needs key" [ref=f8e273] [cursor=pointer]:
                - generic [ref=f8e274]: Select
                - generic [ref=f8e276]:
                  - strong [ref=f8e277]: Anthropic
                  - generic [ref=f8e278]: Needs key
              - button "Select Google Gemini Needs key" [ref=f8e279] [cursor=pointer]:
                - generic [ref=f8e280]: Select
                - generic [ref=f8e282]:
                  - strong [ref=f8e283]: Google Gemini
                  - generic [ref=f8e284]: Needs key
              - button "Select OpenRouter Needs key" [ref=f8e285] [cursor=pointer]:
                - generic [ref=f8e286]: Select
                - generic [ref=f8e288]:
                  - strong [ref=f8e289]: OpenRouter
                  - generic [ref=f8e290]: Needs key
              - button "Select NVIDIA NIM Needs key" [ref=f8e291] [cursor=pointer]:
                - generic [ref=f8e292]: Select
                - generic [ref=f8e294]: NN
                - generic [ref=f8e295]:
                  - strong [ref=f8e296]: NVIDIA NIM
                  - generic [ref=f8e297]: Needs key
            - article "KNOUX model router" [ref=f8e298]:
              - generic [ref=f8e306]:
                - heading "KNOUX MODEL ROUTER" [level=2] [ref=f8e307]
                - paragraph [ref=f8e308]: One Router · Multiple Providers · Real Models
              - navigation "OpenAI router sections" [ref=f8e309]:
                - button "Overview" [pressed] [ref=f8e310] [cursor=pointer]
                - button "Models" [ref=f8e311] [cursor=pointer]
                - button "Configuration" [ref=f8e312] [cursor=pointer]
                - button "Test" [ref=f8e313] [cursor=pointer]
                - button "Limits" [ref=f8e314] [cursor=pointer]
              - region "Overview" [ref=f8e315]:
                - generic [ref=f8e316]:
                  - generic [ref=f8e317]:
                    - generic [ref=f8e318]:
                      - generic [ref=f8e320]:
                        - heading "OpenAI" [level=3] [ref=f8e321]
                        - generic [ref=f8e322]: INTELLIGENCE · OpenAI
                      - generic [ref=f8e323]: Needs key
                    - generic [ref=f8e324]:
                      - generic [ref=f8e325]:
                        - term [ref=f8e326]: Provider endpoint
                        - definition [ref=f8e327]: https://api.openai.com/v1
                      - generic [ref=f8e328]:
                        - term [ref=f8e329]: API key
                        - definition [ref=f8e330]: Not configured
                      - generic [ref=f8e331]:
                        - term [ref=f8e332]: Status
                        - definition [ref=f8e333]: NOT_CONFIGURED
                      - generic [ref=f8e334]:
                        - term [ref=f8e335]: Profiles
                        - definition [ref=f8e336]: NONE
                      - generic [ref=f8e337]:
                        - term [ref=f8e338]: Last check
                        - definition [ref=f8e339]: NOT MEASURED
                    - paragraph [ref=f8e340]: Create a profile, bind its source and test the connection.
                  - generic [ref=f8e341]:
                    - generic [ref=f8e342]:
                      - heading "Models (OpenAI)" [level=3] [ref=f8e343]
                      - generic [ref=f8e344]: 0 discovered
                    - paragraph [ref=f8e345]: No model has been discovered for this provider. Connect a key and synchronize models to populate this list.
              - generic [ref=f8e346]:
                - button "Add Provider" [ref=f8e347] [cursor=pointer]
                - button "Test Connection" [disabled] [ref=f8e348]
                - button "Select Model" [disabled] [ref=f8e349]
                - button "Configure" [ref=f8e350] [cursor=pointer]
                - button "Back" [ref=f8e351] [cursor=pointer]
            - generic "Featured providers, right column" [ref=f8e352]:
              - button "Select DeepSeek Needs key" [ref=f8e353] [cursor=pointer]:
                - generic [ref=f8e354]: Select
                - generic [ref=f8e356]:
                  - strong [ref=f8e357]: DeepSeek
                  - generic [ref=f8e358]: Needs key
              - button "Select Groq Needs key" [ref=f8e359] [cursor=pointer]:
                - generic [ref=f8e360]: Select
                - generic [ref=f8e362]: GR
                - generic [ref=f8e363]:
                  - strong [ref=f8e364]: Groq
                  - generic [ref=f8e365]: Needs key
              - button "Select QwenCloud Needs key" [ref=f8e366] [cursor=pointer]:
                - generic [ref=f8e367]: Select
                - generic [ref=f8e369]:
                  - strong [ref=f8e370]: QwenCloud
                  - generic [ref=f8e371]: Needs key
              - button "Select Mistral Needs key" [ref=f8e372] [cursor=pointer]:
                - generic [ref=f8e373]: Select
                - generic [ref=f8e375]:
                  - strong [ref=f8e376]: Mistral
                  - generic [ref=f8e377]: Needs key
              - button "Select Grok Needs key" [ref=f8e378] [cursor=pointer]:
                - generic [ref=f8e379]: Select
                - generic [ref=f8e381]: GR
                - generic [ref=f8e382]:
                  - strong [ref=f8e383]: Grok
                  - generic [ref=f8e384]: Needs key
            - button "Next provider orbit" [ref=f8e385] [cursor=pointer]: ›
          - generic [ref=f8e386]:
            - generic [ref=f8e387]:
              - strong [ref=f8e388]: Provider Router Status
              - generic [ref=f8e389]: Real-time provider health and availability
            - list [ref=f8e390]:
              - listitem [ref=f8e391]: "Connected: 0"
              - listitem [ref=f8e392]: "Needs key: 10"
              - listitem [ref=f8e393]: "Verification: 0"
              - listitem [ref=f8e394]: "Unavailable: 0"
            - button "Refresh Status" [ref=f8e395] [cursor=pointer]
    - contentinfo "Workspace status" [ref=f8e396]:
      - generic [ref=f8e397]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=f8e399]: "UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
      - generic [ref=f8e400]:
        - button "Build sound" [ref=f8e401] [cursor=pointer]: Sound
        - button "Activity · 0" [ref=f8e402] [cursor=pointer]
        - button "Commands" [ref=f8e403] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=f8e404] [cursor=pointer]: Arrival ↺
  - alert [ref=f8e405]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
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
> 28  |       if (route === '/build/providers') await expect(mark).toHaveAttribute('data-loop', 'paused');
      |                                                            ^ Error: expect(locator).toHaveAttribute(expected) failed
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
  102 |   await page.locator('.r3-nav-more > summary').click();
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
```