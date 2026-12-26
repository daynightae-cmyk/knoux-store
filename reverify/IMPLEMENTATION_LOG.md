# KNOuX Build — سجل التنفيذ (IMPLEMENTATION_LOG)

> آخر تحديث: 2026-12-23 (بتوقيت الجهاز) · المستودع: `K:\Knoux Projects\KNOuX Store\Base` · الفرع: `main` المحلي.

## 1. حالة المستودع (Preflight §9.1)

| البند | القيمة |
|---|---|
| `HEAD` | `e77e8f76982d7d688556ae5d93fd9be4fc8747ad` |
| `origin/main` | `4df88577deab5ab06529b60a9a1fb99643bfd15a` |
| ahead / behind | `76 / 4` |
| شجرة العمل (porcelain) | تعديلات §6.6 + Hub A4 + `project-adapter.ts` غير ملتزمة (تُلتزم بمسارات صريحة بعد إغلاق الفحوص) |
| `git stash list` | فارغة |
| `.next` | مجلد عادي (`d----`، ليس Junction) |
| خادم المعاينة | `http://127.0.0.1:3342` — node PID 3512 (Next dev، `NEXT_DIST_DIR=.next-dev`) |
| دليل الـ Preflight الكامل | `reverify/preflight.txt` |

## 2. الالتزامات على `main` (هذه الجلسة وما قبلها)

| SHA | الوصف | الحالة |
|---|---|---|
| `f8bcdb94` | `feat(identity): install The Living Identity V3 splash (owner 0.0.8)` | ✅ مُغلَق — `reverify/splash/` |
| `7045d802` | `feat(colors): integrate owner nine-color system (0.1) with cyan retirement` | ✅ مُغلَق — `reverify/colors/` (متبقي مخالفة واحدة موثقة `#1c1a24` مقفلة باختبار تصميم) |
| `e77e8f76` | `fix(build): mascot dock safe zone for assistant launcher at mid widths` | ✅ `audit-r3` PASS (0 مخالفات × 16) — `reverify/visual-audit-resume/` |
| (قادم) | Hub A4 + فصل `readWorkspaceFacts` + تسريع snapshot + §6.6 | 🟡 جاهز للالتزام بعد إغلاق lint/الزحف الكامل |

## 3. خطة المراحل (العقد `02_AGENT_PROMPT.md` §8)

| المرحلة | الحالة | الدليل |
|---|---|---|
| S — مقدمة V3 «The Living Identity» | ✅ PASS (9/9 + قبول 10) | `reverify/splash/` |
| 0.1 — نظام الألوان الموحد | ✅ PASS (مخالفة موثقة واحدة) | `reverify/colors/` |
| 0 — إيقاف النزيف + توحيد بصري (P0) | 🟡 قيد التنفيذ — A4 مُنفّذ ومُتحقق؛ 6.5/6.6 منفّذان؛ تبقى 6.2 RTL وC1 لبقية المسارات + الزحف الكامل | `reverify/after-phase0/` |
| 1 — توحيد الأنظمة وصدق البيانات (P1) | ⏳ لم تبدأ | — |
| 2 — التميز البصري والمنافسة (P2/P3) | ⏳ لم تبدأ | — |

## 4. Baseline — المرحلة 0 (مكتمل — لا يُستبدل)

| القياس | الملف | الحالة |
|---|---|---|
| Preflight | `reverify/preflight.txt` | ✅ محفوظ |
| API probe — 53 فحصًا | `reverify/before/api-probe.json` + `api-probe.log` | ✅ EXIT=0 |
| Interaction probe — 12 حالة | `reverify/before/interaction-probe.json` + `interaction-probe.log` | ✅ EXIT=0 — 10/12 OK (الفشلان محدّدات قديمة: `[data-region="hub"]` و`#dev-sidebar`) |
| Crawl — 57 سجلًا (37 ديسكتوب + 20 موبايل) | `reverify/before/crawl-results.json` + `reverify/shots/before/` | ✅ EXIT=0 — `DONE routes=57` |

