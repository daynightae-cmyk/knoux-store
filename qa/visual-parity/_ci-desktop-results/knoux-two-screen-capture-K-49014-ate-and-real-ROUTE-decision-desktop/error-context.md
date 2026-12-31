# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: knoux-two-screen-capture.spec.ts >> KNOUX two-screen visual evidence >> Router — provider orbital ring, measured state and real ROUTE decision
- Location: e2e/knoux-two-screen-capture.spec.ts:209:3

# Error details

```
Error: provider pills overlap at 1024x768

expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 11
```

# Page snapshot

```yaml
- generic [active] [ref=f5e1]:
  - link "Skip to content" [ref=f5e2] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=f5e3]:
    - generic:
      - generic:
        - button "فاعل التميمة" [ref=f5e5] [cursor=pointer]:
          - img "KNOuX Sentinel" [ref=f5e6]:
            - generic [ref=f5e41]:
              - generic [ref=f5e42]: K
              - generic [ref=f5e43]: استجابة
        - button "التفاصيل" [ref=f5e73] [cursor=pointer]
    - status [ref=f5e74]
    - banner [ref=f5e75]:
      - generic [ref=f5e83]:
        - paragraph [ref=f5e84]: Model Routing
        - generic [ref=f5e85]: توجيه النماذج
      - generic [ref=f5e86]:
        - button "Search" [ref=f5e87] [cursor=pointer]:
          - generic [aria-hidden] [ref=f5e88]: ⌕
        - button "Notifications" [ref=f5e89] [cursor=pointer]:
          - generic [aria-hidden] [ref=f5e90]: ♢
        - generic "Account" [ref=f5e91]: K
        - 'status "KNOuX indicator: error" [ref=f5e92]'
        - button "MENU — Open workspace navigation" [ref=f5e93] [cursor=pointer]: MENU
        - group [ref=f5e94]:
          - generic "Details" [ref=f5e95] [cursor=pointer]
    - generic [ref=f5e96]:
      - complementary "Workspace navigation" [ref=f5e97]:
        - navigation "Destinations" [ref=f5e98]:
          - group [ref=f5e99]:
            - generic "Workspace 4 ▸" [ref=f5e100] [cursor=pointer]:
              - text: Workspace
              - generic: "4"
              - text: ▸
            - generic [ref=f5e101]:
              - link "Getting Started" [ref=f5e102] [cursor=pointer]:
                - /url: /build
              - link "Engineering" [ref=f5e103] [cursor=pointer]:
                - /url: /build/engineering
              - link "Pipeline" [ref=f5e104] [cursor=pointer]:
                - /url: /build/pipeline
              - link "Apps" [ref=f5e105] [cursor=pointer]:
                - /url: /build/apps
          - group [ref=f5e106]:
            - generic "Ship & Run 5 ▸" [ref=f5e107] [cursor=pointer]:
              - text: Ship & Run
              - generic: "5"
              - text: ▸
          - group [ref=f5e108]:
            - generic "AI Universe 5 ▸" [ref=f5e109] [cursor=pointer]:
              - text: AI Universe
              - generic: "5"
              - text: ▸
            - generic [ref=f5e110]:
              - link "Providers" [ref=f5e111] [cursor=pointer]:
                - /url: /build/providers
              - link "Free AI Universe" [ref=f5e112] [cursor=pointer]:
                - /url: /build/free-ai-universe
              - link "Models" [ref=f5e113] [cursor=pointer]:
                - /url: /build/ai/models
              - link "Model Routing" [ref=f5e114] [cursor=pointer]:
                - /url: /build/ai/router
              - link "Proof Lab" [ref=f5e115] [cursor=pointer]:
                - /url: /build/proof-lab
          - group [ref=f5e116]:
            - generic "Platform 3 ▸" [ref=f5e117] [cursor=pointer]:
              - text: Platform
              - generic: "3"
              - text: ▸
      - main [ref=f5e118]:
        - generic [ref=f5e121]:
          - heading "AI Command Center" [level=1] [ref=f5e123]
          - tablist "AI Center sections" [ref=f5e124]:
            - tab "Providers" [ref=f5e125] [cursor=pointer]:
              - generic [aria-hidden] [ref=f5e126]: ✣
              - text: Providers
            - tab "Models" [ref=f5e127] [cursor=pointer]:
              - generic [aria-hidden] [ref=f5e128]: ◇
              - text: Models
            - tab "Control" [ref=f5e129] [cursor=pointer]:
              - generic [aria-hidden] [ref=f5e130]: ⚙
              - text: Control
            - tab "Router" [selected] [ref=f5e131] [cursor=pointer]:
              - generic [aria-hidden] [ref=f5e132]: ⇄
              - text: Router
            - tab "Senshial" [ref=f5e133] [cursor=pointer]:
              - generic [aria-hidden] [ref=f5e134]: ◈
              - text: Senshial
            - tab "Arena" [ref=f5e135] [cursor=pointer]:
              - generic [aria-hidden] [ref=f5e136]: ⊗
              - text: Arena
            - tab "Usage" [ref=f5e137] [cursor=pointer]:
              - generic [aria-hidden] [ref=f5e138]: ▣
              - text: Usage
          - generic [ref=f5e140]:
            - heading "Router v2" [level=2] [ref=f5e142]
            - status [ref=f5e143]:
              - generic [ref=f5e144]: SIGN-IN REQUIRED FOR HEALTH
          - generic [ref=f5e146]:
            - region "Provider orbital ring" [ref=f5e147]:
              - generic [ref=f5e149]:
                - generic [ref=f5e150]: PROVIDER ORBITAL RING
                - heading "0 / 15 configured" [level=3] [ref=f5e151]:
                  - generic [ref=f5e152]: 0 / 15
                  - text: configured
              - generic [ref=f5e153]:
                - generic [ref=f5e154]:
                  - strong [ref=f5e155]: AUTO
                  - generic [ref=f5e156]: 0/15 ready
                - group "Registered providers in orbital ring" [ref=f5e158]:
                  - button "OpenAI Unconfigured" [pressed] [ref=f5e159] [cursor=pointer]:
                    - generic [ref=f5e161]:
                      - generic [ref=f5e162]: OpenAI
                      - generic [ref=f5e163]: Unconfigured
                  - button "Anthropic Unconfigured" [ref=f5e165] [cursor=pointer]:
                    - generic [ref=f5e167]:
                      - generic [ref=f5e168]: Anthropic
                      - generic [ref=f5e169]: Unconfigured
                  - button "Google Gemini Unconfigured" [ref=f5e171] [cursor=pointer]:
                    - generic [ref=f5e173]:
                      - generic [ref=f5e174]: Google Gemini
                      - generic [ref=f5e175]: Unconfigured
                  - button "OpenRouter Unconfigured" [ref=f5e177] [cursor=pointer]:
                    - generic [ref=f5e179]:
                      - generic [ref=f5e180]: OpenRouter
                      - generic [ref=f5e181]: Unconfigured
                  - button "Groq Unconfigured" [ref=f5e183] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f5e184]: GRQ
                    - generic [ref=f5e185]:
                      - generic [ref=f5e186]: Groq
                      - generic [ref=f5e187]: Unconfigured
                  - button "Mistral Unconfigured" [ref=f5e189] [cursor=pointer]:
                    - generic [ref=f5e191]:
                      - generic [ref=f5e192]: Mistral
                      - generic [ref=f5e193]: Unconfigured
                  - button "DeepSeek Unconfigured" [ref=f5e195] [cursor=pointer]:
                    - generic [ref=f5e197]:
                      - generic [ref=f5e198]: DeepSeek
                      - generic [ref=f5e199]: Unconfigured
                  - button "QwenCloud Unconfigured" [ref=f5e201] [cursor=pointer]:
                    - generic [ref=f5e203]:
                      - generic [ref=f5e204]: QwenCloud
                      - generic [ref=f5e205]: Unconfigured
                  - button "Grok Unconfigured" [ref=f5e207] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f5e208]: GRK
                    - generic [ref=f5e209]:
                      - generic [ref=f5e210]: Grok
                      - generic [ref=f5e211]: Unconfigured
                  - button "OpenCode Go Unconfigured" [ref=f5e213] [cursor=pointer]:
                    - generic [ref=f5e215]:
                      - generic [ref=f5e216]: OpenCode Go
                      - generic [ref=f5e217]: Unconfigured
                  - button "OpenCode Console V2 Unconfigured" [ref=f5e219] [cursor=pointer]:
                    - generic [ref=f5e221]:
                      - generic [ref=f5e222]: OpenCode Console V2
                      - generic [ref=f5e223]: Unconfigured
                  - button "Ollama Unconfigured" [ref=f5e225] [cursor=pointer]:
                    - generic [ref=f5e227]:
                      - generic [ref=f5e228]: Ollama
                      - generic [ref=f5e229]: Unconfigured
                  - button "LM Studio Unconfigured" [ref=f5e231] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f5e232]: LMS
                    - generic [ref=f5e233]:
                      - generic [ref=f5e234]: LM Studio
                      - generic [ref=f5e235]: Unconfigured
                  - button "Custom Endpoint Unconfigured" [ref=f5e237] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f5e238]: CST
                    - generic [ref=f5e239]:
                      - generic [ref=f5e240]: Custom Endpoint
                      - generic [ref=f5e241]: Unconfigured
                  - button "NVIDIA NIM Unconfigured" [ref=f5e243] [cursor=pointer]:
                    - generic [aria-hidden] [ref=f5e244]: NV
                    - generic [ref=f5e245]:
                      - generic [ref=f5e246]: NVIDIA NIM
                      - generic [ref=f5e247]: Unconfigured
              - region "Selected orbital provider" [ref=f5e249]:
                - strong [ref=f5e253]: OpenAI
                - generic [ref=f5e254]:
                  - generic [ref=f5e255]:
                    - term [ref=f5e256]: State
                    - definition [ref=f5e257]: UNCONFIGURED
                  - generic [ref=f5e258]:
                    - term [ref=f5e259]: Models
                    - definition [ref=f5e260]: NOT MEASURED
                  - generic [ref=f5e261]:
                    - term [ref=f5e262]: Selected model
                    - definition [ref=f5e263]: None configured
                - link "Connect in Providers →" [ref=f5e265] [cursor=pointer]:
                  - /url: /build/providers
            - generic [ref=f5e266]:
              - region "Router input" [ref=f5e267]:
                - generic [ref=f5e268]: Router Input
                - textbox "Routing prompt" [ref=f5e272]:
                  - /placeholder: Enter a prompt to route…
                - generic [ref=f5e273]:
                  - generic [ref=f5e274]:
                    - generic [ref=f5e275]: Task class
                    - combobox "Task class" [ref=f5e276]:
                      - option "general" [selected]
                      - option "fast-edit"
                      - option "architecture"
                      - option "debugging"
                      - option "vision"
                      - option "refactor"
                      - option "long-context"
                      - option "test-repair"
                      - option "search"
                  - generic [ref=f5e277]:
                    - generic [ref=f5e278]: Routing mode
                    - tablist "Routing mode" [ref=f5e279]:
                      - tab "AUTO" [selected] [ref=f5e280] [cursor=pointer]
                      - tab "MANUAL" [ref=f5e281] [cursor=pointer]
                - generic [ref=f5e282]:
                  - generic [ref=f5e283]:
                    - generic [ref=f5e284] [cursor=pointer]:
                      - checkbox "Vision required" [ref=f5e285]
                      - generic [ref=f5e286]: Vision required
                    - generic [ref=f5e287] [cursor=pointer]:
                      - checkbox "Tools required" [ref=f5e288]
                      - generic [ref=f5e289]: Tools required
                    - generic [ref=f5e290] [cursor=pointer]:
                      - checkbox "Structured output" [ref=f5e291]
                      - generic [ref=f5e292]: Structured output
                    - generic [ref=f5e293] [cursor=pointer]:
                      - checkbox "No fallback" [ref=f5e294]
                      - generic [ref=f5e295]: No fallback
                  - generic [ref=f5e296]:
                    - button "ROUTE" [ref=f5e297] [cursor=pointer]
                    - generic [ref=f5e300]: AUTO scores the real eligible candidates and explains the result.
              - region "Route outcome" [ref=f5e301]:
                - generic [ref=f5e302]: Routing Decision
                - region "Routing decision details" [ref=f5e306]:
                  - status [ref=f5e308]: Run the router to view the selected model, routing reasons, and fallback order.
    - contentinfo "Workspace status" [ref=f5e313]:
      - generic [ref=f5e314]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=f5e316]: "UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
      - generic [ref=f5e317]:
        - button "Build sound" [ref=f5e318] [cursor=pointer]: Sound
        - button "Activity · 0" [ref=f5e319] [cursor=pointer]
        - button "Commands" [ref=f5e320] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=f5e321] [cursor=pointer]: Arrival ↺
  - alert [ref=f5e322]
```

