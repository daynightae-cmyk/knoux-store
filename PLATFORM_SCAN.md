# PLATFORM_SCAN — VISUAL_R4 §0.5.أ (مسح المنصة كاملة)

- **التاريخ:** 2026-12-17
- **المستودع:** `K:/Knoux Projects/KNOuX Store/Base` · الفرع `main` · الرأس عند المسح `35aa180` (شجرة الفهرس المطابقة لـ`e49371d`)
- **المنصة الممسوحة:** `http://localhost:4323/` — `next dev` من الجذر القانوني نفسه (قرار D-02). المنفذان 3000 و3203 لم يلمسا.
- **الأداة:** `qa/visual-parity/r4-platform-scan.mjs` (Playwright/Chromium، read-only — لا نقر على إجراءات حذف/نشر/صرف).
- **الدليل:** `qa/visual-parity/r4-scan/_results.jsonl` — **174 سجلًا = 87 مسارًا × 2 مقاسات** (desktop ‏1672×941، mobile ‏390×844)، بلا نقص ولا تكرار. اللقطات: `r4-scan/desktop_<route>.png` و`mobile_<route>.png` (محليًا — `*.png` خارج git طبقًا لـ§1.3).
- **اكتشاف المسارات:** قائمة الـ87 مسارًا مأخوذة من جرد app router الكامل في الأداة (ليست من السايدبار فقط)، وتغطي مسارات Command وSignal وBuild وWordPress وStore والموقع العام وصفحات المصادقة.

## النتيجة الإجمالية (Verified — ملف القياس `_results.jsonl`)

| المحور | النتيجة |
|---|---|
| حالة HTTP | **174/174 = 200** — لا صفحة تسقط |
| روابط ميتة (href=`#`/فارغ) | **0** |
| فيض عناصر (overflowers) | **0** |
| أخطاء console | **24** — كلها 401/403 من API محمية بدون جلسة (أدناه) |
| طلبات فاشلة | **38** — كلها `net::ERR_ABORTED` على مسارات API مصادَرة/محجوبة، لا 5xx فعلي |
| تحويلات مشروعة | قانونية: `/proof-lab→/build/proof-lab`، `/build/ai→/build/providers`، `/build/ai/providers→/build/providers` — بوابة مصادقة: `/account→/login`، `/build/proof-lab/{new,runs}→/proof-lab?sign-in=1&next=…` |
| نصوص <12px | **desktop 2866 / mobile 2622** عينة عبر 87 مسارًا — مخالفة نظامية لـ§4/§13 (الطابور أدناه) |
| تمرير المستند | 112/174 سجلًا — يُقيَّم بعد تصنيف الأسطح (قرار D-16) |

## تصنيف الأسطح للـscroll (قرار D-16)

- **أسطح تطبيق (يلزمها zero-scroll):** `/command/*`، `/build/*`، `/signal/*` (شاشات التطبيق)، `/store/admin`، صفحات المصادقة (`/login`، `/register`، `/forgot-password`، `/account`).
- **صفحات تسويق/سينما (التمرير جزء من التصميم — قواعد المالك 3 و4 في AGENTS.md: الحفاظ على اللوحة الكونية والسينما):** `/`، `/about`، `/products`، `/work`، `/web`، `/wordpress/*`، `/store` (عام)، `/solutions`، `/growth`، `/engineering` (عام)، `/creative`، `/labs`، `/contact`، `/docs/*`، `/legal/*`، `/software/*`، `/support/*`، `/signal` (صفحة منتج).
- النتيجة: أسطح Build خالية من تمرير الصفحة **ما عدا** `/build/platform` (1.2×/1.8×). بقية المخالفات في جدول الطابور.

## سجل الصفحات (87 مسارًا)

