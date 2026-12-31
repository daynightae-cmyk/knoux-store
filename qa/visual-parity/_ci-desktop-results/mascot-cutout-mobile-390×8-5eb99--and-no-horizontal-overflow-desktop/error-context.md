# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: mascot-cutout.spec.ts >> mobile 390×844 >> the cutout and the whole lockup fit the narrow viewport with legible text and no horizontal overflow
- Location: e2e/mascot-cutout.spec.ts:188:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('[data-splash]')
Expected: "mystery"
Timeout: 6000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" locator('[data-splash]') with timeout 6000ms
  - waiting for locator('[data-splash]')

```

```yaml
- link "Skip to content":
  - /url: "#main-content"
- banner "Site header":
  - link "KNOuX r KNOuX home":
    - /url: /
  - text: Language
  - combobox "Language":
    - option "English" [selected]
    - option "العربية"
    - option "اردو"
  - button "Replay film"
  - button "MENU — Open navigation": MENU Open navigation
- main:
  - region "KNOuX introduction":
    - text: KN / HQ — 001
    - 'img "KNOuX Living Mark: the KNOuX symbol drawn in white particle light"'
    - button "Activate the KNOuX awakening — K AWAKEN"
    - paragraph: ENGINEERING DIGITAL SYSTEMS
    - heading "KNOuX." [level=1]
    - paragraph: Eight divisions. One institution. Software, systems and the work around them.
    - link "Explore the Universe":
      - /url: /products
    - link "Tell us what you need":
      - /url: /build
    - text: Independent digital engineering EXPERIENCE
    - combobox "Particle quality":
      - option "AUTO" [selected]
      - option "HIGH"
      - option "BALANCED"
      - option "LOW"
  - region "The Awakening.":
    - paragraph: KNOuX / Original brand film
    - heading "The Awakening." [level=2]
    - paragraph: Your digital headquarters.
    - paragraph: One ecosystem. One vision. A cinematic introduction to KNOuX.
    - text: KNOuX STORE ORIGINAL FILM / 01 · 00:30
    - button "Play the film"
    - text: Original brand film
    - link "Watch on YouTube":
      - /url: https://youtu.be/NOhO02YeGg4
    - paragraph: Playing loads YouTube. Playback and captions are available in the player.
    - link "Explore Build":
      - /url: /build
  - region "One practice, eight wings.":
    - paragraph: 01 / THE INSTITUTION
    - heading "One practice, eight wings." [level=2]:
      - text: One practice,
      - emphasis: eight wings.
    - paragraph: KNOuX is a headquarters rather than a shop. Every division is a different discipline sharing one data model, one motion grammar, one search and one request architecture.
    - text: KNOuX ONE PRACTICE
    - list "The eight wings as one galaxy.":
      - listitem:
        - button "Software — Desktop systems KNOuX builds and maintains under one engineering practice." [pressed]: "01"
      - listitem:
        - button "WordPress — A structured catalogue for the open web, built to be populated from real releases.": "02"
      - listitem:
        - button "Web — Web engineering organised by system type rather than by page layout.": "03"
      - listitem:
        - button "Growth — Campaign architecture, tracking and measurement for businesses that need to be found.": "04"
      - listitem:
        - button "Creative — Identity, interface and motion systems that hold a product together visually.": "05"
      - listitem:
        - button "Solutions — Entry points by business need, composed from the divisions above.": "06"
      - listitem:
        - button "Labs — Research, experiments and unfinished systems kept deliberately visible.": "07"
      - listitem:
        - button "Institution — The practice, its principles and how to reach it.": "08"
    - complementary:
      - text: 01 / 08
      - heading "Software" [level=3]
      - paragraph: Desktop systems KNOuX builds and maintains under one engineering practice.
      - text: Real first view of the page.
      - link "Enter the wing":
        - /url: /products
  - region "Built to have a purpose.":
    - paragraph: 02 / Software Universe
    - heading "Built to have a purpose." [level=2]:
      - text: Built to have
      - emphasis: a purpose.
    - paragraph: 07 audited systems. Each record below opens a real product dossier with its published capabilities, limits and repository evidence.
    - complementary "KNOuX System Field topology":
      - text: KN / SYSTEM FIELD 07 SYSTEMS 01 / ACTIVE SW-01
      - heading "KNOUX ONE" [level=3]
      - paragraph: Windows Intelligence & Developer Suite
      - term: STATUS
      - definition: ACTIVE
      - term: FAMILY
      - definition: Windows Intelligence
      - term: DISCIPLINE
      - definition: SYSTEMS
      - link "OPEN ONE":
        - /url: /products/knoux-one
    - link "01 / SW-01 KNOUX ONE ACTIVE WINDOWS 10/11 X64 DESKTOP (TAURI 2) WITH A BROWSER PREVIEW THAT DECLINES DESKTOP OPERATIONS SYSTEMS / Windows Intelligence 01":
      - /url: /products/knoux-one
      - text: 01 / SW-01
      - strong: KNOUX ONE
      - text: ACTIVE WINDOWS 10/11 X64 DESKTOP (TAURI 2) WITH A BROWSER PREVIEW THAT DECLINES DESKTOP OPERATIONS SYSTEMS / Windows Intelligence 01
    - link "02 / SW-02 KNOuX Forge ACTIVE NODE.JS LOCAL SERVER WITH A REACT WORKSPACE, PACKAGED AS A WINDOWS X64 DESKTOP APPLICATION DEVELOPMENT / Engineering Tooling 02":
      - /url: /products/kforge
      - text: 02 / SW-02
      - strong: KNOuX Forge
      - text: ACTIVE NODE.JS LOCAL SERVER WITH A REACT WORKSPACE, PACKAGED AS A WINDOWS X64 DESKTOP APPLICATION DEVELOPMENT / Engineering Tooling 02
    - 'link "03 / SW-03 KNOuX Repair ACTIVE WINDOWS WORKSTATION: WEB UI, ELECTRON DESKTOP, NATIVE DESKTOP, AND A POWERSHELL CONSOLE UTILITIES / System Maintenance 03"':
      - /url: /products/knoux-repair
      - text: 03 / SW-03
      - strong: KNOuX Repair
      - text: "ACTIVE WINDOWS WORKSTATION: WEB UI, ELECTRON DESKTOP, NATIVE DESKTOP, AND A POWERSHELL CONSOLE UTILITIES / System Maintenance 03"
    - link "04 / SW-04 KNOuX SmartOrganizer ACTIVE WINDOWS DESKTOP (ELECTRON MAIN PROCESS WITH A REACT AND VITE RENDERER) ORGANIZATION / File Management 04":
      - /url: /products/knoux-smartorganizer
      - text: 04 / SW-04
      - strong: KNOuX SmartOrganizer
      - text: ACTIVE WINDOWS DESKTOP (ELECTRON MAIN PROCESS WITH A REACT AND VITE RENDERER) ORGANIZATION / File Management 04
    - link "05 / SW-05 KNOuX REC ACTIVE WINDOWS DESKTOP (HARDENED ELECTRON SHELL WITH REACT AND TYPESCRIPT) MEDIA / Capture & Media 05":
      - /url: /products/knoux-rec
      - text: 05 / SW-05
      - strong: KNOuX REC
      - text: ACTIVE WINDOWS DESKTOP (HARDENED ELECTRON SHELL WITH REACT AND TYPESCRIPT) MEDIA / Capture & Media 05
    - link "06 / SW-06 KNOuX Player X ACTIVE WINDOWS DESKTOP (ELECTRON 28) WITH A REACT 18 RENDERER MEDIA / Capture & Media 06":
      - /url: /products/knoux-x
      - text: 06 / SW-06
      - strong: KNOuX Player X
      - text: ACTIVE WINDOWS DESKTOP (ELECTRON 28) WITH A REACT 18 RENDERER MEDIA / Capture & Media 06
    - link "07 / SW-07 KNOuX Clipboard AI RELEASE-CANDIDATE WINDOWS DESKTOP (ELECTRON 43.4.1) WITH A REACT AND VITE RENDERER; NODE.JS 22.X PRODUCTIVITY / Developer Productivity 07":
      - /url: /products/knoux-clipboard-ai
      - text: 07 / SW-07
      - strong: KNOuX Clipboard AI
      - text: RELEASE-CANDIDATE WINDOWS DESKTOP (ELECTRON 43.4.1) WITH A REACT AND VITE RENDERER; NODE.JS 22.X PRODUCTIVITY / Developer Productivity 07
    - paragraph: Every record resolves to its current registry dossier and repository evidence.
    - text: 07 VERIFIED SYSTEMS / ONE ENGINEERING PRACTICE
    - link "OPEN THE UNIVERSE ↗":
      - /url: /products
  - region "Start from the need.":
    - paragraph: 03 / Solutions
    - heading "Start from the need." [level=2]:
      - text: Start from
      - emphasis: the need.
    - paragraph: You should not have to know which department serves you. Every solution below is assembled from the same registries the divisions publish.
    - navigation "Choose a business mission":
      - button "SOL-01 Start a Business" [pressed]:
        - text: SOL-01
        - strong: Start a Business
      - button "SOL-02 Launch a New Product":
        - text: SOL-02
        - strong: Launch a New Product
      - button "SOL-03 Build an Online Store":
        - text: SOL-03
        - strong: Build an Online Store
      - button "SOL-04 Digitise Operations":
        - text: SOL-04
        - strong: Digitise Operations
      - button "SOL-05 Create a Customer Portal":
        - text: SOL-05
        - strong: Create a Customer Portal
      - button "SOL-06 Promote a Local Business":
        - text: SOL-06
        - strong: Promote a Local Business
      - button "SOL-07 Build an Academy Platform":
        - text: SOL-07
        - strong: Build an Academy Platform
      - button "SOL-08 Modernise an Existing Website":
        - text: SOL-08
        - strong: Modernise an Existing Website
    - text: MISSION 01 / LAUNCH
    - heading "Start a Business" [level=3]
    - paragraph: A new venture needs a credible public presence and a way to receive work.
    - text: CORE LAYERS / Identity · Public site · Measurement OPTIONAL / 3 PATHS
    - link "EXPLORE THIS MISSION ↗":
      - /url: /solutions/start-a-business
  - paragraph: 04 / Composer
  - heading "Describe it once. Assemble the stack." [level=2]:
    - text: Describe it once.
    - emphasis: Assemble the stack.
  - paragraph: The KNOuX Composer reads a plain description of your situation and resolves it against the software, WordPress, web, growth and creative registries. It returns a stack you can adjust, and it never fabricates a product, a price, a date or a result.
  - link "OPEN THE COMPOSER":
    - /url: /build
  - link "BROWSE SOLUTIONS":
    - /url: /solutions
  - link "05 / Labs What is still unfinished.":
    - /url: /labs
    - text: 05 / Labs
    - heading "What is still unfinished." [level=3]
  - link "06 / Work Evidence before claims.":
    - /url: /work
    - text: 06 / Work
    - heading "Evidence before claims." [level=3]
  - link "07 / Institution A practice built with intention.":
    - /url: /about
    - text: 07 / Institution
    - heading "A practice built with intention." [level=3]
