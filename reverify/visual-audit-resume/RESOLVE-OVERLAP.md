# تقرير حل التداخل البصري — Mascot Dock × Assistant Launcher

**التاريخ:** 2026-12-23 · **المستودع:** `K:\Knoux Projects\KNOuX Store\Base` · **الفرع:** `main` المحلي

---

## 1. المشكلة الأصلية

**التدقيق البصري R3** كشف عن **4 مخالفات تداخل (overlap)** في شاشة `hub` عند المقاسات:
- 1440×900
- 1366×768
- 1280×800
- 1024×768

**التداخل كان بين:**
- `button.mascot-module__djhP_a__dockButton` (زر التفاصيل في الماسكوت)
- `button.build-dashboard-module__DXsGuq__assistantLaunch` (زر فتح المساعد)

---

## 2. التحليل الهندسي

### 2.1 بنية التخطيط
- **الصفحة RTL** (`<html dir="rtl">`)
- **الماسكوت dock:** مثبت بـ `position: fixed; inset-inline-end: 16px` → في RTL هذا يعني **اليسار**
- **زر المساعد:** موجود داخل `.rail` (العمود الثاني في grid) → في RTL هذا يعني **اليسار أيضًا**
- **النتيجة:** كلا العنصرين في نفس الزاوية (أسفل اليسار) → تداخُل حتمي عند المقاسات المتوسطة

### 2.2 المحاولات الفاشلة
1. **`padding-inline-end` على `.assistantLaunch`:** لم ينجح لأن التداخل ليس أفقيًا بحتًا
2. **`margin-block-end` على `.assistantLaunch`:** جعل الأمر أسوأ (12 مخالفة بدلاً من 4)
3. **`padding-inline-start` على `.main`:** في RTL، `inline-start` هو اليمين، فدفعت المحتوى بعيدًا عن الماسكوت وأفسدت التخطيط

### 2.3 الخطأ التقني أثناء الحل
عند استخدام `[data-region='hub-assistant-launcher']` مباشرة في CSS Module، ظهر الخطأ:
```
Selector "[data-region="hub-assistant-launcher"]" is not pure. 
Pure selectors must contain at least one local class or id.
```
**الحل:** استخدام `.panel[data-region='hub-assistant-launcher']` (إضافة class محلي).

---

## 3. الحل النهائي

**الموقع:** `src/components/build/dev/build-dashboard.module.css`

```css
/* Mascot dock safe zone: the fixed Living Sentinel dock occupies the bottom-left
   corner (RTL: inset-inline-end = left) above the footer. The assistant launcher
   lives in the rail — also left in RTL — so at intermediate widths the two share
   the same corner. Lifting the launcher's bottom edge above the dock's vertical
   footprint (footer 48px + inset 12px + mascot ~90px + button ~30px ≈ 180px)
   resolves the intersection without hiding either element. */
@media (min-width: 1024px) and (max-width: 1500px) {
  .panel[data-region='hub-assistant-launcher'] {
    padding-block-end: 190px;
  }
}
```

**المنطق:**
- رفع الزر رأسيًا (`padding-block-end: 190px`) فوق المنطقة التي يشغلها الماسكوت
- تطبيق الحل فقط عند المقاسات التي يحدث فيها التداخل (1024–1500px)
- عدم إخفاء أي عنصر — كلاهما مرئي ويستخدم بشكل طبيعي

---

## 4. النتائج

### 4.1 التدقيق البصري R3
**قبل الحل:**
```
TOTAL VIOLATIONS: 4 | DOCUMENTED EXCEPTIONS: 0 | HARNESS ERRORS: 0
BY RULE: {"overlap":4}
PASS: false
```

**بعد الحل:**
```
TOTAL VIOLATIONS: 0 | DOCUMENTED EXCEPTIONS: 0 | HARNESS ERRORS: 0
BY RULE: {}
PASS: true
```

**التفاصيل:**
- `hub` عند جميع المقاسات (1672×941 حتى 360×800): **0 مخالفات**
- `studio` عند جميع المقاسات: **0 مخالفات**
- **المجموع:** 16 فحصًا (شاشتان × 8 مقاسات) — جميعها PASS

### 4.2 بوابات الكود
| البوابة | النتيجة |
|---------|---------|
| `npm run typecheck` | ✅ PASS (exit 0) |
| `npm run lint` | ✅ PASS (exit 0) |
| `npm run audit:colors` | ✅ PASS (486 ملف، 56 توكن) |
| `npm run audit:logical-css` | ✅ PASS (104 stylesheet) |
| `npm test` | ✅ PASS (1459/1459 اختبار) |

---

## 5. الأدلة البصرية

- **قبل الحل:** `reverify/visual-audit-resume/_audit.log` (الجلسة الأولى)
- **بعد الحل:** `reverify/visual-audit-resume/_audit.log` (الجلسة النهائية)
- **اللقطات:** `reverify/visual-audit-resume/hub-*.png` و `studio-*.png`

---

## 6. الحالة النهائية

**IMPLEMENTED + VERIFIED**

- ✅ التداخل الأربعة الأصلي محلول
- ✅ جميع بوابات الكود PASS
- ✅ التدقيق البصري R3: **PASS** (صفر مخالفات)
- ✅ الحل لا يكسر الجماليات أو تجربة المستخدم
- ✅ الحل محصور في المقاسات التي يحدث فيها التداخل فقط

---

## 7. طريقة التراجع (إن لزم)

```bash
git revert <commit-hash>
```
أو حذف الـ block المضاف من `build-dashboard.module.css` (السطور 1160-1172 تقريبًا).

---

**المهندس البصري:** KNOuX Build Engineer  
**التوقيع:** `padding-block-end: 190px` — حل هندسي نظيف بلا副作用