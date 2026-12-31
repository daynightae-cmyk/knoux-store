# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: free-ai-universe-a11y.spec.ts >> Free AI Universe marker accessibility >> markers are keyboard links that respond to Enter and Space
- Location: e2e/free-ai-universe-a11y.spec.ts:46:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-universe-marker]').first()
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('[data-universe-marker]').first() with timeout 20000ms
  - waiting for locator('[data-universe-marker]').first()

```

```yaml
- link "Skip to content":
  - /url: "#main-content"
- button "فاعل التميمة":
  - img "KNOuX Sentinel": K استجابة
- button "التفاصيل"
- status
- banner:
  - paragraph: Free AI Universe
  - text: كون الذكاء الحر Project UNREAD Environment PRODUCTION Branch UNREAD
  - button "Search"
  - button "Notifications"
  - text: K
  - 'status "KNOuX indicator: error"'
  - group: Details
- complementary "Workspace navigation":
  - img "KNOuX Sentinel": K استجابة
  - strong: KNOuX
  - text: BUILD
  - button "New build"
  - navigation "Destinations":
    - group:
      - text: Workspace 4 ▸
      - link "01 Getting Started":
        - /url: /build
      - link "02 Engineering":
        - /url: /build/engineering
      - link "03 Pipeline":
        - /url: /build/pipeline
      - link "04 Apps":
        - /url: /build/apps
    - group: Ship & Run 5 ▸
    - group:
      - text: AI Universe 5 ▸
      - link "10 Providers":
        - /url: /build/providers
      - link "11 Free AI Universe":
        - /url: /build/free-ai-universe
      - link "12 Models":
        - /url: /build/ai/models
      - link "13 Model Routing":
        - /url: /build/ai/router
      - link "14 Proof Lab":
        - /url: /build/proof-lab
    - group: Platform 3 ▸
  - text: PROJECTS
  - link "KNOUX ONE":
    - /url: /build/apps?product=knoux-one
  - link "KNOuX Forge":
    - /url: /build/apps?product=kforge
  - link "KNOuX Repair":
    - /url: /build/apps?product=knoux-repair
  - link "KNOuX SmartOrganizer":
    - /url: /build/apps?product=knoux-smartorganizer
  - button "Open the Documents hub": Documents
  - button "Sigil — Sentinel guide": Sigil