| # | المسار | HTTP | ميتة/فيض | Console | طلبات منقطعة | scroll ‏D/M | ‏<12px ‏D/M | ملاحظة |
|---|---|---|---|---|---|---|---|---|
| 1 | `/` | 200/200 | — | — | — | 10.7× / 11.7× | 90 / 95 | — |
| 2 | `/about` | 200/200 | — | — | — | 7.0× / 8.0× | 61 / 46 | — |
| 3 | `/account` | 200/200 | — | — | — | 2.2× / 2.7× | 28 / 19 | تحويل إلى `/login` (بوابة مصادقة) |
| 4 | `/command` | 200/200 | — | — | — | 1.9× / 4.0× | 13 / 13 | — |
| 5 | `/command/analytics` | 200/200 | — | — | — | 1.9× / 4.0× | 5 / 5 | — |
| 6 | `/command/automations` | 200/200 | — | — | — | 2.1× / 4.3× | 6 / 5 | — |
| 7 | `/command/campaigns` | 200/200 | — | — | — | 3.0× / 8.1× | 87 / 86 | — |
| 8 | `/command/clients` | 200/200 | — | — | — | 2.2× / 4.8× | 3 / 2 | — |
| 9 | `/command/communities` | 200/200 | — | — | — | 2.7× / 7.1× | 8 / 7 | — |
| 10 | `/command/connections` | 200/200 | — | — | — | 5.3× / 11.7× | 15 / 14 | — |
| 11 | `/command/creative` | 200/200 | — | — | — | 2.2× / 5.3× | 3 / 2 | — |
| 12 | `/command/google` | 200/200 | — | — | — | 1.6× / 4.1× | 3 / 2 | — |
| 13 | `/command/intelligence` | 200/200 | — | — | — | 4.1× / 8.2× | 3 / 2 | — |
| 14 | `/command/leads` | 200/200 | — | — | — | 1.6× / 3.3× | 5 / 4 | — |
| 15 | `/command/reports` | 200/200 | — | — | — | 1.8× / 3.9× | 3 / 2 | — |
| 16 | `/command/settings` | 200/200 | — | — | — | 2.2× / 5.4× | 3 / 2 | — |
| 17 | `/command/social` | 200/200 | — | — | — | 4.5× / 9.6× | 56 / 55 | — |
| 18 | `/contact` | 200/200 | — | — | — | 3.3× / 4.6× | 50 / 45 | — |
| 19 | `/creative` | 200/200 | — | — | — | 10.8× / 14.8× | 29 / 24 | — |
| 20 | `/docs/kx-private-vpn` | 200/200 | — | — | — | 3.8× / 5.0× | 29 / 29 | — |
| 21 | `/engineering` | 200/200 | — | — | — | 12.6× / 22.7× | 40 / 28 | — |
| 22 | `/forgot-password` | 200/200 | — | — | — | 2.2× / 2.5× | 23 / 16 | — |
| 23 | `/growth` | 200/200 | — | — | — | 10.2× / 16.0× | 55 / 44 | — |
| 24 | `/labs` | 200/200 | — | — | — | 4.3× / 4.9× | 39 / 34 | — |
| 25 | `/legal/kx-private-vpn/privacy` | 200/200 | — | — | — | 4.1× / 5.7× | 29 / 29 | — |
| 26 | `/login` | 200/200 | — | — | — | 2.2× / 2.7× | 28 / 19 | — |
| 27 | `/products` | 200/200 | — | — | — | 12.0× / 17.9× | 228 / 227 | — |
| 28 | `/proof-lab` | 200/200 | — | — | — | 1.0× / 1.0× | 31 / 32 | تحويل إلى `/build/proof-lab` (تحويل مسارات قانوني) |
| 29 | `/register` | 200/200 | — | — | — | 2.4× / 2.8× | 28 / 19 | — |
| 30 | `/signal` | 200/200 | — | — | — | 2.6× / 2.9× | 17 / 12 | — |
| 31 | `/signal/business` | 200/200 | — | — | — | 2.2× / 2.5× | 23 / 18 | — |
| 32 | `/signal/claim` | 200/200 | — | — | — | 2.2× / 2.7× | 26 / 21 | — |
| 33 | `/signal/lookup` | 200/200 | — | — | — | 2.4× / 2.8× | 17 / 12 | — |
| 34 | `/signal/my-number` | 200/200 | — | — | — | 2.2× / 2.5× | 27 / 22 | — |
| 35 | `/signal/my-number/activity` | 200/200 | — | — | — | 2.2× / 2.5× | 23 / 18 | — |
| 36 | `/signal/my-number/labels` | 200/200 | — | — | — | 2.2× / 2.5× | 23 / 18 | — |
| 37 | `/signal/my-number/privacy` | 200/200 | — | — | — | 2.2× / 2.5× | 23 / 18 | — |
| 38 | `/signal/my-number/reputation` | 200/200 | — | — | — | 2.2× / 2.7× | 27 / 22 | — |
| 39 | `/signal/settings` | 200/200 | — | — | — | 2.2× / 2.5× | 23 / 18 | — |
| 40 | `/signal/watchlist` | 200/200 | — | — | — | 2.3× / 2.8× | 22 / 17 | — |
| 41 | `/software/kx-private-vpn` | 200/200 | — | — | — | 4.4× / 6.9× | 41 / 41 | — |
| 42 | `/software/kx-private-vpn/releases` | 200/200 | — | — | — | 3.7× / 4.6× | 29 / 29 | — |
| 43 | `/solutions` | 200/200 | — | — | — | 4.6× / 6.1× | 50 / 43 | — |
| 44 | `/store` | 200/200 | — | — | — | 2.0× / 2.5× | 20 / 15 | — |
| 45 | `/store/admin` | 200/200 | — | 403 | — | 1.2× / 1.6× | 17 / 12 | — |
| 46 | `/support/kx-private-vpn` | 200/200 | — | — | — | 3.4× / 4.6× | 29 / 29 | — |
| 47 | `/web` | 200/200 | — | — | — | 8.5× / 10.3× | 82 / 71 | — |
| 48 | `/wordpress` | 200/200 | — | — | — | 1.0× / 1.3× | 22 / 21 | — |
| 49 | `/wordpress/blocks` | 200/200 | — | — | — | 4.5× / 6.2× | 32 / 29 | — |
| 50 | `/wordpress/patterns` | 200/200 | — | — | — | 4.9× / 9.9× | 110 / 107 | — |
| 51 | `/wordpress/plugins` | 200/200 | — | — | — | 5.4× / 8.0× | 171 / 168 | — |
| 52 | `/wordpress/solutions` | 200/200 | — | — | — | 6.5× / 8.0× | 38 / 23 | — |
| 53 | `/wordpress/starter-sites` | 200/200 | — | — | — | 4.1× / 4.9× | 30 / 27 | — |
| 54 | `/wordpress/themes` | 200/200 | — | — | — | 4.6× / 10.5× | 78 / 75 | — |
| 55 | `/work` | 200/200 | — | — | — | 6.1× / 9.1× | 100 / 95 | — |
| 56 | `/build` | 200/200 | — | — | `/api/build/ai/models` `/api/build/ai/providers` `/api/build/ai/models` `/api/build/ai/providers` | 1.0× / 1.0× | 0 / 0 | — |
| 57 | `/build/agents` | 200/200 | — | — | — | 1.0× / 1.0× | 199 / 198 | — |
| 58 | `/build/agents/studio` | 200/200 | — | — | — | 1.0× / 1.0× | 59 / 58 | — |
| 59 | `/build/agents/workflows` | 200/200 | — | — | — | 1.0× / 1.0× | 187 / 186 | — |
| 60 | `/build/ai` | 200/200 | — | 401 | `/api/build/provider-os` `/api/build/provider-os` | 1.0× / 1.0× | 1 / 0 | تحويل إلى `/build/providers` (بوابة مصادقة) |
| 61 | `/build/ai/arena` | 200/200 | — | — | `/api/build/ai/models` `/api/build/ai/providers` `/api/build/ai/models` `/api/build/ai/providers` | 1.0× / 1.0× | 1 / 0 | — |
| 62 | `/build/ai/control` | 200/200 | — | — | `/api/build/ai/models` `/api/build/ai/providers` `/api/build/ai/models` `/api/build/ai/providers` | 1.0× / 1.0× | 1 / 0 | — |
| 63 | `/build/ai/models` | 200/200 | — | — | `/api/build/ai/models` `/api/build/ai/models` | 1.0× / 1.0× | 1 / 0 | — |
| 64 | `/build/ai/providers` | 200/200 | — | 401 | `/api/build/provider-os` `/api/build/provider-os` | 1.0× / 1.0× | 1 / 0 | تحويل إلى `/build/providers` (بوابة مصادقة) |
| 65 | `/build/ai/router` | 200/200 | — | — | `/api/build/ai/providers` `/api/build/ai/providers` | 1.0× / 1.0× | 1 / 0 | — |
| 66 | `/build/ai/senshial` | 200/200 | — | — | — | 1.0× / 1.0× | 1 / 0 | — |
| 67 | `/build/ai/usage` | 200/200 | — | — | `/api/build/ai/usage` `/api/build/ai/usage` | 1.0× / 1.0× | 1 / 0 | — |
| 68 | `/build/apps` | 200/200 | — | — | — | 1.0× / 1.0× | 1 / 0 | — |
| 69 | `/build/deployments` | 200/200 | — | — | — | 1.0× / 1.0× | 1 / 0 | — |
| 70 | `/build/docs` | 200/200 | — | — | `/api/build/file` `/api/build/file` | 1.0× / 1.0× | 1 / 0 | — |
| 71 | `/build/engineering` | 200/200 | — | — | `/api/build/context` `/api/build/ai/models` `/api/build/ai/providers` `/api/build/context` `/api/build/ai/models` `/api/build/ai/providers` | 1.0× / 1.0× | 2 / 1 | — |
| 72 | `/build/free-ai-universe` | 200/200 | — | 401 | — | 1.0× / 1.0× | 1 / 0 | — |
| 73 | `/build/market` | 200/200 | — | — | — | 1.0× / 1.0× | 27 / 26 | — |
| 74 | `/build/market/catalog` | 200/200 | — | — | — | 1.0× / 1.0× | 66 / 65 | — |
| 75 | `/build/market/library` | 200/200 | — | — | — | 1.0× / 1.0× | 33 / 32 | — |
| 76 | `/build/market/remix` | 200/200 | — | — | — | 1.0× / 1.0× | 67 / 66 | — |
| 77 | `/build/market/studio` | 200/200 | — | — | — | 1.0× / 1.0× | 48 / 47 | — |
| 78 | `/build/pipeline` | 200/200 | — | 403 | — | 1.0× / 1.0× | 1 / 0 | — |
| 79 | `/build/platform` | 200/200 | — | — | — | 1.2× / 1.8× | 2 / 1 | — |
| 80 | `/build/powershell` | 200/200 | — | 401 | `/api/sentinel/catalog` `/api/sentinel/catalog` | 1.0× / 1.0× | 1 / 0 | — |
| 81 | `/build/proof-lab` | 200/200 | — | — | `/api/sentinel/catalog` `/api/sentinel/catalog` | 1.0× / 1.0× | 31 / 32 | — |
| 82 | `/build/proof-lab/new` | 200/200 | — | — | — | 1.0× / 1.1× | 13 / 11 | تحويل إلى `/proof-lab?sign-in=1&next=%2Fbuild%2Fproof-lab%2Fnew` (بوابة مصادقة) |
| 83 | `/build/proof-lab/runs` | 200/200 | — | — | — | 1.0× / 1.1× | 13 / 11 | تحويل إلى `/proof-lab?sign-in=1&next=%2Fbuild%2Fproof-lab%2Fruns` (بوابة مصادقة) |
| 84 | `/build/providers` | 200/200 | — | 401 | `/api/build/provider-os` `/api/build/provider-os` | 1.0× / 1.0× | 1 / 0 | — |
| 85 | `/build/services` | 200/200 | — | — | — | 1.0× / 1.0× | 1 / 0 | — |
| 86 | `/build/settings` | 200/200 | — | — | — | 1.0× / 1.0× | 1 / 0 | — |
| 87 | `/build/terminal` | 200/200 | — | 401 | — | 1.0× / 1.0× | 1 / 0 | — |

