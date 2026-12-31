# DATA_TRUTH.md — كل رقم/اسم/حالة في التصميم ← مصدره الحقيقي

قاعدة: لا رقم ولا اسم ولا حالة في أي لوحة بلا مصدر في الكود/الـAPI. المحاكاة موسومة «محاكاة توضيحية». الناقص: — / UNKNOWN / WITHHELD / NOT MEASURED / NEEDS KEY / PENDING-VERIFICATION.
آخر تحديث: 2026-12-31 — الأساس `main` @ `614fa948dd…` (`614fa948dfcf195f5dd73b020dc54fb45140ba88`).

## 1) الألوان — محسوبة من البريفيو الحي 127.0.0.1:3311 (probe.mjs، 2026-12-31)

| Token | القيمة المحسوبة | المصدر |
| --- | --- | --- |
| --bg-0 | #080611 | resolve لـ var(--knoux-1) |
| --bg-1 | #0d0a1b | --knoux-2 |
| --bg-2 | #100c23 | --knoux-3 |
| --brand | #8a5cf3 | --knoux-7 |
| --gold | #e5a63b | --knoux-9 |
| --violet-soft | #ceb3fa | --knoux-8 |
| --text-1 | #f5f4f7 | --knoux-1-50 = rgb(245 244 247) |
| --text-2 | #d6d5dd | --knoux-1-200 = rgb(214 213 221) |
| --text-3 | #b6b4c2 | --knoux-1-300 = rgb(182 180 194) |
| --text-4 | #908da1 | --knoux-1-400 = rgb(144 141 161) |
| knoux-4 | rgb(32 20 56) | globals.css |
| knoux-5 | rgb(25 14 44) | globals.css |
| knoux-6 | rgb(40 27 73) | globals.css |
| --err | rgb(248 113 113) | globals.css (يُستخدم في تعبيرات الخطأ) |
| --ok / --warn | var(--knoux-8) / var(--gold) | globals.css |

## 2) الخطوط — src/app/layout.tsx (next/font/google)

| الخط | المتغير | الدور |
| --- | --- | --- |
| IBM Plex Sans Arabic | --font-arabic | النص الأساسي AR/UR (body) |
| Space Grotesk | --font-grotesk | العناوين اللاتينية والأرقام |
| Alexandria | --font-alexandria | واجهات ثانوية |
| JetBrains Mono | --mono | التلمترية والأكواد والحالات |

## 3) R3 والحركة — visual-r3.css + AGENTS.md (دستور C2/C5)

| القيمة | المصدر |
| --- | --- |
| --r3-header 56px · --r3-footer 28px · --r3-sidebar 248px · --r3-rail 72px | src/components/build/r3/visual-r3.css |
| --r3-gap clamp(16px, 1.1vw, 20px) · --r3-pad clamp(12px, 1.2vw, 20px) | visual-r3.css |
| --r3-panel color-mix(bg-1 82%, transparent) · glow 24px/35% + 80px/18% | visual-r3.css |
| EdgeSmoke: تدرجات ثابتة + grain ≤12% · contain:paint · pointer-events:none · انجراف 24–40s · توقف مع reduced-motion | AGENTS.md C2 (EdgeSmoke.tsx) |
| WorldGate 620ms cubic-bezier(.2,.8,.2,1) · يُتخطى بأي إدخال · يختفي مع reduced-motion | PLAN.md §2 + WorldGate.tsx |
| Sigil Warp: خروج 120ms fade+98% · دخول 160ms 102%→100% · 220–320ms · reduced-motion = fade 120ms | AGENTS.md C5 |

## 4) التميمة — الشكل (خط أحمر ❄️) — من كود main مباشرة

