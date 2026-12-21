# CLEANUP_LOG — سجل التنظيف (§2)

القاعدة المنفَّذة: `git clean -nd` استعراضي أولًا، كل عنصر يُسجَّل بالسبب، النقل مفضّل عن الحذف.

## 2026-12-17 — run 1 (تنظيف ما قبل السكواش)

| العنصر | الفعل | السبب |
|---|---|---|
| `KNOuX_VISUAL_R2_changes.zip`, `KNOuX_VISUAL_R3_changes.zip` | نقل → `qa/archive/` | §1.3: لا ZIP في git؛ النقل يحفظ الأرشيف |
| `.measure-*.mjs` (~55)، `.trace-*.mjs` (~6)، `.append-fix.mjs`, `.rewrite-tail.mjs`, `.measure-ab.mjs` | نقل → `qa/scripts-archive/` | مخلفات سكربتات قياس/جلسات سابقة في جذر المستودع؛ غير مثبتة الملكية → نقل لا حذف |
| `src/components/build/dev/knoux-wordmark.module.css` | **مرشح** — يُحذف بعد تحقق knip | يتيم (D-09)؛ الزوج محفوظ في فرع `recovery/local-main-tree` |
| `.next/` القديمة | لا تُلمس الآن | قد يستخدمها سيرفرات `next start` القائمة (4311–4331) |
| `tsconfig.tsbuildinfo` | يُترك | مولَّد ومتابعة الـincremental build |

## 2026-12-17 — run 2 (بعد commit السكواش `bd4e11f`، ضمن وحدات §1.7)

`git clean -nd` استعراضيًا: **10 بنود — لا حذف بينها**؛ 8 منها تُعقب في commit هذا الصف (الوثائق + أدوات QA + دليل المسح)، والاثنان الباقان (`qa/archive/`، `qa/scripts-archive/`) يُغطيان بقواعد تجاه جديدة:

| العنصر | الفعل | السبب |
|---|---|---|
| الوثائق الخمس في الجذر (`BLOCKERS_R4.md`، `CLEANUP_LOG.md`، `DECISIONS_R4.md`، `PLATFORM_SCAN.md`، `UNIQUE_INVENTORY.md`) | تُعقب | مخرجات R4 الإلزامية (§0/§13) |
| `qa/visual-parity/r4-platform-scan.mjs`، `warm-codemod.mjs`، `warm-rhythm.mjs` | تُعقب | أدوات مسماة مرتبطة بـD-17/D-21 |
| `qa/visual-parity/r4-scan/_results.json` + `_results.jsonl` | يُعقبان | دليل قياس `PLATFORM_SCAN.md` (174 سجلًا) |
| 41 ملف مسبار `qa/visual-parity/_*` غير متعقب | **نقل** → `qa/scripts-archive/qa-visual-parity-scratch/` | D-18/D-25: نقل لا حذف؛ المتعقبان `_rtl4.mjs` و`_textovl.mjs` لم يلمسا |
| `qa/archive/*.zip` (‏13.9MB + 4.0MB) | تُركت محليًا + قاعدة تجاه | §1.3: لا ZIP في git |
| 17 مجلد تشغيل audit خام (‏`r2-*`، `r3-after/before/final/pass2..5/production/verify`، `r4-warm`، `warm-rhythm*`) | قواعد `.gitignore` جديدة (D-17) | قابلة للتوليد من سكربتاتها؛ الأدلة المتعقبة (`r3-pass6`، `r3-region-parity.json`، `region-maps/`، `warp-frames/`) لم تُمس |
| `.next-r4merge/` | يُترك محليًا | بناء بوابة التحقق (D-24)؛ `tests/site.test.mjs` يحتاجه عبر `NEXT_DIST_DIR`؛ `.next` الخاص بـdev على 4323 لم يلمس |
| `git clean -ndx` (‏2714 بندًا متجاهلًا) | **لا تنظيف** | لقطات وأدلة محلية وقابلة للتوليد؛ الحذف غير المحسوم ممنوع (§2) |