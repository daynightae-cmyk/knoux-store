# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: build-model-control.spec.ts >> navigator is reachable in AUTO and keyboard selection explicitly enters MANUAL
- Location: e2e/build-model-control.spec.ts:30:1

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
  2   | import AxeBuilder from '@axe-core/playwright';
  3   | import { intelligenceFixture, planFixture, generateContract } from './fixtures/build-generator';
  4   | 
  5   | test.beforeEach(async ({ page }) => { await intelligenceFixture(page); });
  6   | 
  7   | /**
  8   |  * R3 migration (CI run 50390278266): the canonical composer — model picker,
  9   |  * `Describe what you want to build` prompt and `Generate engineering plan` —
  10  |  * no longer renders inline on /build. BuildDashboard hardcodes
  11  |  * `compactAssistant = true` (BuildDashboard.tsx:138, "the Assistant is a
  12  |  * drawer; a launcher stays in the rail at every width"), so the composer
  13  |  * mounts inside the `KNOuX Assistant` drawer after its launcher is pressed.
  14  |  * Wide containers keep the launcher strip visible; containers at or below
  15  |  * 1200px move the three rail panels behind the real `Rail panels` tablist
  16  |  * (build-dashboard.module.css), so the Assistant tab is selected only when
  17  |  * the launcher itself is hidden. The drawer is a fixed full-screen overlay
  18  |  * (z-index 55): close it with its real `Close assistant` control before
  19  |  * reaching any control underneath.
  20  |  */
  21  | async function openAssistant(page: Page) {
  22  |   const launcher = page.getByRole('button', { name: /KNOuX Assistant/ });
  23  |   if (!(await launcher.isVisible())) {
> 24  |     await page.getByRole('tab', { name: 'Assistant', exact: true }).click();
      |                                                                     ^ Error: locator.click: Test timeout of 60000ms exceeded.
  25  |   }
  26  |   await launcher.click();
  27  |   await expect(page.getByRole('dialog', { name: 'KNOuX Assistant' })).toBeVisible();
  28  | }
  29  | 
  30  | test('navigator is reachable in AUTO and keyboard selection explicitly enters MANUAL', async ({ page }) => {
  31  |   await page.goto('/build');
  32  |   await openAssistant(page);
  33  |   const trigger = page.getByRole('button', { name: /^Choose model/ });
  34  |   await trigger.click();
  35  |   await expect(page.getByRole('list', { name: 'Provider runtime states' })).toContainText('CONFIG REQUIRED');
  36  |   await expect(page.getByRole('list', { name: 'Provider runtime states' })).toContainText('BLOCKED');
  37  |   // The legacy `.dev-cinematic` shell is no longer rendered on /build (the R3
  38  |   // shell owns the route); keeping the dead selector would make this axe check
  39  |   // vacuous. `.r3-shell` is the real R3 surface root (R3Shell.tsx).
  40  |   expect((await new AxeBuilder({ page }).include('.r3-shell').analyze()).violations).toEqual([]);
  41  |   const search = page.getByRole('combobox', { name: 'Search model or provider' });
  42  |   await search.fill('gemini thinking');
  43  |   await expect(page.getByRole('listbox', { name: 'Canonical models' }).getByRole('option')).toHaveCount(1);
  44  |   await search.press('ArrowDown'); await search.press('Enter');
  45  |   await expect(trigger).toHaveAccessibleName(/gemini \/ Thinking/);
  46  |   await expect(trigger).toBeFocused();
  47  |   // PRODUCT FINDING: the removed `MODEL MANAGED` badge has no R3 equivalent
  48  |   // (zero matches in src). The real manual-mode announcement is the composer's
  49  |   // routing note, which flips when keyboard selection enters MANUAL
  50  |   // (DevWorkspaceHome.tsx sendNote).
  51  |   await expect(page.getByText('MANUAL · exact model, no fallback', { exact: true })).toBeVisible();
  52  |   await trigger.click();
  53  |   await expect(page.getByRole('listbox', { name: 'Canonical models' }).getByRole('option', { selected: true })).toHaveCount(1);
  54  |   await search.fill('no-such-model');
  55  |   await expect(page.getByRole('listbox', { name: 'Canonical models' }).getByRole('option')).toHaveCount(0);
  56  |   await expect(page.getByText('No matching discovered model.', { exact: false })).toBeVisible();
  57  |   await search.press('Escape'); await expect(trigger).toBeFocused();
  58  |   await trigger.click();
  59  |   await page.getByLabel('Provider', { exact: true }).selectOption('deepseek');
  60  |   await search.fill('fixed'); await search.press('Enter');
  61  |   // PRODUCT FINDING: the `FIXED BY PROVIDER` badge exists only on
  62  |   // /build/ai/control (AiControlPage.tsx), never in the /build composer. The
  63  |   // real proof the provider-fixed model was selected is the trigger's own
  64  |   // accessible name (ComposerModelPicker selectionLabel).
  65  |   await expect(trigger).toHaveAccessibleName(/deepseek \/ Fixed/);
  66  | });
  67  | 
  68  | /**
  69  |  * R3 migration (run 50390278266) + lead restoration: the generation-profile
  70  |  * control is a real native `select[aria-label="PROFILE / EFFORT"]` inside the
  71  |  * compact KNOuX Assistant drawer on /build — portaled to `document.body` and
  72  |  * state-backed, so it is located page-scoped (a drawer-scoped locator would
  73  |  * miss the portal). The old `role="radio"` controls never existed in src; the
  74  |  * select replaces them one-for-one. This contract stays on /build (the R3
  75  |  * home) — it is NOT retargeted to /build/engineering or the legacy shell.
  76  |  *
  77  |  * R3 review contract: the finished-plan readouts that the unmounted
  78  |  * GenerationMonitor owned are proven on the live R3 surfaces instead. The
  79  |  * request-shape loop above is the exact bar for the profile control; after
  80  |  * MAX the drawer still reports MANUAL · exact model, no fallback with the
  81  |  * selected gemini/contract-thinking model, Studio model-runtime reports the
  82  |  * selected intelligence `gemini / contract-thinking`, and Studio → Artifacts
  83  |  * renders the fourteen parsed sections as a read-only proposal whose UNKNOWN
  84  |  * cost receipt is never converted into a fabricated currency amount.
  85  |  */
  86  | test('all profiles reach the canonical request with supported, capped controls', async ({ page }) => {
  87  |   await planFixture(page);
  88  |   const requests: Record<string, unknown>[] = [];
  89  |   page.on('request', (request) => { if (request.url().endsWith('/api/build/ai/stream')) requests.push(request.postDataJSON()); });
  90  |   await page.goto('/build');
  91  |   // Real R3 flow: Home Rail tab `Assistant` → `KNOuX Assistant` launcher →
  92  |   // drawer composer (model picker + prompt + plan button).
  93  |   await openAssistant(page);
  94  |   const trigger = page.getByRole('button', { name: /^Choose model/ });
  95  |   await trigger.click();
  96  |   const search = page.getByRole('combobox', { name: 'Search model or provider' });
  97  |   await search.fill('gemini'); await search.press('Enter');
  98  |   // AUTO → MANUAL is entered by explicit keyboard model selection; the real
  99  |   // announcements are the trigger's accessible name and the routing note.
  100 |   await expect(trigger).toHaveAccessibleName(/gemini \/ Thinking/);
  101 |   await expect(page.getByText('MANUAL · exact model, no fallback', { exact: true })).toBeVisible();
  102 |   const profileSelect = page.locator('select[aria-label="PROFILE / EFFORT"]');
  103 |   for (const [profile, budget, temperature] of [['FAST', 2048, .2], ['BALANCED', 4096, .4], ['DEEP', 8192, .3], ['MAX', 8192, .1]] as const) {
  104 |     const before = requests.length;
  105 |     await profileSelect.selectOption(profile);
  106 |     await generateContract(page);
  107 |     // Deterministic sync, two phases: (1) a NEW stream request has fired, so
  108 |     // the previous iteration's chain is history and `requests.at(-1)` can only
  109 |     // be this chain's; (2) the canonical chain reached PLANNED. (The dead
  110 |     // `Engineering plan` region is no longer used as the sync point — a stale
  111 |     // PLANNED frame could satisfy it before `begin` committed.)
  112 |     await expect.poll(() => requests.length).toBeGreaterThan(before);
  113 |     await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
  114 |     expect(requests.at(-1)?.generationProfile).toBe(profile);
  115 |     expect(requests.at(-1)?.controls).toEqual({ maxOutputTokens: budget, temperature });
  116 |     expect(JSON.stringify(requests.at(-1))).not.toContain('reasoningEffort');
  117 |   }
  118 |   // R3 finished-plan review: the composer keeps MANUAL · MAX with the chosen
  119 |   // gemini model, the canonical chain lands PLANNED, and Studio → Artifacts
  120 |   // exposes the selected intelligence and the read-only fourteen-section map.
  121 |   await expect(profileSelect).toHaveValue('MAX');
  122 |   await expect(trigger).toHaveAccessibleName(/gemini \/ Thinking/);
  123 |   await expect(page.getByText('MANUAL · exact model, no fallback', { exact: true })).toBeVisible();
  124 |   await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
```