# Test source

```ts
  148 |       routeButtonVisible: routeButton
  149 |         ? routeButton.getBoundingClientRect().bottom <= doc.clientHeight &&
  150 |           routeButton.getBoundingClientRect().top >= 0
  151 |         : false,
  152 |       providerNodes: nodes.length,
  153 |       providerNodeOverlaps: nodeOverlaps,
  154 |       providerNodesOutsideStage: nodesOutsideStage,
  155 |     };
  156 |   });
  157 | }
  158 | 
  159 | async function measureBuildHub(
  160 |   page: import("@playwright/test").Page,
  161 | ): Promise<Measurement> {
  162 |   return page.evaluate(() => {
  163 |     const doc = document.documentElement;
  164 |     const rect = (element: Element | null) => {
  165 |       if (!element) return null;
  166 |       const box = element.getBoundingClientRect();
  167 |       return {
  168 |         x: Math.round(box.x),
  169 |         y: Math.round(box.y),
  170 |         width: Math.round(box.width),
  171 |         height: Math.round(box.height),
  172 |         bottom: Math.round(box.bottom),
  173 |       };
  174 |     };
  175 | 
  176 |     return {
  177 |       viewport: { width: doc.clientWidth, height: doc.clientHeight },
  178 |       document: {
  179 |         scrollWidth: doc.scrollWidth,
  180 |         clientWidth: doc.clientWidth,
  181 |         scrollHeight: doc.scrollHeight,
  182 |         clientHeight: doc.clientHeight,
  183 |         horizontalOverflow: doc.scrollWidth - doc.clientWidth,
  184 |       },
  185 |       sidebar: rect(document.querySelector(".r3-sidebar")),
  186 |       hubHero: rect(document.querySelector('[data-region="hub-hero"]')),
  187 |       hubQuick: rect(document.querySelector('[data-region="hub-quick"]')),
  188 |       hubProjects: rect(document.querySelector('[data-region="hub-projects"]')),
  189 |       hubTemplates: rect(
  190 |         document.querySelector('[data-region="hub-hero"] + [data-hub-active]'),
  191 |       ), // templates tab
  192 |       hubIntegrations: rect(
  193 |         document.querySelector(
  194 |           '[data-hub-active][aria-labelledby="hub-integrations-title"]',
  195 |         ),
  196 |       ),
  197 |       hubDeployment: rect(
  198 |         document.querySelector(
  199 |           '[data-hub-active][aria-labelledby="hub-deployment-title"]',
  200 |         ),
  201 |       ),
  202 |       hubActivity: rect(document.querySelector("#dash-activity")),
  203 |       hubAssistant: rect(document.querySelector("#dash-assistant")),
  204 |     };
  205 |   });
  206 | }
  207 | 
  208 | test.describe("KNOUX two-screen visual evidence", () => {
  209 |   test("Router — provider orbital ring, measured state and real ROUTE decision", async ({
  210 |     page,
  211 |   }, info) => {
  212 |     test.skip(
  213 |       info.project.name !== "desktop",
  214 |       "This capture supplies its own exact viewport matrix.",
  215 |     );
  216 |     await mkdir(path.join(EVIDENCE_ROOT, "router"), { recursive: true });
  217 |     const measurements: Record<string, Measurement> = {};
  218 |     const notes: Record<string, unknown> = {};
  219 | 
  220 |     for (const viewport of ROUTER_VIEWPORTS) {
  221 |       const label = `${viewport.width}x${viewport.height}`;
  222 |       await page.setViewportSize(viewport);
  223 |       await page.goto("/build/ai/router");
  224 |       await expect(page.locator("[data-orbital-ring]")).toBeVisible();
  225 |       await page.locator(".r3-main").evaluate((element) => {
  226 |         element.scrollTop = 0;
  227 |       });
  228 | 
  229 |       const measurement = await measureRouter(page);
  230 |       measurements[label] = measurement;
  231 | 
  232 |       await page.screenshot({
  233 |         path: path.join(EVIDENCE_ROOT, "router", `router-${label}.png`),
  234 |         fullPage: false,
  235 |       });
  236 | 
  237 |       expect(
  238 |         measurement.document.horizontalOverflow,
  239 |         `horizontal overflow at ${label}`,
  240 |       ).toBeLessThanOrEqual(1);
  241 |       expect(
  242 |         measurement.sidebar,
  243 |         `the shared sidebar must be present at ${label}`,
  244 |       ).not.toBeNull();
  245 |       expect(
  246 |         measurement.providerNodeOverlaps,
  247 |         `provider pills overlap at ${label}`,
> 248 |       ).toBe(0);
      |         ^ Error: provider pills overlap at 1024x768
  249 |       expect(
  250 |         measurement.providerNodesOutsideStage,
  251 |         `provider pills clipped at ${label}`,
  252 |       ).toBe(0);
  253 |     }
  254 | 
  255 |     // The real AUTO decision, captured with the real registry and the real
  256 |     // route endpoint. No mocked provider, no fabricated score.
  257 |     await page.setViewportSize({ width: 1448, height: 1086 });
  258 |     await page.goto("/build/ai/router");
  259 |     await expect(page.locator("[data-orbital-ring]")).toBeVisible();
  260 |     await page
  261 |       .getByLabel("Routing prompt")
  262 |       .fill(
  263 |         "Plan and implement a production REST API with authentication and database persistence.",
  264 |       );
  265 |     await page.getByRole("button", { name: "ROUTE", exact: true }).click();
  266 |     const outcome = page.locator('[aria-label="Route outcome"]');
  267 |     await expect(outcome).toContainText(
  268 |       /SELECTED|UNAVAILABLE|Sign in with Build access/,
  269 |       { timeout: 40_000 },
  270 |     );
  271 |     await page.screenshot({
  272 |       path: path.join(
  273 |         EVIDENCE_ROOT,
  274 |         "router",
  275 |         "router-1448x1086-routed-decision.png",
  276 |       ),
  277 |       fullPage: false,
  278 |     });
  279 |     measurements["1448x1086-routed-decision"] = await measureRouter(page);
  280 | 
  281 |     // The decision text itself, so the report can cite the API's own words.
  282 |     const decisionText = (await outcome.textContent()) ?? "";
  283 |     notes["decision-text"] = { text: decisionText };
  284 | 
  285 |     // MANUAL is honest: without an exact provider and model the route cannot
  286 |     // be submitted, and a named but unconfigured provider is refused by the
  287 |     // server rather than silently replaced.
  288 |     await page.getByRole("tab", { name: "MANUAL" }).click();
  289 |     await expect(page.getByLabel("Provider ID", { exact: true })).toBeVisible();
  290 |     const routeDisabled = await page
  291 |       .getByRole("button", { name: "ROUTE", exact: true })
  292 |       .isDisabled();
  293 |     notes["manual-empty-disabled"] = { routeDisabled };
  294 |     expect(routeDisabled).toBe(true);
  295 |     await page.screenshot({
  296 |       path: path.join(EVIDENCE_ROOT, "router", "router-1448x1086-manual.png"),
  297 |       fullPage: false,
  298 |     });
  299 | 
  300 |     await writeFile(
  301 |       path.join(EVIDENCE_ROOT, "router", "measurements.json"),
  302 |       JSON.stringify({ ...measurements, ...notes }, null, 2),
  303 |       "utf8",
  304 |     );
  305 |   });
  306 | 
  307 |   test("Build — dashboard composition, sidebar and workspace surfaces", async ({
  308 |     page,
  309 |   }, info) => {
  310 |     test.skip(
  311 |       info.project.name !== "desktop",
  312 |       "This capture supplies its own exact viewport matrix.",
  313 |     );
  314 |     await mkdir(path.join(EVIDENCE_ROOT, "build"), { recursive: true });
  315 |     const measurements: Record<string, Measurement> = {};
  316 | 
  317 |     for (const viewport of BUILD_VIEWPORTS) {
  318 |       const label = `${viewport.width}x${viewport.height}`;
  319 |       await page.setViewportSize(viewport);
  320 |       await page.goto("/build");
  321 |       // R3 Hub: wait for constellation to clear
  322 |       await expect(page.locator("html")).not.toHaveAttribute(
  323 |         "data-build-constellation",
  324 |         "",
  325 |       );
  326 |       // R3 Hub dashboard hero
  327 |       await expect(page.locator('[data-region="hub-hero"]')).toBeVisible({
  328 |         timeout: 30_000,
  329 |       });
  330 |       await page.locator(".r3-main").evaluate((element) => {
  331 |         element.scrollTop = 0;
  332 |       });
  333 | 
  334 |       const measurement = await measureBuildHub(page);
  335 |       measurements[label] = measurement;
  336 | 
  337 |       expect(
  338 |         measurement.document.horizontalOverflow,
  339 |         `horizontal overflow at ${label}`,
  340 |       ).toBeLessThanOrEqual(1);
  341 |       expect(
  342 |         measurement.sidebar,
  343 |         `the shared sidebar must be present at ${label}`,
  344 |       ).not.toBeNull();
  345 | 
  346 |       await page.screenshot({
  347 |         path: path.join(EVIDENCE_ROOT, "build", `build-${label}.png`),
  348 |         fullPage: false,
```