- contentinfo:
  - paragraph: The work continues
  - link "Let's make what comes next.":
    - /url: /contact
    - text: Let's make
    - emphasis: what comes next.
  - text: Divisions
  - list:
    - listitem:
      - link "01 Software":
        - /url: /products
    - listitem:
      - link "02 WordPress":
        - /url: /wordpress
    - listitem:
      - link "03 Web":
        - /url: /web
    - listitem:
      - link "04 Growth":
        - /url: /growth
    - listitem:
      - link "05 Creative":
        - /url: /creative
    - listitem:
      - link "06 Solutions":
        - /url: /solutions
    - listitem:
      - link "07 Labs":
        - /url: /labs
    - listitem:
      - link "08 Institution":
        - /url: /about
  - text: Growth channels
  - list:
    - listitem:
      - link "Google Advertising":
        - /url: /growth/google-ads
    - listitem:
      - link "Meta Advertising":
        - /url: /growth/meta-ads
    - listitem:
      - link "Social Media":
        - /url: /growth/social
    - listitem:
      - link "Content Systems":
        - /url: /growth/content
    - listitem:
      - link "SEO & Discoverability":
        - /url: /growth/seo
    - listitem:
      - link "Growth overview":
        - /url: /growth
  - text: WordPress
  - list:
    - listitem:
      - link "Ecosystem overview":
        - /url: /wordpress
    - listitem:
      - link "Themes":
        - /url: /wordpress/themes
    - listitem:
      - link "Plugins":
        - /url: /wordpress/plugins
    - listitem:
      - link "Blocks":
        - /url: /wordpress/blocks
    - listitem:
      - link "Starter Sites":
        - /url: /wordpress/starter-sites
    - listitem:
      - link "Solutions":
        - /url: /wordpress/solutions
  - text: Institution
  - list:
    - listitem:
      - link "Labs":
        - /url: /labs
    - listitem:
      - link "Work":
        - /url: /work
    - listitem:
      - link "Engineering":
        - /url: /engineering
    - listitem:
      - link "About":
        - /url: /about
    - listitem:
      - link "Contact":
        - /url: /contact
  - link "KNOuX®":
    - /url: /
  - navigation "Footer navigation":
    - link "Signal":
      - /url: /signal
    - link "Software":
      - /url: /products
    - link "WordPress":
      - /url: /wordpress
    - link "Web":
      - /url: /web
    - link "Growth":
      - /url: /growth
    - link "Creative":
      - /url: /creative
    - link "Solutions":
      - /url: /solutions
    - link "Build":
      - /url: /build
  - text: Engineering digital systems