### ملاحظات Baseline المؤكدة (API)
- `/api/build/ai/selection` و `/api/build/ai/routing-mode` → **404 HTML** (عقود قديمة).
- `/api/build/project` → 200 في **23.7s** (بارد) — حزمة الإقلاع الثقيلة (مُصلحة لاحقًا — انظر §8).
- `POST /api/build/ai/router` → 200 (نموذج `nvidia/nemotron-3-ultra-550b-a55b`).
- حمايات المصادقة تعمل: `proof-lab/state` 401، `provider-os` 401، `bridge/status` 401، `verify` 403، `exec` 400 task-not-allowlisted.
- `/api/build/git` HEAD = `e77e8f76`، dirty=true.

## 5. A4 — `/build/hub` غرفة القيادة (مُنفّذ + مُتحقق)

### 5.1 الملفات
| الملف | الحجم | الحالة |
|---|---|---|
| `src/app/build/hub/page.tsx` | 1,716 B | جديد (Server Component + `pageMetadata('غرفة القيادة', …, '/build/hub')` + `registryIntegrity`) |
| `src/components/build/sections/BuildHub.tsx` | 29,153 B | جديد (Client Component؛ props: `templates, integrity, productCount, productNames, agentNames`) |
| `src/components/build/sections/build-hub.module.css` | 27,803 B | جديد (توكنات فقط + logical CSS + حجز ممر الماسكوت) |

### 5.2 ما نُفّذ (عقد A4 §7.1)
1. **تبويبات حقيقية** (نظرة عامة / المنصات / القوالب) بـ `role=tablist/tab` + `aria-selected` + أسهم كيبورد (RTL: ArrowLeft ينتقل) — تعمل ديسكتوب وموبايل وتغيّر المحتوى فعليًا.
2. **10 بطاقات**: 4 stats («منتجات KNOuX المسجّلة 7»، «المشروع الحالي»، «التشغيل»، «آخر نشاط») + 4 platform cards + قوالب بشبكة responsive.
3. **Pager 6/صفحة** لشبكة القوالب فقط: «قوالب المكتبة (6 من 18)» + «صفحة 1 من 3» + سابق/تالي يعملان (تغيّر العناوين الستة فعليًا).
4. **بطاقة «كتالوج المزوّدين»** من `/api/build/environment` (fetch مستقل): «15 مزوّدًا · 4 مهيّؤون · 1 يعمل الآن (NVIDIA NIM)» + حالات loading/error/retry.
5. **بطاقة سلامة السجل**: «46 سجلًا (18 قالبًا + 20 وكيلًا + 8 workflows) — 0 مفقود» مع tooltip للمصدر.
6. **«منتجات KNOuX المسجّلة» = 7** من `src/data/software.ts`؛ «المشروع الحالي» قيمة + رابط فتح؛ «التشغيل» حالة + «افتح الإعدادات لربط runtime»؛ «آخر نشاط» يبدأ «لا نشاط مسجّل في هذه الجلسة» ثم يسجل `Project loaded: …` عند جهوزية snapshot.
7. **فن حقيقي**: هيرو nebula `/creative/build-v3-nebula.webp` (`alt=""` + mask + `scaleX(-1)`) وصور القوالب الحقيقية 900×900 webp من `templateAsset`.
8. **CTA «ابدأ بناءً» → `/build/pipeline`**.
9. **C1**: لا تمرير داخلي ولا `overflow:hidden` قاص؛ حجز ممر الماسكوت `padding-inline-end:168px` على `.hub` من 641px وأعلى (الماسكوت 160px ديسكتوب / 72px ≤640px)، وموبايل صفوف مضغوطة بـ `align-content:start`.