| الحقيقة | المصدر |
| --- | --- |
| رسم SVG فيكتري 600×760: إطار ذهبي مزدوج · زجاج أسود مُكسّر · 7 أشواك (SPIKES) · كتفان ذهبيان · chevron بنواة بنفسجية · أذرع بحلقات · قفازات ذهبية · حافظة «استجابة» بحرف K chrome (<text> حقيقيان) | src/components/mascot/KnouxMascot.tsx @ main |
| SHARDS ذهبية = success/waiting · BOLTS بنفسجية = error@anger3 | KnouxMascot.tsx (مصفوفتا SHARDS/BOLTS) |
| الـposes التسعة: dormant · idle · writing · waiting · success · error · cancelled · flying · cheer | src/components/mascot/mascot-state.ts |
| قيم التعبير: success sy .35 · waiting 1.25 · error sy .7 rot 14° aura 1 · writing .85 / −6° · dormant .28 / −4° | mascot.module.css `.kx[data-pose=…]` |
| الرمشة kx-blink 5.5s · eye transition .18s · body .28s cubic-bezier(.2,.8,.2,1) | mascot.module.css |
| 12 رندر حقيقي (9 poses + error anger 0/1/2/3) عبر SSR لكود main بلا تعديل | `tools/render-mascot.mjs` → `01_mascot/_assets/poses/*.png` |
| 12 رندر بنفس الـposes بخلفية شفافة (Playwright omitBackground) — تُستخدم للرصيف فوق المشاهد | `01_mascot/_assets/poses-transparent/*.png` |
| الرصيف: `KnouxMascot size={64}` → 64×81px (نسبة 600×760) — WIP root يستخدم size={64} | git show 2ce0b366:src/components/mascot/KnouxMascotRoot.tsx + KnouxMascot.tsx |
| **قاعدة الزاوية (مُصحّحة):** الرصيف في الزاوية السفلية **inline-start** — يمين في RTL (x=1584 @1672 · x=302 @390) ويسار في LTR. لوحة safe-zones صُحّحت من inline-end إلى inline-start لتطابق presence-map والواقع المقاس | live probe: `[data-knoux-sentinel]` rect (1584,837,64,80) @1672 · (302,740,64,80) @390 → `D:\Temp\opencode\knoux-live\products-dom.json` |
| KnouxMascot مستخدم في main داخل: LivingSigil.tsx · BuildStudio.tsx · SentinelCompanion.tsx · MascotDock.tsx | git grep @ main |

## 5) التميمة — الواقع الحالي مقابل هدف التوحيد (صريح)

| الحقيقة | المصدر |
| --- | --- |
| الصفحات العامة حاليًا: `[data-knoux-sentinel]` @1440×900 RTL = دبوس Sentinel القديم، 64×80px في الزاوية السفلية اليمنى — لقطة حقيقية: `_assets/sentinel-pin-current.png` + corner-right.png | probe.mjs على البريفيو الحي 2026-12-31 |
| `KnouxMascotRoot.tsx` + `src/data/knoux-mascot-persona.ar-EG.json` **ليسا في main** — موجودان في `2ce0b366` (WIP توحيد التميمة، غير مدموج) | git cat-file -e main:<path> → غير موجود |
| في WIP root: `if (buildWorkspace \|\| pathname === '/wordpress') return null;` — استثناء /wordpress يُلغى وقت التنفيذ | git show 2ce0b366:src/components/mascot/KnouxMascotRoot.tsx |
| العقود المحفوظة: [data-knoux-sentinel] · [data-sentinel-launcher] · .ks-trigger · #sentinel-guide-panel · أحداث knoux:sentinel-guide / knoux:sentinel-preferences | WIP KnouxMascotRoot.tsx |
| persona v3 (ar-EG): 282 سطرًا في 17 حالة — idle 24 · listening 22 · thinking 22 · researching 22 · reading 12 · planning 12 · coding 22 · building 22 · testing 22 · reviewing 12 · debugging 12 · waiting 10 · success 22 · warning 10 · error 8 · celebrating 20 · recovering 8 | knoux-mascot-persona.ar-EG.json @ 2ce0b366 |
| قواعد persona: minSecondsBetweenBubbles 20 · maxAutoBubblesPerPage 4 · noRepeatLast 30 · idleAfterSeconds 60 · userCanMute true · neverCoverContent true · noJokesIn [serious, states.error, states.warning, intents.frustrated, intents.urgent] | PERSONA.rules في نفس JSON — (قيم probe الأولية غير المكتملة `userCanMute:false / noJokesIn:[]` كانت نتيجة regex خاطئ على TS وليست الحقيقة) |
| كل سطور لوحة copy-sheet منقولة حرفيًا (idle ×12، listening ×8، thinking ×8، error ×8 كامل، success ×4، warning ×3) | نفس الملف — الأسطر 6–29، 32–53، 56–77، 280–287، 244–265، 268–277 |

