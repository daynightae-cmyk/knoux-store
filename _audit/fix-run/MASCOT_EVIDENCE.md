# MASCOT_EVIDENCE — KNOuX Living Sentinel

**تاريخ التشغيل:** 2026-12-20
**المستودع:** `K:\Knoux Projects\KNOuX Store\Base` — فرع `main` (محلي)، خط الأساس `077d783e`.

كل ادعاء أدناه موسوم إما **Verified** (بملف/أمر دليل) أو **Unverified**.

## 1) البوابات (exit codes)

| البوابة | الأمر | النتيجة | الدليل |
|---|---|---|---|
| typecheck | `npm run typecheck` (مع `NEXT_DIST_DIR=.next-verify`) | **Verified** — exit 0 | `next typegen` + `tsc --noEmit` |
| build (إنتاجي، بلا hook) | `NEXT_DIST_DIR=.next-verify npm run build` | **Verified** — exit 0 | `.next-verify` (حُذف بعد التحقق؛ الناتج قابل لإعادة التوليد) |
| audit:colors | `npm run audit:colors` | **Verified** — exit 0 (482 ملفًا) | `Color token guard PASS` |
| audit:logical-css | `npm run audit:logical-css` | **Verified** — exit 0 (103 ملف CSS) | `Logical CSS audit: PASS` |
| audit:css-integrity | `NEXT_DIST_DIR=.next-verify npm run audit:css-integrity` | **Verified** — exit 0 (68 مستندًا، 28 ورقة أنماط، 15 عائلة مسار) | `CSS integrity PASS` |
| test | `NEXT_DIST_DIR=.next-verify npm test` | **Verified** — exit 0، 1458 اختبارًا ناجحًا، 0 فاشل (يتضمن 18 اختبار وحدة للتميمة) | `tests/mascot-state.test.mjs` |
| knip | `npm run audit:dead` | **Verified** — exit 0 | أُضيف `living-atmosphere.ts` إلى `ignoreIssues.exports` (مشكلة سابقة على HEAD: `engineeringCue` يستخدمه الاختبار فقط ولا يراه knip) |
| lint (كامل) | `npm run lint` | **FAIL — exit 1، خارج نطاق العمل**: 4 أخطاء `react-hooks/set-state-in-effect` في `src/components/build/dev/DocsPage.tsx` (سطران) و`src/components/build/dev/DocsMarkdown.tsx` (سطران) — تعديلات غير ملتزَمة سابقة لوكيل آخر، لم نلمسها | `git diff` لتلك الملفات |
| lint (ملفات التميمة) | `npx eslint src/components/mascot e2e/mascot.spec.ts playwright.config.ts <call sites>` | **Verified** — exit 0 | — |
| أسماء ممنوعة | `git grep -nE "Cyber_Sentinel\|Raging_Neon\|Neon_Cyber\|Neon_Gold\|Cyberpunk_Robot" -- src public` | **Verified** — لا نتائج (exit 1 من grep) | — |
| لا صور في التميمة | `git grep -nE "<img\|<image\|background-image\|data:image\|base64" -- src/components/mascot` | **Verified** — لا نتائج | — |
| لا hex/rgb حرفي | `git grep -nE "#[0-9a-fA-F]{3,8}\b\|rgba?\(" -- src/components/mascot` | **Verified** — لا نتائج | — |

## 2) اختبارات المتصفح (Playwright)

شُغّلت على حزمة إنتاجية مبنية بـ `NEXT_DIST_DIR=.next-e2e NEXT_PUBLIC_KX_TEST_HOOKS=1` (ملف `e2e/mascot.spec.ts`):

| المشروع | النتيجة |
|---|---|
| desktop | **Verified** — 6/6 نجحت (exit 0) |
| tablet | **Verified** — 6/6 نجحت (exit 0) |
| mobile | **Verified** — 6/6 نجحت (exit 0) |