### 5.3 أدلة القياس (كلها محفوظة)
| الفحص | النتيجة | الدليل |
|---|---|---|
| `GET /build/hub?splash=off` | 200، len 125,669، markers: `data-region="hub"`, `data-kx-hub`, `data-tab=`, `#hub-hero-title` | `reverify/after-phase0/crawl-hub.log` |
| قيم الحقائق بعد الفصل (readyMs ≈ 5,115ms بارد) | tiles: «7 منتجات»، «knoux-digital-headquarters»، «يعمل — هذا النشر»، «آخر نشاط Project loaded…»؛ chips: المشروع/التشغيل/المحوّل «Read-only local checkout»/Git «main @ e77e8f7»؛ provider: «15 مزوّدًا · 4 مهيّؤون · 1 يعمل الآن (NVIDIA NIM)»؛ integrity: «46 سجلًا… — 0 مفقود» | `D:\Temp\opencode\hub-verify\report2.json` |
| ديسكتوب 1672×941 (3 تبويبات) | clipped=0 · tiny=0 · scrollers=0 · broken=0 · hOverflow=false · vOverflow=false · dock-overlaps=0 · consoleErrors=0 | `D:\Temp\opencode\hub-verify\sweep.json` + لقطات `final-1672-*.png` |
| مسح 11 viewport (1672/1440/1366/1280/1100/1024/768/720/600/390/360) | كلها أصفار بعد إصلاح breakpoint الماسكوت (641px)؛ الإصلاح: 720×800 كان فيه تداخل بطاقتي قوالب مع الـ dock | `hub-verify/sweep.json` + `hub-check-final.cjs` output + لقطات `final-*.png` |
| كيبورد | ArrowLeft على tablist ينقل التحديد إلى «02 المنصات» | `report2.json → kbd` |
| Pager | يبدّل 6 عناوين + «صفحة 2 من 3» | `report2.json → pager` |
| `node reverify/scripts-after/crawl.mjs --only=build-hub` | EXIT=0 — desktop 200/load 1,911ms/errs=0/clip=0؛ mobile 200/4,334ms/errs=0/clip=0 | `reverify/after-phase0/crawl-hub.log` + `crawl-results.json` |
| `node reverify/scripts-after/interaction-probe.mjs` | EXIT=0 — **12/12 OK** (hub 4,930ms، portal-links 2,721ms) | `reverify/after-phase0/interaction-probe.{json,log}` |
| ملاحظة مُصلحة | أول زحف سجّل `/api/build/environment` كـ `net::ERR_ABORTED` (StrictMode remount + AbortController)؛ أُزيل الـ abort وأُبقي على حراسة `active` — يُعاد الزحف للتأكيد | `BuildHub.tsx` (useEffect) |

## 6. §6.5 الأداء — فصل الحقائق وتسريع snapshot

### 6.1 فصل `readWorkspaceFacts` (`KnouxBuildWorkspace.tsx`)
- `environment` و`git` يُطبَّقان فور وصولهما (قياسات حية: 110ms / 685ms) بدل انتظار `Promise.all` مع `project`.
- snapshot المشروع وحده يحدد `status/ready`؛ عند فشله يُعاد تطبيق environment بعد `facts/unavailable`.
- `access/set` بعد اكتمال `Promise.all` كالمعتاد.

### 6.2 تسريع `/api/build/project` (`src/lib/build/project-adapter.ts`)
| البند | قبل | بعد |
|---|---|---|
| زمن الاستجابة | **32,266ms** (baseline) | **~5.2–6.5s** أول طلب (dev recompile) · **55ms** ضمن TTL (15s single-flight) |
| snapshot files | كانت تمتلئ بـ `knoux-store/node_modules` (9,311 ملفًا) | **4,363 ملفًا** بلا node_modules ولا nested repo |
| الإصلاح 1 | — | `node_modules` في `ANY_DEPTH_SKIP` + `walk` يتخطى أي مجلد يحوي `.git` عند `depth>0` |
| الإصلاح 2 | — | قراءة import-edges بـ `mapWithLimit(files, MEASURE_CONCURRENCY, …)` بدل التسلسل |
| محتوى snapshot | — | routes=73 · apiRoutes=5 · tests=137 · nodes=832 · edges=947 · name=`knoux-digital-headquarters` |