## 6) Foundry — من كود main

| الحقيقة | المصدر |
| --- | --- |
| SOCKET_ANGLES = 7 زوايا (2π/7) | src/components/products/foundry/pour.ts |
| 7 سبائك · بوتقة تصبّ أعلى اليمين · smoothstep 0.66→0.96 للتبريد · المقبض فكرة→سبيكة→إصدار · `?system=<slug>` query-only | FoundryScene.tsx · pour.ts · PROGRESS.md |
| WorldStage: lazy بـIntersectionObserver هامش 320px · frameloop='never' خارج الشاشة · كشف WebGL/reduced-motion/saveData · بديل ثابت فوري · dispose عند الخروج | src/components/worlds/WorldStage.tsx (PLAN §2) |

## 6b) Foundry 2.0 — `/products` (لوحات F-101 · F-102 · F-103)

| الحقيقة | المصدر |
| --- | --- |
| 7 سبائك: SW-01 KNOUX ONE (active) · SW-02 KForge (active) · SW-03 knoux-Repair (active · v2.0.2) · SW-04 Knoux-SmartOrganizer (active) · SW-05 knoux-rec (active) · SW-06 knoux-x / Player X (active · v2.0.0) · SW-07 knoux_ai_clipboard_pro / Clipboard AI (**release-candidate**) | src/data/software.ts @ 614fa948 |
| "نشط 6 · مرشّح إصدار 1" = عدّ مباشر لحقل status للسبائك السبع | نفس الملف |
| شريحة SW-01 في اللوحة: `SW-01 · نشط · KNOUX ONE · Windows Intelligence & Developer Suite · Tauri 2 / Rust / React 19 / TypeScript / Vite · KNOUX-ONE ↗ · معاينة معلنة ↗` | software.ts (tagline, technologies, repository, liveUrl) — نفس نصوص اللوحة الحية المقاسة |
| تدقيق: `2026-09-28 · daynightae-cmyk` | auditDate / auditOwner في FoundryWorld props (software.ts) |
| قرارات تصميم Foundry 2.0 في اللوحات: (1) إظهار اسم+كود تحت كل سبيكة (الحيّة icon-only) (2) حلقة ذهبية للسبيكة المختارة + متقطع للمرشّح (3) زر السجل فوق الطية بدل y=1051 (4) الدوك كامل داخل 941 بدل y=900..1000 (5) الرصيف الذهبي 64×81 inline-start | مقارنة اللوحات مع القياس الحي (`products-layout.json`) |
| السجل: 16 صفًا · منشور 9 (YES) / غير منشور 7 (NO) · التصنيفات: CANONICAL PRODUCT 7 · LAB 2 · PLACEHOLDER 4 · DUPLICATE 2 · STORE / INFRASTRUCTURE 1 | `softwareLedgerRows()` = repositoryLedger (16) بعد استبعاد EXTERNAL/CLIENT/NON-KNOUX — لا يوجد أي صف بهذا التصنيف في main |
| ملاحظة السجل ونصوص «سجل التدقيق / ما الذي تم تدقيقُه. / أغلق الدرج / الكتالوج العام» | src/lib/i18n/site-copy.ts (LEDGER · What was audited. · Close the drawer · RepositoryLedger) — النص الإنجليزي للجدول من RepositoryLedger.tsx كما هو |
| القياس الحي 1672×941: هيدر 78 · h1 82px · المشهد 1672×900 · لوحة التفاصيل (70,553,336,187) · الدوك (246,900,1180,100) · شريط السجل y=1051 (تحت الطية) · سبائك 60px (المختارة 69) مراكز: ONE (836.5,500.5) · Forge (721,556) · Repair (692,681) · SmartOrganizer (772,781) · REC (900,781) · Player X (980,681) · Clipboard AI (951,556) | `D:\Temp\opencode\knoux-live\products-layout.json` |
| القياس الحي 390×844: هيدر 68 · h1 40.56px · المشهد y=309 h=456 · التفاصيل y=771 (تمتد بعد 844) · الدوك y=950 · السجل y=1131 · Sentinel (302,740,64,80) يغطي بطاقة التفاصيل | `products-dom.json` + `products-live-390.png` |
| لقطات الواقع الحي: `products-live-1672.png` · `products-live-1440.png` · `products-live-390.png` (بـ`?splash=off`، 0 أخطاء كونسول) | `D:\Temp\opencode\knoux-live\` (خارج Git) |

## 6c) WordPress — `/wordpress` + `/wordpress#studio` (لوحات W-101 · W-102 · W-201 · W-202)