## طابور الأعطال (§0.5.أ.5 — كل عطل غير مذكور في §3 يُضاف حسب الخطورة)

### P0 — يقفل الوحدة المعنية
1. **FAU 401** (`/build/free-ai-universe` + `/api/build/ai/*`): وحدة §9 قائمة أصلًا؛ المسح يؤكد أن السطح يرفع 401 بدون جلسة والطلب `ERR_ABORTED`. **الوحدة: §9.**
2. **403 على `/store/admin` و`/build/pipeline`** (×8 سجلات): ليس مجرد غياب جلسة — 403 Forbidden من الخادم؛ يحتاج تحقيق أصل (API/صلاحيات). **الوحدة: §3 (عطل قاتل جديد).**

### P1 — مخالفة معايير القبول (§4/§13)
3. **نصوص <12px نظاميًا**: أنماط متكررة عبر المنصة: ‏8px `r`، 10px `K`، 9.5px «استيقظ» (Wordmark تسويقي)، 11px شرائح Command (‏"OPEN"، "Budget")، 9.5px "Documents" (هيكل Build)، 10.5px مسار تنقل Proof Lab، 6.6px "STORE" (mobile `/build/engineering`)، 0px "KNOuX" (mobile WordPress — يُرجح أنه نص مخفي مخصص لقارئ الشاشة sr-only، يُتحقق). **الوحدة: §4–5 (الألوان والتركيب) مع §13.**
4. **scroll في أسطح التطبيق**: `/command/*` (‏1.6×–11.7× desktop، حتى 11.7× mobile)، `/signal/*` (‏2.2×–2.9×)، المصادقة (‏2.2×–2.8× desktop)، `/build/platform` (‏1.2×/1.8×)، `/store/admin` (‏1.2×/1.6×)، وصفحة تسجيل الدخول المحوَّلة إليها `/build/proof-lab/{new,runs}` على mobile (‏1.1× — فيض 61px). **الوحدة: §3 + §6 (قوالب Bento).**
5. **جلبة 401/403 في console**: استمارات/طلبات تُطلق قبل تحقق الجلسة — تُكتم أو تُدار بحالة "يلزم تسجيل دخول" صادقة. **الوحدة: §3.**

