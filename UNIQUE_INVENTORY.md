# UNIQUE_INVENTORY — VISUAL_R4 §0.5.ب (حصاد الفريد ودمجه)

- Timestamp: 2026-12-17 (run 1)
- Repo: `K:/Knoux Projects/KNOuX Store/Base` · remote `https://github.com/daynightae-cmyk/knoux-store.git`
- Branch: `main` · HEAD `e49371d85412a32156ca1cc9741b987d674af4c6` · origin/main `35aa1806705968bcd47edc9a90c9735aaa08ab7e`
- Ancestry: `git merge-base --is-ancestor origin/main HEAD` → exit 0 (origin/main is an ancestor of HEAD). Local main is 6 commits ahead.
- Stashes: **none** (`git stash list` empty). Worktrees: only the canonical checkout.

## A. الحالة المتسخة (working tree) — 39 modified + 59 untracked

### Modified (39 files) — **مملوك للمهمة (وحدة ألوان R4 قيد التقدم)**
`next-env.d.ts`, `tsconfig.json`, `src/app/globals.css` + 36 CSS/CSS-module files under
`src/components/build/**`. المحتوى: إدخال «warm/cool rhythm» موحّد (`--warm-1..5`, `--warm-ink`)
مشتقة بـ`color-mix` من `--brand` و`--gold` — وهي بالضبط وحدة §5 (الألوان: وتيرة واحدة) من وثيقة
VISUAL_R4. Scripts الدفعيمود موجودة وغير متعقبة: `qa/visual-parity/warm-codemod.mjs`,
`qa/visual-parity/warm-rhythm.mjs`. **القرار: تُحفظ كوحدة عمل جارية وتُلتزم بعد السكواش (خطوة 7 من §1) — لا تُهمَل.**
`next-env.d.ts` و`tsconfig.json`: يولَّدان من `next typegen` / أدوات — يُراجَع الـdiff قبل الالتزام (§1.5).

### Untracked — تصنيف
| البند | التصنيف | القرار |
|---|---|---|
| `.append-fix.mjs`, `.rewrite-tail.mjs` (root) | مخلفات سكربتات جلسات سابقة | تُنقل إلى `qa/scripts-archive/` (محفوظة، ليست في git) |
| `KNOuX_VISUAL_R2_changes.zip`, `KNOuX_VISUAL_R3_changes.zip` | أرشيف تغييرات | §1.3: لا ZIP في git → تُنقل إلى `qa/archive/` |
| `qa/visual-parity/_*.mjs` (~40 سكربت قياس) | أدوات QA | تبقى — `qa/` مغطى بتجاهلات جزئية؛ يُراجع `.gitignore` في خطوة التنظيف |
| `qa/visual-parity/r2-*/ r3-*/ r4-warm/ warm-rhythm*/` (لقطات) | أدلة بصرية | تبقى كأدلة (لا تُحذف — §2 «يبقى آخر قبل/بعد» يُقيَّد) |
| `qa/visual-parity/r4-platform-scan.mjs` | أداة المسح الجديدة (§0.5.أ) | تبقى؛ تُلتزم مع مستندات الرصد |
| `.measure-*.mjs`, `.trace-*.mjs` (~60 ملف root) | مخلفات قياس سابقة | **غير مثبتة الملكية** → تُنقل إلى `qa/scripts-archive/` بلا حذف |

## B. الفروع المحلية (23) — القرار لكل فرع