- أدلة: `D:\Temp\opencode\api-time.cjs`/`api-time2.cjs`/`prof-snapshot.cjs` + `hub-verify/report2.json → apiWarm/apiAfterTtl`.
- ملاحظة: snapshot يشمل `qa/`/`references/`/`reverify/`/`docs/` — مراجعة cap/استثناءات لاحقًا في 6.5 (OPEN).

## 7. §6.6 سياسة 401/403 — إزالة ضجيج console بلا إضعاف أمان

- `BuildSession.tsx` + `src/lib/build/session.ts`: حالة جلسة مُثبتة من السيرفر (`authenticated`, `operator`) تُمرر لكل مكوّنات Build عبر `BuildSessionProvider`.
- `bridge/status` و`provider-os` لا يُطلبان إلا عند `authenticated` (Terminal/PowerShell/ProjectLauncher/ProviderStage).
- `verify` لا يُطلب آليًا إذا `verificationRunner.enabled===false` أو ليس operator (Pipeline/Engineering/CoreSurfaces/TestSurface).
- Proof Lab يمرر `authenticated` ولا يطلب `proof-lab/state` للزائر.
- **إصلاح lint لاحق:** `react-hooks/set-state-in-effect` (7 أخطاء) عولجت بنمط الحالة المشتقة (derived state) بدل setState داخل effect — السلوك نفسه بلا طلبات محكوم عليها بالفشل.

## 8. سجل الأوامر (exit codes — المرحلة 0 بعد الإصلاح)

| الأمر | Exit | الدليل |
|---|---|---|
| `node reverify/scripts/api-probe.mjs` (baseline) | 0 | `reverify/before/api-probe.json` |
| `node reverify/scripts/crawl.mjs --only=build-hub` (after) | 0 | `reverify/after-phase0/crawl-hub.log` |
| `node reverify/scripts-after/interaction-probe.mjs` (after) | 0 — 12/12 OK | `reverify/after-phase0/interaction-probe.log` |
| `npm run typecheck` | 0 | `reverify/after-phase0/typecheck.log` |
| `npm run lint` | 1 → مُصلحة (7 أخطاء `set-state-in-effect`) → إعادة تشغيل جارية | `reverify/after-phase0/lint.log` |
| `npm run audit:logical-css` | 0 — PASS (105 stylesheets) | `reverify/after-phase0/audit-logical-css.log` |
| `npm run audit:colors` | 0 — PASS (490 ملفًا) | `reverify/after-phase0/audit-colors.log` |
| `npm run audit:css-integrity` | 0 — PASS (68 مستندًا) | `reverify/after-phase0/audit-css-integrity.log` |

## 9. البنود المفتوحة (OPEN)

1. **color-audit residual** — `src/lib/universePalette.ts:27: off-palette #1c1a24` (مقفلة رياضياً باختبار `tests/design-tokens.test.mjs` — تحتاج قرار مالك أو استثناء موثق في العقد). `npm run audit:colors` نفسه PASS.
2. **C1 المتبقي** — `/build/agents` (41/21 قص + scroller + 170 خطًا صغيرًا min 8.5)، `/build/market` (15/12 + Hydration)، `/build/market-catalog` (18)، `/build/apps` (13/2 + 2 scrollers)، `/build/market-template` (5)، `/build/platform` (3/3)، وبقية المسارات (~15).
3. **6.2 RTL/الترجمة** — `R3Shell`، `workspace-facts.ts`، `<Ltr>`، `ROLE_LABELS`، `#workspace`، A2/A3.
4. **الزحف الكامل بعد الإصلاح** إلى `reverify/after-phase0/` + `audit-r3` (`$env:BASE_URL='http://127.0.0.1:3342'; node qa/visual-parity/audit-r3.mjs reverify/after-phase0`).
5. **`/api/build/ai/selection|routing-mode` 404** — إزالة المستدعيات (K1.3).
6. **دمج `origin/main`** — محلي متقدم 76/متأخر 4؛ لم يُدفع أي شيء إلى remote (التسليم محلي حسب العقد §8).
7. **`/build/proof-lab/runs/[id]`** غير مختبر (يتطلب جلسة) — NOT VERIFIED؛ `/runs` و`/new` يحوّلان للزائر كما هو متوقع (BLOCKED).