- button "Open the document hub"
- button "Open Sentinel guide"
- alert
```

# Test source

```ts
  91  |       width: box.width,
  92  |       height: box.height,
  93  |       chain,
  94  |       sameNode: (window as unknown as { __rigNode?: Element | null }).__rigNode === svg,
  95  |       wrapOpacity: parseFloat(getComputedStyle(svg.parentElement as HTMLElement).opacity),
  96  |       welcomeText: (welcome.textContent ?? '').trim(),
  97  |       welcomeDir: getComputedStyle(welcome).direction,
  98  |       wordmarkDir: getComputedStyle(wordmark).direction,
  99  |       wordmarkText: (wordmark.textContent ?? '').trim(),
  100 |       wordmarkLetters: wordmark.querySelectorAll('[data-letter]').length,
  101 |       taglineText: (tagline.textContent ?? '').trim(),
  102 |       taglinePacks: tagline.children.length,
  103 |       promptText: (prompt.textContent ?? '').trim(),
  104 |       promptSize: parseFloat(getComputedStyle(prompt).fontSize),
  105 |       welcomeWords: welcome.querySelectorAll('[data-word]').length,
  106 |       welcomeLetterSplit: welcome.querySelectorAll('[data-letter]').length,
  107 |     };
  108 |   });
  109 | 
  110 |   expect(cutout.sameNode).toBe(true);
  111 |   expect(cutout.wrapOpacity).toBe(1);
  112 |   expect(cutout.width).toBeGreaterThan(140);
  113 |   expect(cutout.width / cutout.height).toBeCloseTo(600 / 760, 1);
  114 |   expect(cutout.chain.length).toBeGreaterThanOrEqual(2);
  115 |   for (const ancestor of cutout.chain) {
  116 |     expect(ancestor.bg, `${ancestor.tag} background`).toMatch(TRANSPARENT);
  117 |     expect(ancestor.bgImage, `${ancestor.tag} background-image`).toBe('none');
  118 |     expect(ancestor.border, `${ancestor.tag} border`).toEqual(['0px', '0px', '0px', '0px']);
  119 |     expect(ancestor.shadow, `${ancestor.tag} shadow`).toBe('none');
  120 |   }
  121 |   // Arabic copy is word-level (never split into letters) and stays RTL even
  122 |   // when the visitor preference makes the app shell LTR.
  123 |   expect(cutout.welcomeText).toBe('أهلًا بكم في عالم');
  124 |   expect(cutout.welcomeDir).toBe('rtl');
  125 |   expect(cutout.welcomeWords).toBe(4);
  126 |   expect(cutout.welcomeLetterSplit).toBe(0);
  127 |   expect(cutout.wordmarkDir).toBe('ltr');
  128 |   expect(cutout.wordmarkText).toBe('KNOuX');
  129 |   expect(cutout.wordmarkLetters).toBe(5);
  130 |   expect(cutout.taglineText).toBe('استجابة — دائمًا معك');
  131 |   expect(cutout.taglinePacks).toBe(4);
  132 |   expect(cutout.promptText).toBe('اضغط أو Enter للدخول');
  133 |   expect(cutout.promptSize).toBeGreaterThanOrEqual(12);
  134 | 
  135 |   // CHEER: the same rig node shows ^ ^ arcs, the thumb and 12 particles.
  136 |   await expect(root).toHaveAttribute('data-scene', 'cheer', { timeout: 6_000 });
  137 |   const cheer = await root.evaluate((el) => {
  138 |     const svg = el.querySelector('[data-kx-mascot] svg') as SVGSVGElement;
  139 |     const display = (selector: string) => {
  140 |       const node = svg.querySelector(selector);
  141 |       return node ? getComputedStyle(node).display : null;
  142 |     };
  143 |     const tagline = el.querySelector('[data-splash-tagline]') as HTMLElement;
  144 |     const welcome = el.querySelector('[data-splash-welcome]') as HTMLElement;
  145 |     return {
  146 |       sameNode: (window as unknown as { __rigNode?: Element | null }).__rigNode === svg,
  147 |       rigCount: el.querySelectorAll('[data-kx-mascot] svg').length,
  148 |       loco: svg.getAttribute('data-loco'),
  149 |       eyes: svg.getAttribute('data-eyes'),
  150 |       open: svg.getAttribute('data-open'),
  151 |       arcs: display('[data-part="cheer-arcs"]'),
  152 |       eyeL: display('[data-part="eye-l"]'),
  153 |       eyeR: display('[data-part="eye-r"]'),
  154 |       halos: display('[data-part="eye-halos"]'),
  155 |       thumb: display('[data-part="hand-thumb"]'),
  156 |       particles: el.querySelectorAll('[data-splash-particle]').length,
  157 |       taglineOpacity: parseFloat(getComputedStyle(tagline).opacity),
  158 |       welcomeOpacity: parseFloat(getComputedStyle(welcome).opacity),
  159 |     };
  160 |   });
  161 |   expect(cheer.sameNode).toBe(true);
  162 |   expect(cheer.rigCount).toBe(1);
  163 |   expect(cheer.loco).toBe('stand');
  164 |   expect(cheer.eyes).toBe('halo');
  165 |   expect(cheer.open).toBe('true');
  166 |   expect(cheer.arcs).not.toBe('none');
  167 |   expect(cheer.eyeL).toBe('none');
  168 |   expect(cheer.eyeR).toBe('none');
  169 |   expect(cheer.halos).toBe('none');
  170 |   expect(cheer.thumb).not.toBe('none');
  171 |   expect(cheer.particles).toBe(12);
  172 |   expect(cheer.taglineOpacity).toBe(1);
  173 |   expect(cheer.welcomeOpacity).toBe(1);
  174 | 
  175 |   // Second gesture: exit the arrival from CHEER; one rig for the whole run.
  176 |   await page.keyboard.press('Escape');
  177 |   await expect(root).toHaveCount(0, { timeout: 4_500 });
  178 |   const probe = await readProbe(page);
  179 |   // The first Escape may land during MYSTERY or the following SPOTLIGHT; both
  180 |   // jump straight to WELCOME.
  181 |   expect(probe.scenes.filter((scene) => scene !== 'spotlight')).toEqual(['dark', 'mystery', 'welcome', 'cheer', 'exit']);
  182 |   expect(probe.maxRigs).toBe(1);
  183 | });
  184 | 
  185 | test.describe('mobile 390×844', () => {
  186 |   test.use({ viewport: { width: 390, height: 844 } });
  187 | 
  188 |   test('the cutout and the whole lockup fit the narrow viewport with legible text and no horizontal overflow', async ({ page }) => {
  189 |     await page.goto('/', { waitUntil: 'domcontentloaded' });
  190 |     const root = splash(page);
> 191 |     await expect(root).toHaveAttribute('data-scene', 'mystery', { timeout: 6_000 });
      |                        ^ Error: expect(locator).toHaveAttribute(expected) failed
  192 |     await page.keyboard.press('Escape');
  193 |     await expect(root).toHaveAttribute('data-scene', 'welcome', { timeout: 1_500 });
  194 | 
  195 |     const layout = await root.evaluate((el) => {
  196 |       const rectOf = (selector: string) => {
  197 |         const node = el.querySelector(selector) as HTMLElement | null;
  198 |         if (!node) return null;
  199 |         const rect = node.getBoundingClientRect();
  200 |         return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
  201 |       };
  202 |       const sizes = Array.from(el.querySelectorAll<HTMLElement>('[data-splash-welcome] span, [data-splash-wordmark] span, [data-splash-tagline] span, [data-splash-prompt]'))
  203 |         .map((node) => parseFloat(getComputedStyle(node).fontSize));
  204 |       const splashRect = el.getBoundingClientRect();
  205 |       return {
  206 |         viewport: { width: window.innerWidth, height: window.innerHeight },
  207 |         splash: { width: splashRect.width, height: splashRect.height },
  208 |         stage: rectOf('[data-splash-stage]'),
  209 |         rig: rectOf('[data-kx-mascot] svg'),
  210 |         welcome: rectOf('[data-splash-welcome]'),
  211 |         wordmark: rectOf('[data-splash-wordmark]'),
  212 |         tagline: rectOf('[data-splash-tagline]'),
  213 |         prompt: rectOf('[data-splash-prompt]'),
  214 |         minFont: Math.min(...sizes),
  215 |         copyCount: sizes.length,
  216 |         overflowY: getComputedStyle(document.documentElement).overflowY,
  217 |       };
  218 |     });
  219 | 
  220 |     expect(layout.splash).toEqual({ width: 390, height: 844 });
  221 |     expect(layout.overflowY).toBe('hidden');
  222 |     expect(layout.copyCount).toBeGreaterThanOrEqual(14);
  223 |     expect(layout.minFont).toBeGreaterThanOrEqual(12);
  224 |     expect(layout.rig).not.toBeNull();
  225 |     expect(layout.rig!.width).toBeGreaterThan(140);
  226 |     expect(layout.rig!.width / layout.rig!.height).toBeGreaterThan(0.75);
  227 |     expect(layout.rig!.width / layout.rig!.height).toBeLessThan(0.83);
  228 |     for (const part of [layout.stage, layout.welcome, layout.wordmark, layout.tagline, layout.prompt]) {
  229 |       expect(part).not.toBeNull();
  230 |       expect(part!.left).toBeGreaterThanOrEqual(-1);
  231 |       expect(part!.right).toBeLessThanOrEqual(391);
  232 |       expect(part!.top).toBeGreaterThanOrEqual(-1);
  233 |       expect(part!.bottom).toBeLessThanOrEqual(845);
  234 |     }
  235 | 
  236 |     await expect(root).toHaveAttribute('data-app-ready', 'true', { timeout: 6_000 });
  237 |     await page.keyboard.press('Escape');
  238 |     await expect(root).toHaveCount(0, { timeout: 4_500 });
  239 |   });
  240 | });
  241 | 
```