**قرار المالك D7 (2026-12-31):** البوابة (`/wordpress` — ARRIVAL EXPERIENCE) والستوديو (`/wordpress#studio`) **محفوظان كما هما** — بولش موشن/ضوء فقط؛ إعادة الهيكلة تنحصر في باقي صفحات الووردبريس (themes/plugins/patterns/blocks/solutions/starter-sites).

| الحقيقة | المصدر |
| --- | --- |
| `/wordpress` = `WordPressExperience` (client) بحالتين: `arrival` → `WordPressWelcome`، و`studio` → `WordPressStudio` داخل `<dialog id="studio">` (modal)؛ الهاش `#studio` يفتح الستوديو، و`HASH_JOURNEYS` يربط 17 هاشًا بعشر رحلات | src/components/wordpress/WordPressExperience.tsx (main) |
| 10 رحلات (01 بوابة الوصول → 10 مركز عمليات القيادة) · `STUDIO_JOURNEY_COUNT` | src/components/wordpress/WordPressJourneys.ts + WordPressStudio.tsx |
| بيانات حيّة: `queryThemes({ perPage: 6 })` + `queryPlugins({ perPage: 6 })` عبر WordPress.org API (`revalidate 900s`) — المسار يعرض `themes.items`/`plugins.items` و`directoryState = themes.state` | src/app/wordpress/page.tsx + src/lib/wordpress/wordpress-org.ts |
| سجل إصدارات KNOuX للووردبريس فارغ عمدًا (0 theme/plugin/block/starter/باقة) — `src/data/wordpress.ts` | ملف الكود (تعليق صريح) |
| **الواقع الحيّ على الإنتاج** (knoux.store/wordpress?splash=off @1672×941): `h1 "01 ARRIVAL EXPERIENCE"` · scrollHeight 973 · `.site-header` مخفي بواسطة `body:has(.wp-cosmos) .site-header{display:none}` لصالح `WordPressMasthead` (88px) · 0 أخطاء كونسول | probe إنتاج: `D:\Temp\opencode\knoux-live\wp-preserved-probe.json` + `wp-arrival-prod-1672.png` |
| **الستوديو الحيّ** (knoux.store/wordpress#studio): `dialog#studio[open]` يغطي 1672×941 · h1 "01ARRIVAL EXPERIENCE" (تحت الـdialog) · 10 أزرار رحلة في `railList 180×396` عند (1351,297) · 0 أخطاء كونسول | `D:\Temp\opencode\knoux-live\studio-regions.json` + `wp-studio-prod-1672.png` |
| هندسة البوابة المقيسة @1672×941: title (504,114,664×59) · gateway (615,244,442×442) · gateBody (622,244,429×429) · orbit ×2 (555,300,562×268) و(491,303,689×262) · enter (652,698,368×51) · library card (1301,178,291×346) · status card (75,187,286×338) · pillars (366/684/1002, 775, 304×64) · equalizer (97,465,242×38) · features (366,883,940×62) · cardShine ×2 | `D:\Temp\opencode\knoux-live\preserved-geometry.json` |
| هندسة الستوديو المقيسة @1672×941: `studioTitle` (126,79,1420×68) · `wordmark` (126,56) · `toolbar` (126,155,1420×38) · `statusStrip` (126,205,1420×34) · `asideCard` (126,253,250×144) · `railList` (1351,297,180×396) · `cockpit` (392,267,928×680) · `themesPanel` (1102,305,222×526) · `deviceSwitch` (705,888,302×46) · `back` (1357,10,189×44) | `D:\Temp\opencode\knoux-live\studio-regions.json` |
| حركة البوابة الحقيقية: `wpWelcomeDust 30s/36s ease-in-out infinite alternate(-reverse)` (nebula) · `wpEq 1.6s ease-in-out infinite alternate` (equalizer) · `--px/--py` يدير `translate ≤10–12px` · `enter` transition 220ms · `enter i` transition 220ms · `libraryNav a` 180ms · `features a` 180ms · `pillar` 180ms · `.cardShine` تدرج ثابت 118° (بلا حركة حاليًا) · `@media (prefers-reduced-motion: reduce)` يلغي الكل (L1177–1180) | src/components/wordpress/wordpress-welcome.module.css (main) |
| حركة الستوديو الحقيقية: `cockpitSwap 420ms cubic-bezier(.2,.78,.2,1)` · `panelIn 240ms` · `travel 12s linear infinite` · `moveToCenter/moveToEdge 550ms` · `cockpitOrbit 14s linear infinite` · `studioRailOrbit 16s linear infinite` · `prefers-reduced-motion` يلغيها (L226 · L1095 · L1349) | src/components/wordpress/WordPressStudio.module.css (main) |
| **بولش W-201 (8 نقاط)** فوق اللقطة الحقيقية — لا تغيير بنية/محتوى: نبضة gateBody (scale 1→1.03 · 3.2s) · انزياح المدارين مع `--px/--py` · هالة CTA (0→14px · 8%) · cardShine sweep (900ms ثم كل 9s) · توهج بطاقة الحالة · لمعة العنوان (1.4s مرة) · رفع/توهج الأعمدة + hover −2px (العدّاد يبقى 6) · equalizer + drop-shadow لكل عمود + طبقة screen 12% تتنفس 6s | اللوحة W-201 + QEMA من CSS الحقيقي أعلاه |
| **بولش W-202 (8 نقاط)** فوق اللقطة الحقيقية — لا تغيير بنية/محتوى: تنفّس عنوان (4.8s) · توهج+انزياح عنصر السكة النشط · نبض نقطة «متصل» (2.4s) · توهج حافة cockpit عند الدخول · hover بطاقتي المعاينة + fade 320ms لصورة القالب · shimmer أثناء التحديث الفعلي فقط · انزلاق deviceSwitch 260ms + scale .98→1 · hover + focus-visible حلقة 2px ذهبية لزر العودة | اللوحة W-202 + QEMA من CSS الحقيقي أعلاه |
| **فروقات حيّة موثقة (لا تُصلح في التصميم — تُسجَّل):** `.site-header` القانوني مخفي على مسارات /wordpress لصالح `WordPressMasthead`؛ و`body:has(.wp-experience) .knoux-sentinel{display:none}` يخفي الرصيف على البوابة/الستوديو (في WIP root استثناء `pathname === '/wordpress'`) | src/app/wordpress/wordpress-cosmos.css L9/L16 · [data-knoux-sentinel] غير موجود في قياس الإنتاج |
| اللوحات الخلفية الحقيقية: `_assets/wp-arrival-live-1672.png` (1528KB) · `_assets/wp-arrival-live-390.png` (351KB) · `_assets/wp-studio-live-1672.png` (1119KB) | نسخ من `D:\Temp\opencode\knoux-live\wp-arrival-prod-1672.png` · `wp-arrival-prod-390.png` · `wp-studio-prod-1672.png` |
| قياس 390×844 للبوابة: scrollHeight 1069 (>844) · 0 أخطاء كونسول | `wp-preserved-probe.json` |

**المتبقي في محور الووردبريس (NOT_STARTED):** إعادة هيكلة المسارات الفرعية الخمسة الباقية (themes/plugins/blocks/solutions/starter-sites) + لوحة بولش موبايل (390×844) للبوابة/الستوديو.

### 6c-bis) ورشة التركيب — `/wordpress/patterns` (لوحتا A-101 · A-102)

| الحقيقة | المصدر |
| --- | --- |
| العالم 02: `['assembly','02',['/wordpress/patterns'],['The Assembly Workshop','ورشة التركيب','اسمبلی ورکشاپ'],VIOLET]` | src/components/worlds/registry.ts row 54 |
| التعريف: «قطع (blocks) تسبح ثم تلتحم في تخطيط النمط المختار؛ «فكّكه» تعيد كل كتلة باسمها» · الاختيار من WordPress.org API | docs/worlds/PLAN.md §3 6.1 |
| الـAPI: `https://api.wordpress.org/patterns/1.0/?per_page=12&page=1` → 12 نمطًا · `normalisePattern` (title = `title.rendered` · category_slugs · id → slug `pattern-<id>`) · جسد النمط لا يُرسم (تعليق الكود صريح) | src/lib/wordpress/wordpress-org.ts (main) |
| النمط المختار في اللوحتين: **id 1776690** · "Bento grid of climbing gym facts with a day pass tile" · `category_slugs: ["about"]` · **30 كتلة** — التوزيع: `group 14 · paragraph 9 · heading 5 · buttons 1 · button 1` | استجابة API حيّة 2026-12-31 (`D:\Temp\opencode\knoux-live\patterns-12.mjs`) |
| النمط الثاني بنفس الكتل: 1774896 (ur) · 1763363 (cs) · 1758489 (nl) · 1757644 (es) · 1694823 (en) — كلها 30 كتلة/ about · ثم 6 أنماط «Four season produce calendar…» = 47 كتلة · call-to-action,text | نفس الاستجابة |
| `queryPatterns`: `perPage = clamp(perPage ?? 12)` · `state = items.length===0 ? 'empty' : 'ok'` · `totalKnown: false` · صفحة 1 | wordpress-org.ts |
| الواقع الحيّ للإنتاج (knoux.store/wordpress/patterns?splash=off): h1 «الأنماط الدليل.» · H2 "Explore the patterns directory." · 12 بطاقة/صفحة (H3 @y≈809) · 0 أخطاء كونسول · scrollHeight 4874 @1672 · 8468 @390 | `D:\Temp\opencode\knoux-live\wp-subpages-geometry.json` + `wordpress-patterns-1672.png`/`-390.png` |
| أنماط KNOuX المنشورة: **0** — `data/wordpress.ts` فارغ عمدًا + `FirstPartyRail type="block"` (+ `firstPartyCount={0}` في الصفحة) | src/app/wordpress/patterns/page.tsx + src/data/wordpress.ts |
| قرار إعادة الهيكلة: العالم يحمل المشهد (7 بلاطات = التخطيط الملتحم + قطع تسبح + نبضات لحام + «فكّكه») بدل البطاقات النصية وحدها؛ الـSiteHeader القانوني (78px) بدل WordPressMasthead المخفي؛ لوحة «النمط المختار» + قائمة 12 + دوك (سطح مكتب/لوحي/هاتف · فكّكه · أعد التركيب) | اللوحتان A-101/A-102 |

### 6c-ter) معرض القوالب — `/wordpress/themes` (لوحتا T-101 · T-102)

| الحقيقة | المصدر |
| --- | --- |
| API snapshot: `fetchedAt 2026-12-31T11:24:40.425Z` · `total=9227` · `pages=769` · `per_page=12` · 12 نتيجة في الصفحة الأولى | `D:\Temp\opencode\knoux-live\themes-12.json` (WordPress.org Themes API) |
| 01 Inkfold · intellectsight · v1.0.0 · 4 downloads · requires WP 6.6 · rating 0 / 0 ratings; اختير كحالة بدء للوحة لأنه أول عنصر في snapshot — لا يدّعي أنه الاختيار الحالي في الإنتاج | نفس الـsnapshot؛ `screenshot.png?ver=1.0.0` من `ts.w.org` |
| 02 NewsBlogs Narya · alivurun · v1.4.8 · 26 downloads · WP 6.6 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.jpg?ver=1.4.8` |
| 03 LYNO Lite · presents111 · v0.19.7 · 6 downloads · WP 7.1 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=0.19.7` |
| 04 NVS Forge Learning · nvsforge · v1.1.29 · 21 downloads · WP 6.2 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=1.1.29` |
| 05 AT Broadsheet · agethemes · v1.0.0 · 37 downloads · WP 6.6 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.jpg?ver=1.0.0` |
| 06 Devexis Premium MPT · devexis · v3.7.7 · 33 downloads · WP 5.8 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=3.7.7` |
| 07 Craftvyn Lite · technicalspeaks · v1.0.2 · 29 downloads · WP 6.6 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=1.0.2` |
| 08 Eco Nature Lite · wpelemento · v0.0.3 · 57 downloads · WP 5.0 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=0.0.3` |
| 09 Malta Gold · bitbirds · v1.20.10 · 33 downloads · WP 6.3 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=1.20.10` |
| 10 Mine Export Master · 995525477-1 · v1.2.2 · 23 downloads · WP 7.1 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=1.2.2` |
| 11 Courteous Lite · themeshawk · v1.0.3 · 18 downloads · WP 5.8 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=1.0.3` |
| 12 NexusForge · mostafijemon · v1.0.6 · 23 downloads · WP 6.4 · rating 0 / 0 ratings | نفس الـsnapshot؛ `screenshot.png?ver=1.0.6` |
| كل 12 صورة 1200×900 أصلية من `ts.w.org`, منسوخة بلا تعديل إلى `03_public_website/_assets/themes/`; صور المؤلف إلهام/معاينة رسمية وليست مواقع حيّة؛ لوحة الهاتف تعرض 6 من 12 محمّلة وتصرّح بالقصّ للصفحة الأولى | قياس الملفات + اللوحتان T-101/T-102 |
| إجمالي القوالب المنشورة من KNOuX = **0**؛ مصدر أول طرف فارغ/العدد `firstPartyCount` | `src/data/wordpress.ts` + `src/components/wordpress/ExternalMarketplace.tsx` (main) |
| انجراف مخبأ الإنتاج: لقطة `/wordpress/themes` عند probe سابق تعرض `SHOWING 12 OF 9,226` وNewsBlogs Narya كالمختار؛ API snapshot أعلاه أعاد 9,227 واختير Inkfold للحالة التصميمية. ورد أيضًا اختلاف downloads بين لقطة الإنتاج وsnapshot (NewsBlogs: 6 ثم 26). لا ندمج الرقمين ولا نعرض اختيار Inkfold كحقيقة إنتاجية | `D:\Temp\opencode\knoux-live\wp-subpages-geometry.json` + `wordpress-themes-1672.png` مقابل `themes-12.json` المؤرخ |
| قرارات التكوين: WP-01…WP-05 كما في rail الإنتاجي · canonical SiteHeader (78px؛ production WordPressMasthead deviation مسجل §6c) · world-02 violet · desktop 4×3 + لوحة Inkfold · mobile 2×3/6 ظاهرة + حالة عددية · mascot 64×81 عند inline-start؛ لا تداخل (DOM audit آلي للـHTML board) | T-101/T-102 + `audit-themes-1672.json` و`audit-themes-390.json` في `D:\Temp\opencode\` |

### 6c-quater) شبكة الإضافات — `/wordpress/plugins` (لوحتا P-101 · P-102)

| الحقيقة | المصدر |
| --- | --- |
| API snapshot: `fetchedAt 2026-12-31T12:06:20.184Z` · `total=81,124` · `pages=6,761` · `per_page=12` · 12 نتيجة في الصفحة الأولى | `D:\Temp\opencode\knoux-live\plugins-directory-12.json` (WordPress.org Plugins API `action=query_plugins`) |
| Elementor · author Elementor · v4.4.6 · `active_installs=10,000,000` (يعرضه دليل WordPress.org كـ10M+) · raw `rating=90/100` → 4.5/5 · 7,347 ratings · requires WP 6.8 · tested 7.2 · `downloaded=939,691,517` · last updated 2026-12-30 11:40am GMT | نفس الـsnapshot؛ `slug=elementor`, `tags=ai/editor/mcp/page-builder/website-builder` |
| Yoast SEO · Yoast · v29.1 · 10,000,000 active · rating 96→4.8/5 · 27,829 ratings · requires 7.0 · tested 7.2 | نفس الـsnapshot؛ `slug=wordpress-seo` |
| Contact Form 7 · Rock Lobster Inc. · v6.2.7 · 10,000,000 active · rating 80→4.0/5 · 2,197 ratings · requires 7.1 · tested 7.2 | نفس الـsnapshot؛ `slug=contact-form-7` |
| Classic Editor · WordPress.org · v1.7.0 · 8,000,000 active · rating 98→4.9/5 · 1,255 ratings · requires 4.9 · tested 7.0.9 | نفس الـsnapshot؛ `slug=classic-editor` |
| LiteSpeed Cache · LiteSpeed Technologies · v7.9.6 · 7,000,000 active · rating 96→4.8/5 · 2,787 ratings · requires 6.0 · tested 7.2 | نفس الـsnapshot؛ `slug=litespeed-cache` |
| WooCommerce · Automattic · v11.4.2 · 7,000,000 active · rating 90→4.5/5 · 4,844 ratings · requires 7.1 · tested 7.2 | نفس الـsnapshot؛ `slug=woocommerce` |
| Site Kit by Google · Google · v1.194.0 · 5,000,000 active · rating 84→4.2/5 · 1,022 ratings · requires 5.2 · tested 7.2 | نفس الـsnapshot؛ `slug=google-site-kit` |
| Akismet Anti-spam · Automattic · v5.7.2 · 5,000,000 active · rating 94→4.7/5 · 1,187 ratings · requires 5.8 · tested 7.2 | نفس الـsnapshot؛ `slug=akismet` |
| WPForms · Syed Balkhi · v2.0.6 · 5,000,000 active · rating 96→4.8/5 · 14,413 ratings · requires 5.5 · tested 7.2 | نفس الـsnapshot؛ `slug=wpforms-lite` |
| Wordfence Security · Mark Maunder · v9.2.1 · 5,000,000 active · rating 94→4.7/5 · 5,084 ratings · requires 4.7 · tested 7.2 | نفس الـsnapshot؛ `slug=wordfence` |
| All-in-One WP Migration and Backup · ServMask · v7.115 · 4,000,000 active · rating 90→4.5/5 · 7,685 ratings · requires 3.3 · tested 7.2 | نفس الـsnapshot؛ `slug=all-in-one-wp-migration` |
| WP Mail SMTP by WPForms · Syed Balkhi · v4.11.0 · 4,000,000 active · rating 96→4.8/5 · 5,243 ratings · requires 5.5 · tested 7.2 | نفس الـsnapshot؛ `slug=wp-mail-smtp` |
| جميع أيقونات الناشرين الأصلية من `ps.w.org`, كما أعادها `icons['1x']` أو `icons.default`; 12 ملف GIF/PNG/SVG محفوظة في `_assets/plugins/` بلا إعادة رسم | `plugins-directory-12.json` + قياس الملفات + P-101/P-102 |
| كل 12 نتيجة في الشبكة هي إدخالات دليل مستقلة؛ الزخرفة لا تمثل اعتمادًا بين plugin وآخر، ولا تثبيت/فحص أمني/توصية. KNOuX first-party plugins المنشورة = **0** | تصميم اللوحتين + `src/data/wordpress.ts` و`ExternalMarketplace.tsx` (main) |
| هندسة desktop 4×3 بفواصل 16px + لوحة Elementor؛ mobile 2×3 (6 معروض من 12 محمّل)؛ صفر قص/تداخل عناصر مستقلة، 14/14 صورة محمّلة desktop و8/8 mobile حسب DOM audit | P-101/P-102 + `D:\Temp\opencode\audit-plugins-1672.json` و`audit-plugins-390.json` |

## 7) أعطال التدقيق (§7) — أدلة حقيقية

| العيب | الدليل |
| --- | --- |
| Settings@390: أعمدة 332px مكدسة (901+900px) · projectPanel عند top 2113 | D:\Temp\opencode\knoux-build-audit\probe-settings.json |
| Engineering@390: تابات/strap/picker خارج الشاشة (552px) · Platform@390 قصّ 481px · Deployments@390 masthead 400px | D:\Temp\opencode\knoux-build-audit\out\ (151 PNG) + §7 |
| Build@1672: overflowEls مسموح بها ديكور فقط (r3-warp__beam · knoux-stage__nebula · limb) — 0 أخطاء كونسول · hOverflow=false في sweep-results.json | D:\Temp\opencode\knoux-build-audit\sweep-results.json |

## 8) أعداد السجلات — الحالة PENDING-VERIFICATION (تُقرأ من الكود لحظة رسم لوحة كل قسم)

| البند | الحالة |
| --- | --- |
| 7 أنظمة/سبائك (Foundry) | VERIFIED (SOCKET_ANGLES = 7) |
| 18 قالبًا (market/templates) | PENDING-VERIFICATION |
| 20 وكيلًا (agents) | PENDING-VERIFICATION |
| 16 مزودًا (free-ai-universe) | PENDING-VERIFICATION |
| 10 PROVIDERS (ai/providers) / 15 (ai/router) | PENDING-VERIFICATION — DECISIONS D2 |
| Labs: HELD BACK 8 / RESEARCH 2 / CANONICAL 7 | من PLAN.md §3 (6.8) — يُعاد التحقق من السجل وقت تنفيذ عالم /labs |
