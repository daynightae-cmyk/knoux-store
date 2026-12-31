# COVERAGE.md — خريطة تغطية التصميم (Phase 1)

الحالة: `NOT_STARTED · BOARDED (لوحات موجودة، بانتظار مراجعة) · IN_REVIEW · APPROVED · CHANGES_REQUESTED · REDLINE (مستثنى بأمر مالك)`
آخر تحديث: 2026-12-31 — الأساس: `main` @ `614fa948`. **التصميم فقط: لا شيء من هذا مطبَّق في التطبيق.**

## ملخص المحاور

| المحور | الحالة | اللوحات |
| --- | --- | --- |
| 00_foundations | BOARDED (جزئي — لوحة رئيسية) | foundations--master |
| 01_mascot | BOARDED (6 من 7) | identity-sheet · state-machine · expression-sheet · presence-map · safe-zones · copy-sheet — ناقص: motion-sheet |
| 02_homepage | NOT_STARTED | — (تحت الهيدر + الفوتر — الهيدر/السبلاش/البداية خط أحمر) |
| 03_public_website | BOARDED (جزئي — محور ووردبريس) | Living City W-101/W-102 (مرجع) · بولش البوابة+الستوديو W-201/W-202 · Theme Explorer T-101/T-102 · ورشة التركيب A-101/A-102 · Plugin Intelligence P-101/P-102 · المتبقي: blocks/solutions/starter-sites · products/[slug] · web · creative · solutions · growth(+5) · labs · about · work · contact+composer |
| 04_foundry | BOARDED (3 — desktop · mobile · ledger-open) | Foundry 2.0: `/products` 1672×941 · 390×844 · حالة الدرج مفتوح · المتبقي: EN LTR · `?system=<slug>` deep-link · reduced-motion/fallback |
| 05_build_core (D1) | NOT_STARTED | 12 مسار + حلول P0/P1 (§7) |
| 06_market (D2) | NOT_STARTED | 6 + market/templates/[slug] |
| 07_ai_providers (D3) | NOT_STARTED | ai · arena · control · models · providers · router · senshial · usage · free-ai-universe · providers |
| 08_agents (D4) | NOT_STARTED | agents · studio · workflows · agents/[slug] |
| 09_proof_lab (D5) | NOT_STARTED | proof-lab · new · runs · runs/[id] (+ قرار DECISIONS D1) |
| 10_command | NOT_STARTED | command + 13 |
| 11_store | NOT_STARTED | store (+admin) |
| 12_signal | NOT_STARTED | signal + 10 |
| 13_support_accounts | NOT_STARTED | engineering · vpn(+releases) · support · legal · docs · proof-lab عام · account · login · register · forgot · update-password |
| 06_design_system | NOT_STARTED | Component Library · Responsive/RTL Matrix · Sign-off Sheet |

## اللوحات الموجودة فعلًا (DESIGNED — بانتظار مراجعة المالك)

### 00_foundations
| ID | اللوحة | الحالة |
| --- | --- | --- |
| F-001 | `foundations--master--1672x941--ar--default` — tokens · typography · spacing/R3 · EdgeSmoke/elevation · motion/truth states | DESIGNED |

**المتبقي في المحور 00 (لاحقًا ضمن 06_design_system):** Gradient Library · Iconography · Buttons · Inputs/Selects · Navigation · Cards · Panels · Drawers · Modals · Empty/Error/Loading · Motion/Reduced-motion language.

### 01_mascot (الشكل خط أحمر ❄️)
| ID | اللوحة | الحالة |
| --- | --- | --- |
| M-004 | `mascot--identity-sheet--1672x941--ar--default` | DESIGNED |
| M-002 | `mascot--state-machine--1672x941--ar--default` | DESIGNED |
| M-005 | `mascot--expression-sheet--1672x941--ar--default` | DESIGNED |
| M-001 | `mascot--presence-map--1672x941--ar--default` | DESIGNED |
| M-006 | `mascot--safe-zones--390x844--ar--default` — مصحّحة: الرصيف 64×81 في **inline-start** (يمين RTL) = نفس قاعدة presence-map والواقع المقاس | DESIGNED |
| M-003 | `mascot--copy-sheet--1672x941--ar--default` | DESIGNED |
| — | motion-sheet (Idle/Listening/Thinking/Writing/Flying/Success/Error/Recovery + reduced-motion) | NOT_STARTED |
| — | لقطة الرصيف الحقيقي داخل build عبر MascotRuntime (إثبات بصري) | NOT_STARTED |