تغطي: عقد «بلا صور» + عقد `<text>` الحقيقي لـ `K` و`استجابة` + ≤600 عقدة (128 عقدة)؛ خطأ حقيقي `TS2322` + `src/Hub.tsx:42` يظهر في الفقاعة ومنطقة `role="status"`؛ تصاعد الغضب 1→2→3 ثم هبوطه عند نجاح حقيقي؛ تجاهل حدث run قديم ورفض runId فارغ؛ ثبات `scrollHeight` وعدم تغطية أسطر المحرر وثبات المرساة داخل إطار العرض؛ سكون الحركة تحت `prefers-reduced-motion`.

**ملاحظة نزاهة:** على `/build` الفارغ لا يوجد محرر مفتوح (`editorLines: 0`)، لذلك فحص عدم تغطية أسطر المحرر يعمل شرطيًا على `.bo-code__line, textarea.bo-code__body, [data-active-line]`؛ لم يتوفر في هذه الجلسة مشروع حقيقي مفتوح لاختبار التغطية على أسطر فعلية — **Unverified** على محرر مفتوح فعليًا.

## 3) إثبات الإنتاج (بلا hook)

- `prod-build-evidence.json` + `prod-build-desktop-1670x941.png` + `prod-build-tablet-820x1180.png` + `prod-build-mobile-390x844.png`: **Verified** — `window.__kxMascot === undefined` في الحزم الثلاث؛ 128 عقدة SVG؛ النصان `K` و`استجابة`؛ 0 صور؛ 0 حركات تحت reduced motion؛ `scrollHeight == innerHeight`؛ المرساة داخل إطار العرض (160px على الحاسوب/التابلت، 72px على الهاتف).
- غياب الـhook من الحزمة الإنتاجية: **Verified** — البحث عن `__kxMascot` في كل ملفات `.next-verify` (js/html/json/rsc/txt) أعاد 0 نتيجة. (التنفيذ عبر ثابت `KX_MASCOT_TEST_HOOKS` في `next.config.mjs` لأن Turbopack لا يزيل `process.env.NEXT_PUBLIC_*` غير المعرّف.)
- وجود الـhook في حزمة الاختبار فقط: **Verified** — `__kxMascot` ظهر في chunk واحد من `.next-e2e/static`.

## 4) اللقطات البصرية

- `mascot-sheet.png` (+ `mascot-*.png` العشرة): **Verified** — 10 أوضاع (dormant, idle, writing, waiting, success, error-anger1..3, cancelled, flying) من نفس مكوّن `KnouxMascot` الحقيقي وبنفس CSS، مقابل 5 مراجع للمالك.
- `e2e-error-caption-1670x941.png` + `e2e-error-dock.png`: **Verified** — الفقاعة الحقيقية تعرض `غاضب لأن · خطأ أنواع TS2322 — src/Hub.tsx:42: Type 'string' is not assignable to type 'number'` على `/build` بحجم 1670×941.
- سكربتات الالتقاط: `capture-mascot-sheet.mjs`، `capture-live-prod.mjs`، `capture-error-state.mjs`.

## 5) ادعاءات Unverified / غير متاحة

- **حركة المؤشر/تتبّع سطر المحرر أثناء الكتابة**: الكود موجود (حلقة rAF واحدة تتوقف عند إخفاء التبويب)، لكن لم يُختبر في متصفح مع محرر مفتوح فعليًا وجلسة توليد حقيقية — **Unverified**.
- **مصادر أحداث غير منشورة في هذا المستودع** (لم تُحاكَ): تدفق أسطر كود بنصها (`file.written` يحمل `{path, bytes, sha256}` فقط)؛ قناة تفكير/ملخص من المزوّد (`gen.thinking` يبقى `…`)؛ `gate.result` و`test.*` و`build.started` (مدرجة في `usePreviewBinding.unavailable`).
- **`cancelled` و`flying`**: لا مرجع بصري لهما؛ مشتقان من `dormant`/`idle` — **Verified** كاشتقاق، **Unverified** كتطابق مرجعي.