| الفرع | HEAD | الفحص | القرار |
|---|---|---|---|
| `backup/main-pre-squash-2026-12-17` | 5c8d795 | رأس R2؛ الوثيقة تمنع حذفه قبل التحقق من النشر النهائي | **محفوظ — لا يُمس** |
| `ci/providers-catalog-reconcile` | 9a92d8c | docs(ops) run 9 فقط | محفوظ للمراجعة |
| `deliver/r2-repair-integration` | abebbf3 | ركن R2 قديم؛ origin ما زال يحمل 70b5b1f | محفوظ للمراجعة |
| `feat/build-living-signature` | 4f269b3 | محتوى «orbit router milestone 1» موجود في main (`ProviderStage`, `UniversalProviderEngine`, provider-stage/orbit CSS) | **موجود في الرأس الحالي** — محفوظ كسجل |
| `feat/build-preview-workspace` | 1eb5268 | إصلاح model picker sheet؛ الفرع على origin بنفس SHA | محفوظ للمراجعة |
| `feat/engineering-golden-redesign` | 0b09543 | [behind 3]؛ redesign ذهبي — أثره في `feat/market-agents-data` | محفوظ للمراجعة |
| `feat/free-ai-universe-isolated` | 025a114 | FAU موجود في main (صفحة + docs/free-ai-universe + API) | محفوظ للمراجعة |
| `feat/knoux-signature-transition-performance` | 0c7449e | **Verified**: `KNOUXSignatureTransition.tsx`, `KNOUXParticleWordmark.tsx`, `signature-transition.ts`, test موجودون في main | **موجود** |
| `feat/market-agents-data` | a0b30ca | golden orbital redesign | محفوظ للمراجعة |
| `feat/market-agents-integration` | 655d5cb | [behind 1] | محفوظ للمراجعة |
| `feat/proof-lab-auth-dashboard` | 457de90 | اختبار ترقيم Proof Lab؛ `e2e/proof-lab-sidebar-fit.spec.ts` في main | محفوظ للمراجعة |
| `fix/auth-callback-public-origin` | bfb3b21 | Node 24 pin موجود في main (`engines: 24.x`) | **موجود** |
| `fix/build-visual-parity` | 5000dd8 | «living KNOUX wordmark» موجود في main (`KnouxLivingSignature.tsx`) | **موجود** |
| `integration/knoux-main` | e9d489c | 6 commits/8 new files — `e2e/signature-transition.spec.ts`, `WordPressJourneys.ts` كلها في main | **موجود** |
| `integration/knoux-main-linear` | 4dfa8da | نفس مجموعة الملفات + wordpress fixes | محفوظ للمراجعة |
| `integration/main-reconciliation` | 229eeb9 | docs(ops) فقط | محفوظ للمراجعة |
| `integration/studio-v2-base` | d61a109 | فرع ضخم (157 commits)؛ خطوط `knoux-doc-*.ttf` **Verified موجودة في main**؛ الباقي docs/QA artifacts | محفوظ للمراجعة (سجل تاريخي) |
| `integration/knoux-store-unique-work-recovery` | 371f734 | 0 commits خارج main | **موجود** |
| `recover/catalog-on-main` | 8c4bbdd | ops run 9: «e67c3d3 proven integrated, tree gated» | **موجود** (حسب السجل) |
| `recovery/local-main-tree` | cdad541 | يحتفظ بـ`KnouxWordmark.tsx` + module.css. في main يوجد الـCSS **يتيمًا بلا TSX** | **مهم**: الـCSS اليتيم مرشح تنظيف §2 بعد تحقق knip؛ الفرع يحفظ الزوج الكامل |
| `recovery/software-universe-bafc4ba` | bafc4ba | موسوم صراحة «WIP NOT READY» | **محفوظ — لا يُمس** |
| `main` (الحالي) | e49371d | 6 commits ahead — عمل R3/R4 جارٍ | موضوع السكواش §1 |

## C. الفروع البعيدة الأخرى
`docs/closure-*` (7)، `dependabot/*` (9)، `fix/rail-seam-overflow`، `fix/build-sidebar-14-destinations-fit-20261212`،
`fix/e2e-transport-binding-and-closure`، `pr/191`، `wip/providers-catalog-hero`، `feat/living-knoux-hero`
(0 commits خارج main — **موجود**)، `docs/security-policy-2026-12-13` (SECURITY.md في main — **موجود**).
القرار: كلها refs تاريخية/تسليم — **لا تُحذف أيًّا منها** (§1: النسخة التي لم يُحسم أمرها لا تُحذف).

## D. الخلاصة
- **لا ميزة فريدة صالحة غير موجودة في الرأس الحالي** بعد الفحص العيني (signature transition، particle wordmark،
  living signature، fonts، provider orbit engine، FAU surface، auth origin fix — كلها Verified موجودة).
- الاستثناء الوحيد المفتوح: `recovery/local-main-tree` يحفظ `KnouxWordmark.tsx` الذي fُصل عن CSS له — يُحسم في وحدة التنظيف.
- **كل العمل الفريد محفوظ**: الفروع لا تُحذف، الـstashes لا توجد أصلًا، الملفات المتسخة مملوكة لوحدة ألوان R4 الجارية.

---

## E. Run 2 — 2026-12-17 (إعادة الفحص قبل السكواش)

- **الحالة الحية:** `main == origin/main == 35aa1806` ‏(‏`rev-list --left-right --count` = 0/0). worktree وحيد، **لا stashes**.
- **الفهرس:** شجرته مطابقة تمامًا لـ`e49371d` (رأس PR #224 والفرع البعيد `r4/consolidate-visual-r3`) — ‏`git diff --cached e49371d` = **صفر ملفات**. أي أن عمل الدمج (6 commits) محفوظ في ثلاثة أماكن: الفرع البعيد، وسم الأمان `safety/main-pre-squash-r4-e49371d`، والفهرس الحالي.
- **غير المرحّل:** 38 ملفًا (وحدة warm/cool rhythm §5 — D-04/D-21) + ملفات R4 غير المتعقبة (الوثائق الأربع، `PLATFORM_SCAN.md` الجديد، أدوات المسح، مخلفات المسابر — D-17/D-18).
- **القرار لكل بند (شرط بدء §1):** كل فروع الجرد أعلاه بقيت «محفوظ/موجود/للمراجعة» دون تغيير؛ لم يُكتشف عمل فريد جديد في هذه الجلسة؛ لا بند بلا قرار.
- **CI على شجرة الدمج:** ‏«Lint, types, build, tests, coverage, audit» pass ‏(4m25s) على `e49371d` ضمن PR #224، مع CodeQL وSonarCloud وV4 visual matrix وbridge وMCP كلها pass؛ جوبات Browser كانت cancelled ثم أُعيد تشغيلها (D-14).