### P2 — ملاحظات للتحقق
6. `ERR_ABORTED` على `/api/build/ai/{models,providers,usage}`، `/api/build/provider-os`، `/api/sentinel/catalog`، `/api/build/{context,file}`: يُرجح أنها إلغاءات عمدية عند بوابة المصادقة/التنقل — يتحقق في §3/§9 (لا 5xx في أي حالة).
7. **بيانات fixture معلَّمة بأمانة**: `/command/campaigns` تعرض "DEMO / FIXTURE · NOT PUBLISHED" — ممارسة صحيحة تُحافظ عليها؛ أي بيانات غير معلَّمة تُحصى عند الطبقة التفاعلية.

## ما لم تغطه الطبقة الآلية (Unverified — طابور تفاعلي)

- **أزرار بلا وظيفة**: فحص المستمعات لم يُنتج حقلًا في سجل المسح؛ يحتاج طبقة تفاعلية (نقر آمنة) — يُنفذ مع وحدات §3 فصاعدًا.
- **تبويبات/Popover/حالات (فارغة، تحميل، خطأ) بالعربية والإنجليزية**: المسح التقط الحالة الافتراضية فقط; الجولات التفاعلية الكاملة تُدمج في حلقة كل وحدة (§0: لقطات 8 أحجام).
- **البيانات الوهمية غير المعلَّمة**: تتطلب مراجعة محتوى لكل صفحة.

**الخلاصة:** لا عطل قاتل جديد غير مدرج في §3 غير:‏ 403 ‏store/admin وpipeline ‏(P0-2). كل الأعطال الأخرى هي موسعات للأبواب الموجودة في §3–§9. لا عمل يُحذف ولا يُنشر بناءً على هذا المسح.