- main:
  - region "Free AI Universe":
    - button "إيقاف السينما" [pressed]
    - text: KNOUX FREE AI UNIVERSE 16 providers · 0 with confirmed free access
    - button "Notifications"
    - button "Sync evidence"
    - heading "Free AI Universe" [level=2]
    - navigation "Free AI Universe sections":
      - button "01 Overview"
      - button "02 Provider discovery"
      - button "03 Model explorer"
      - button "04 Connection"
      - button "05 Coding agents"
      - button "06 Create"
    - paragraph: KNOUX FREE AI UNIVERSE
    - heading "Discover · Connect · Explore the world of free AI" [level=1]:
      - text: Discover · Connect ·
      - emphasis: Explore the world of free AI
    - paragraph: Every claim cites an official source.
    - article:
      - text: Providers
      - strong: "16"
      - text: source-backed
    - article:
      - text: Free
      - strong: "0"
      - text: confirmed
    - article:
      - text: Offers
      - strong: "17"
      - text: catalogue
    - article:
      - text: Review
      - strong: "17"
      - text: needs review
    - article:
      - text: Check
      - strong: 12-13
      - text: source
    - article:
      - text: Regions
      - strong: "4"
      - text: HQ facts
    - complementary "Provider directory":
      - heading "Provider directory" [level=2]
      - text: 16 of 16
      - searchbox "Search providers…"
      - group "Filter providers by access":
        - button "Forever 0"
        - button "Free tier 7"
        - button "Trial 1"
        - button "Credits 3"
        - button "Self-hosted 4"
        - button "Paid 2"
      - list "Providers":
        - listitem:
          - button "OpenAI 1"
        - listitem:
          - button "Google AI Studio (Gemini) 1"
        - listitem:
          - button "OpenRouter 1"
        - listitem:
          - button "Groq 1"
        - listitem:
          - button "Mistral AI 1"
        - listitem:
          - button "DeepSeek 2"
        - listitem:
          - button "Qwen (Alibaba Model Studio) 1"
        - listitem:
          - button "GitHub Models 1"
        - listitem:
          - button "Cloudflare Workers AI 1"
        - listitem:
          - button "Hugging Face Inference 1"
        - listitem:
          - button "Cerebras Inference 1"
        - listitem:
          - button "Together AI 1"
        - listitem:
          - button "Cohere 1"
        - listitem:
          - button "NVIDIA NIM 1"
        - listitem:
          - button "Ollama 1"
        - listitem:
          - button "LM Studio 1"
      - paragraph: Runtime not verified
    - complementary "Selected headquarters and latest evidence":
      - text: Select a marker, a directory row or a region to inspect its evidenced facts.
      - region "Latest evidence":
        - heading "Latest evidence" [level=2]
        - text: 5 of 6
        - list "Latest source records":
          - listitem "source (review required) · API usage is paid; no API free tier published.":
            - strong: OpenAI
            - link "12-13 ↗":
              - /url: https://openai.com/api/pricing/
            - text: API usage is paid; no API free tier published.
          - listitem "source (review required) · Free tier exists with daily (RPD) limits on Flash/Flash-Lite.":
            - strong: Google AI Studio (Gemini)
            - link "12-13 ↗":
              - /url: https://ai.google.dev/gemini-api/docs/pricing
            - text: Free tier exists with daily (RPD) limits on Flash/Flash-Lite.
          - listitem "source (review required) · Free-model requests are gated by a daily ceiling reported by the key endpoint.":
            - strong: OpenRouter
            - link "12-13 ↗":
              - /url: https://openrouter.ai/docs/api-reference/limits
            - text: Free-model requests are gated by a daily ceiling reported by the key endpoint.
          - listitem "source (review required) · Base free/developer rate limits are published; exact values per model.":
            - strong: Groq
            - link "12-13 ↗":
              - /url: https://console.groq.com/docs/rate-limits
            - text: Base free/developer rate limits are published; exact values per model.
          - listitem "source (review required) · Included monthly usage exists; API gating terms are documented.":
            - strong: Mistral AI
            - link "12-13 ↗":
              - /url: https://docs.mistral.ai/deployment/laplateforme/tier/
            - text: Included monthly usage exists; API gating terms are documented.
        - text: review required
        - button "All evidence →"
    - region "Provider map":
      - heading "Provider map" [level=2]
      - paragraph: HQ facts (curated)
      - text: 14 markers · 4 regions
      - group "Headquarters map. Pins are company seats, not inference sites. Tab to a pin, then press Enter or Space to open it.":
        - button "5 San Francisco — OpenAI, headquarters San Francisco, United States": 5 San Francisco
        - button "Mountain View — Google AI Studio (Gemini), headquarters Mountain View, United States"
        - button "Mountain View — Groq, headquarters Mountain View, United States"
        - button "Paris — Mistral AI, headquarters Paris, France": Paris
        - button "2 Hangzhou — DeepSeek, headquarters Hangzhou, China": 2 Hangzhou
        - button "New York — Hugging Face Inference, headquarters New York, United States": New York
        - button "Sunnyvale — Cerebras Inference, headquarters Sunnyvale, United States"
        - button "Toronto — Cohere, headquarters Toronto, Canada"
        - button "Santa Clara — NVIDIA NIM, headquarters Santa Clara, United States"
      - button "Zoom in": +
      - button "Zoom out": −
      - button "World"
      - group "Explore providers by region":
        - button "Asia 2"
        - button "Europe 1"
        - button "North America 11"
        - button "Other 2"
      - paragraph: HQ seats — not inference sites.
- contentinfo "Workspace status":
  - text: "NO RUNTIME REPORTED · VERIFICATION NOT RUN UNKNOWN · SIGN IN REQUIRED · UNKNOWN · Access refused: sign in to inspect"
  - button "Build sound": Sound
  - button "Activity · 0"
  - button "Commands"
  - button "Replay the KNOUX ARRIVAL": Arrival