### 04_foundry — The Foundry 2.0 (`/products`)
| ID | اللوحة | الحالة |
| --- | --- | --- |
| F-101 | `products--foundry-2.0--1672x941--ar--default` — مشهد FoundryFallback الحقيقي (pour=1) + 7 سبائك بأسمائها/أكوادها + لوحة تفاصيل SW-01 + دوك الصب كامل داخل 941 + زر السجل فوق الطية + رصيف الروبوت الذهبي | DESIGNED |
| F-102 | `products--foundry-2.0--390x844--ar--default` — نفس التكوين بمقاس 390: كل شيء داخل 844 بلا قصّ، الرصيف لا يغطي أي عنصر تفاعلي | DESIGNED |
| F-103 | `products--foundry-2.0--1672x941--ar--ledger-open` — الدرج مفتوح: 16 صفًا حقيقيًا من `softwareLedgerRows()` (9 منشور من 16) | DESIGNED |
| — | `/products/[slug]` (صفحة النظام) · EN LTR · `?system=<slug>` deep-link · reduced-motion/fallback | NOT_STARTED |

### 03_public_website — WordPress (D7 owner 2026-12-31: البوابة + الستوديو محفوظان — بولش فقط؛ إعادة الهيكلة لباقي الصفحات)

| ID | اللوحة | الحالة |
| --- | --- | --- |
| W-101 | `wordpress--living-city--1672x941--ar--default` — المدينة الحية: 6 قوالب (مبانٍ) + 6 إضافات (شبكة كهرباء) + 0 إصدارات KNOuX (أرض البناء) + دوك الأحياء | DESIGNED — مرجع تصميمي/بيانات للمحور (ليس بديلًا للبوابة المحفوظة) |
| W-102 | `wordpress--living-city--390x844--ar--default` — نسخة الموبايل: كل شيء داخل 844 · الرصيف 64×81 inline-start خارج قائمة الإضافات | DESIGNED — مرجع |
| W-201 | `wordpress--arrival-polish--1672x941--ar--motion` — **البوابة المحفوظة**: 8 نقاط موشن/ضوء فوق لقطة الإنتاج الحقيقية | DESIGNED (بولش فقط) |
| W-202 | `wordpress--studio-polish--1672x941--ar--motion` — **الستوديو المحفوظ** (dialog[open]): 8 نقاط موشن/ضوء فوق لقطة الإنتاج | DESIGNED (بولش فقط) |
| A-101 | `wordpress--patterns-assembly--1672x941--ar--default` — **ورشة التركيب** (عالم 02): النمط 1776690 ملتحمًا (7 بلاطات من 30 كتلة: group 14 · paragraph 9 · heading 5 · buttons 1 · button 1) + 12 نمطًا محمّلًا + 0 أنماط KNOuX | DESIGNED (إعادة هيكلة) |
| A-102 | `wordpress--patterns-assembly--390x844--ar--default` — ورشة التركيب موبايل: مشهد 7 بلاطات مضغوط + بطاقة النمط + 5 من 12 + دوك | DESIGNED (إعادة هيكلة) |
| T-101 | `wordpress--themes-explorer--1672x941--ar--default` — 12 لقطة مؤلف رسمية 1200×900 من WordPress.org، شبكة 4×3 + لوحة Inkfold المختار؛ قيم API مؤرخة، 0 قالب KNOuX، header + WP rail + أرقام الصفحات | DESIGNED (إعادة هيكلة) |
| T-102 | `wordpress--themes-explorer--390x844--ar--default` — بطاقة القالب المختار + فلاتر موبايل + شبكة 2×3 تعرض 6 من 12 بوضوح؛ الحقيقة 0 قالب KNOuX؛ الرصيف/التميمة بلا تداخل | DESIGNED (إعادة هيكلة) |
| P-101 | `wordpress--plugins-intelligence--1672x941--ar--default` — 12 وحدة حقيقية بأيقونات الناشر الرسمية؛ installs/rating/version/WP compatibility من API snapshot + تفاصيل Elementor (90/100 raw rating، 939,691,517 downloads) + 0 إضافة KNOuX؛ شبكة discovery وليست dependency graph | DESIGNED (إعادة هيكلة) |
| P-102 | `wordpress--plugins-intelligence--390x844--ar--default` — اختيار Elementor + شبكة 2×3 بأرقام وتوافق كل وحدة؛ 6 من 12 محمّلة مكتوبة بوضوح؛ الرصيف بلا تداخل | DESIGNED (إعادة هيكلة) |
| — | لوحة بولش الموبايل للبوابة/الستوديو (390×844) — اللقطة المرجعية `_assets/wp-arrival-live-390.png` جاهزة | NOT_STARTED |
| — | إعادة هيكلة `/wordpress/blocks` · `/solutions` · `/starter-sites` | NOT_STARTED |