## 10. ملفات Baseline (نسخ معدّلة الإخراج فقط)

- `reverify/scripts/crawl.mjs` ← من `KNOUX_Build_Local_Audit_2026-12-22/scripts/crawl.mjs` (REPO→Base، SHOTS→`reverify/shots/before`، EVID→`reverify/before`)
- `reverify/scripts/api-probe.mjs` ← (OUT→`reverify/before/api-probe.json`)
- `reverify/scripts/interaction-probe.mjs` ← (REPO→Base، ROOT→`reverify`، SHOTS→`reverify/shots/before/settled`، EVID→`reverify/before`)
- `reverify/scripts-after/{crawl,interaction-probe}.mjs` ← نفس السكربتات بإخراج `reverify/after-phase0/` (SHOTS→`after-phase0/shots`، EVID→`after-phase0`)
- نسخة baseline محفوظة: `reverify/baseline-before/{before,shots-before}/` (134 لقطة + 6 JSON/log)

---
## 2026-12-23 (continued) — Agents zone E1–E4 closed + committed

- Commit local main: `6e4c5c26` — feat(build): phase0 agents zone E1-E4 + hub surfaces + lint fixes
  (33 files, +3776/−581; explicit paths only; next-env.d.ts / tsconfig.json excluded).
- Evidence: `reverify/after-phase0/AGENTS-E1-E4.md` + `agents-geo.json` (14 viewports,
  clipped=0/tiny=0/scrollers=0/overlaps=0/errs=[]) + `agents-surfaces-{1672,390}.json`
  (20/20 profiles HTTP 200, clipped=0 official metric, snake_case=0, consoleErrors=0, bad=0).
- Copy-JSON verified directly: state=ready, label=«تم النسخ», clipboard JSON len 1684.
- Mobile BODY excess (17px) is the shell's documented phantom line-box
  (visual-r3.css:10,333-338 lock; official crawl excludes HTML/BODY). No live content clipped.
- Remaining Phase 0 work (not yet done): F1–F6 market routes, apps/platform/services/engineering
  routes, §6.2 RTL sweep, full 57-route recrawl, npm test, audit:colors/assets/controls,
  NEXT_DIST_DIR=.next-verify build, audit-r3.
- local main is 77 commits ahead of origin/main (delivery is local per owner; no push).


## 2026-12-24 — Mascot interactivity + KNOuX Skills + Connection desk

- `933ce56f` feat(mascot): touch-reactive Living Sentinel — tap=pat, double-tap=tease, pointer gaze (--kx-look-x/y), thinking puffs during writing, suggestions derived only from live failures, cheer pose; reduced-motion fully stopped; mascot-state tests 18/18.
- `566dfe52` feat(skills+connect): KNOuX Skills marketplace (6 exclusive sealed skill packs, schema+generator+catalog, /build/market/skills + masthead tab; seals=18 cards=6 steps=25) and the reference connection desk (provider rail mono marks, fact grid, key path, honest not-metered readouts; rail=10 facts=6 keySteps=4).
- Evidence: typecheck EXIT=0, eslint clean, audit:colors PASS 494 files, audit:logical-css PASS 105 sheets, FAU tests 19/19, console errors=0. Shots: skills-v1.png, fau-v4-connect.png, fau-v4-*.png.