- alert
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import AxeBuilder from '@axe-core/playwright';
  3  | 
  4  | /**
  5  |  * Regression evidence for the map-marker accessibility fix.
  6  |  *
  7  |  * The world map used to be an `<svg role="img">` containing `role="button"`
  8  |  * groups. That is `nested-interactive`: an image role may not contain focusable
  9  |  * controls, and axe reports it as a serious violation. The image role is gone and
  10 |  * each marker is a native SVG link, so the control and its activation are both
  11 |  * real browser behaviour.
  12 |  *
  13 |  * These tests pin the fix rather than the markup: no interactive descendant of
  14 |  * an image role, markers reachable in the tab order, and both Enter and Space
  15 |  * selecting a provider.
  16 |  */
  17 | 
  18 | const ROUTE = '/build/free-ai-universe';
  19 | const MARKER = '[data-universe-marker]';
  20 | 
  21 | test.describe('Free AI Universe marker accessibility', () => {
  22 |   test.beforeEach(async ({ page }) => {
  23 |     await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
> 24 |     await expect(page.locator(MARKER).first()).toBeVisible({ timeout: 20_000 });
     |                                                ^ Error: expect(locator).toBeVisible() failed
  25 |   });
  26 | 
  27 |   test('no interactive control is nested inside an image role', async ({ page }) => {
  28 |     const offenders = await page.evaluate(() => {
  29 |       const interactive = 'a,button,input,select,textarea,[tabindex],[contenteditable="true"]';
  30 |       return Array.from(document.querySelectorAll('[role="img"]')).flatMap((image) =>
  31 |         Array.from(image.querySelectorAll(interactive)).map((element) => {
  32 |           const parent = image.getAttribute('aria-label') ?? image.tagName.toLowerCase();
  33 |           return `${parent} > ${element.tagName.toLowerCase()}`;
  34 |         }),
  35 |       );
  36 |     });
  37 |     expect(offenders).toEqual([]);
  38 | 
  39 |     const audit = await new AxeBuilder({ page })
  40 |       .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
  41 |       .analyze();
  42 |     const nested = audit.violations.filter((violation) => violation.id === 'nested-interactive');
  43 |     expect(nested, JSON.stringify(nested, null, 2)).toEqual([]);
  44 |   });
  45 | 
  46 |   test('markers are keyboard links that respond to Enter and Space', async ({ page }) => {
  47 |     const markers = page.locator(MARKER);
  48 |     expect(await markers.count()).toBeGreaterThan(1);
  49 | 
  50 |     // Walk the real tab order: programmatic focus would not prove that a
  51 |     // keyboard user can reach the marker, and it does not reliably match
  52 |     // `:focus-visible`.
  53 |     let reached = false;
  54 |     for (let step = 0; step < 200 && !reached; step += 1) {
  55 |       await page.keyboard.press('Tab');
  56 |       reached = await page.evaluate(() => Boolean(document.activeElement?.hasAttribute('data-universe-marker')));
  57 |     }
  58 |     expect(reached, 'a map marker must be reachable with Tab').toBe(true);
  59 | 
  60 |     const focused = page.locator(`${MARKER}:focus`);
  61 |     await expect(focused).toHaveCount(1);
  62 |     const indicator = await focused.evaluate((element) => {
  63 |       const style = getComputedStyle(element);
  64 |       return { style: style.outlineStyle, width: style.outlineWidth };
  65 |     });
  66 |     expect(indicator.style, 'a focused marker needs a visible outline').not.toBe('none');
  67 |     expect(indicator.width).not.toBe('0px');
  68 | 
  69 |     await page.keyboard.press('Enter');
  70 |     await expect(focused).toHaveAttribute('aria-current', 'true');
  71 | 
  72 |     // SVG anchors, unlike buttons, do not activate on Space by default; the
  73 |     // explicit key handler has to do it, and the next marker must take over.
  74 |     const firstId = await focused.getAttribute('data-universe-marker');
  75 |     await page.keyboard.press('Tab');
  76 |     const next = page.locator(`${MARKER}:focus`);
  77 |     await expect(next).toHaveCount(1);
  78 |     await expect(next).not.toHaveAttribute('data-universe-marker', firstId ?? '');
  79 |     await page.keyboard.press(' ');
  80 |     await expect(next).toHaveAttribute('aria-current', 'true');
  81 |     await expect(page.locator(`${MARKER}[data-universe-marker="${firstId}"]`)).not.toHaveAttribute('aria-current', 'true');
  82 |   });
  83 | });
  84 | 
```