## خطوط حمراء — REDLINE (مستثناة بالكامل)

| العنصر | القرار |
| --- | --- |
| Splash (KnouxIntroV3) | كما هو حرفيًا — تحسين Skip فقط (DECISIONS D5) بلا تغيير الشكل |
| SiteHeader | كما هو — يظهر في كل لوحة غير متغيّرًا |
| الرئيسية `/` + الفوتر | مستثناة بالكامل — أي تعديل يحتاج أمر مالك منفصل |
| شكل التميمة (KnouxMascot 600×760) | كما هو — التصميم = Presence / States / Copy فقط |
| WordPress Studio الداخلي + المصادقة/الأمان/RLS/APIs | تُصمَّم الصفحات فقط بلا تغيير عقود |

## المسارات المستهدفة (تُوسَّع لوحةً لوحةً — الحالة الآن NOT_STARTED)

### Public (02/03)
`/` (تحت الهيدر فقط) · `/products` · `/products/[slug]` · `/wordpress` · `/wordpress/themes` · `/wordpress/plugins` · `/wordpress/patterns` · `/wordpress/blocks` · `/wordpress/solutions` · `/wordpress/starter-sites` · `/web` · `/creative` · `/solutions` · `/growth` · `/growth/content` · `/growth/google-ads` · `/growth/meta-ads` · `/growth/seo` · `/growth/social` · `/labs` · `/about` · `/work` · `/contact`

### Build (05–09)
D1: `/build` · `/build/hub` · `/build/engineering` · `/build/apps` · `/build/platform` · `/build/pipeline` · `/build/services` · `/build/deployments` · `/build/settings` · `/build/docs` · `/build/terminal` · `/build/powershell`
D2: `/build/market` · `catalog` · `library` · `remix` · `skills` · `studio` · `templates/[slug]`
D3: `/build/ai` · `arena` · `control` · `models` · `providers` · `router` · `senshial` · `usage` · `/build/free-ai-universe` · `/build/providers`
D4: `/build/agents` · `studio` · `workflows` · `[slug]`
D5: `/build/proof-lab` · `new` · `runs` · `runs/[id]`

### Command / Store / Signal (10–12)
`/command` + analytics · automations · campaigns · clients · communities · connections · creative · google · intelligence · leads · reports · settings · social
`/store` (+ `/store/admin`)
`/signal` + 10 مسارات فرعية

### Support / Accounts (13)
`/engineering` · `/software/kx-private-vpn` (+ releases) · `/support/kx-private-vpn` · `/legal/...` · `/docs/kx-private-vpn` · `/proof-lab` (العام) · `/account` · `/login` · `/register` · `/forgot-password` · `/update-password`

## حلول أعطال التدقيق (§7) — تُغطى عند لوحات Build

| Pri | العيب المؤكد | المسار | اللوحة المطلوبة | الحالة |
| --- | --- | --- | --- | --- |
| P0 | تداخل Current project فوق التفضيلات (.columns 289px × أبناء 602/842) | /build/settings | settings 390 + 1672 | NOT_STARTED |
| P0 | تكسر 390: تابات + strap + picker خارج الشاشة (552px) | /build/engineering | engineering 390 | NOT_STARTED |
| P0 | قصّ كروت Model Routing/Deployments + `<a>` 481px@390 | /build/platform | platform × 3 مقاسات | NOT_STARTED |
| P0 | قصّ masthead عند 400px@390 | /build/deployments | deployments 390 | NOT_STARTED |
| P1 | قصّ شرائح آخر كارت | /build/agents/workflows | workflows 1672 | NOT_STARTED |
| P1 | Settings إنجليزية بالكامل في AR + إنجليزي مخلوط بـ7 مسارات | عدة | سياسة لغة t() | NOT_STARTED |
| P1 | صفحة الوكيل عربي hardcoded حتى في EN | /build/agents/[slug] | EN حقيقية | NOT_STARTED |
| OPEN | Proof Lab بلا Build sidebar | /build/proof-lab* | DECISIONS D1 | OPEN |
| P2 | Providers 10 vs Router 15 | ai/providers · ai/router | DECISIONS D2 | OPEN |
| P2 | ازدواج /build/providers و /build/ai/providers | — | DECISIONS D3 | OPEN |
| P2 | 11 CSS عالمي + 49 module + مكونات ضخمة | build-wide | Blocks/Modules | NOT_STARTED |
| P2 | accessibility.spec يغطي /build فقط | build-wide | A11y كل شاشة | NOT_STARTED |
| P3 | Splash لا يتخطى من أول ضغطة | /build | Skip أوضح | OPEN (D5) |
