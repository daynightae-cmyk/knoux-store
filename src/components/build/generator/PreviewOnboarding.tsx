'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import styles from './preview-onboarding.module.css';

/**
 * First-run education for the PREVIEW workspace.
 *
 * The guide is honest by construction: it describes only behaviours that the
 * workspace actually performs (plan-only generation, same-origin preview,
 * labelled evidence). It never promises a connected Marketplace, a private
 * GitHub OAuth flow or an executor that the checkout does not have.
 *
 * The tour is shown once per browser. `PREVIEW_GUIDE_KEY` is written only when
 * the visitor closes the guide — a skipped tour is still a seen tour, which is
 * what "first-run" means for this product.
 */
export const PREVIEW_GUIDE_KEY = 'knoux.build.preview.guide.v1';

export type PreviewGuideMode = 'tour' | 'guide' | null;

type Copy = { en: string; ar: string };

const copy = (en: string, ar: string): Copy => ({ en, ar });

const tourStep = (titleEn: string, titleAr: string, bodyEn: string, bodyAr: string, noteEn: string, noteAr: string) => ({
  title: copy(titleEn, titleAr),
  body: copy(bodyEn, bodyAr),
  note: copy(noteEn, noteAr),
});

const guideSection = (titleEn: string, titleAr: string, bodyEn: string, bodyAr: string) => ({
  title: copy(titleEn, titleAr),
  body: copy(bodyEn, bodyAr),
});

const TOUR: ReturnType<typeof tourStep>[] = [
  tourStep('The Preview is the real canvas', 'المعاينة هي اللوحة الحقيقية', 'The studio renders the same-origin document of this deployment and scales it to the panel. Expand preview gives the canvas the full workspace width.', 'الاستوديو يعرض مستند نفس الأصل لهذا النشر ويقيسه على حجم اللوحة. زر توسيع المعاينة يمنح اللوحة عرض مساحة العمل بالكامل.', 'An imported customer runtime, a generated artifact and this deployment are different sources — each is labelled separately.', 'وقت التشغيل المستورد، والمنتج المولّد، وهذا النشر مصادر مختلفة — كل مصدر يُوسم بشكل منفصل.'),
  tourStep('Model, profile and Agent are separate choices', 'النموذج والملف والوكيل اختيارات منفصلة', 'The strip above the composer selects the intelligence engine (AUTO or a pinned model), the generation profile, the Agent role, Skills and Connectors. Choosing any of them never starts a run.', 'الشريط أعلى المحرر يختار محرك الذكاء (تلقائي أو نموذج محدد)، وملف التوليد، ودور الوكيل، والمهارات والموصلات. الاختيار وحده لا يبدأ أي تشغيل.', 'Agents are roles and permission boundaries, not models. A definition is not proof of execution.', 'الوكلاء أدوار وحدود صلاحيات، وليسوا نماذج. التعريف وحده ليس دليل تنفيذ.'),
  tourStep('Describe the result, then plan', 'صف النتيجة ثم اطلب خطة', 'Write the request or insert an example — examples only fill the prompt, they never submit it. Generate engineering plan returns a reviewed proposal.', 'اكتب الطلب أو أدرج مثالًا — الأمثلة تملأ المحرر فقط ولا ترسله. زر إنشاء خطة هندسية يعيد مقترحًا قابلًا للمراجعة.', 'A plan is not a built or deployed application. Writes require an approved executor.', 'الخطة ليست تطبيقًا مبنيًا أو منشورًا. الكتابة تحتاج منفّذًا معتمدًا.'),
  tourStep('Evidence stays honest', 'الأدلة تبقى صادقة', 'The band under the panels reports Proposal → execution evidence. Every card is a measured receipt: PASS, NOT MEASURED, UNCONNECTED and BLOCKED are all shown as they are.', 'الشريط أسفل اللوحات يعرض الأدلة من المقترح إلى التنفيذ. كل بطاقة إيصال مقيس: النجاح وغير المقيس وغير المتصل والمحجوب تظهر كما هي.', 'Checkout checks are independent evidence, not proof this proposal executed.', 'فحوصات المستودع أدلة مستقلة، وليست إثباتًا لتنفيذ هذا المقترح.'),
];

const GUIDE: ReturnType<typeof guideSection>[] = [
  guideSection('Models and providers', 'النماذج والمزوّدون', 'The model is the intelligence engine; the provider hosts it. AUTO delegates to the canonical RouterV2, while a manual choice pins an exact provider/model. Availability comes from measured metadata, not from a catalogue listing.', 'النموذج هو محرك الذكاء، والمزوّد يستضيفه. التلقائي يفوّض الاختيار إلى RouterV2، والاختيار اليدوي يثبّت مزوّدًا ونموذجًا محددين. الإتاحة تأتي من بيانات مقيسة لا من مجرد وجوده في الكتالوج.'),
  guideSection('Agents', 'الوكلاء', 'An Agent is a specialist role with instructions, capabilities and a permission boundary — not a model. The workspace shows whether an Agent is planning-only or genuinely runnable; a definition alone never produces a fake run.', 'الوكيل دور متخصص بتعليمات وقدرات وحدود صلاحيات — وليس نموذجًا. مساحة العمل توضح هل الوكيل للتخطيط فقط أم قابل للتشغيل فعلًا؛ التعريف وحده لا ينتج تشغيلًا وهميًا.'),
  guideSection('Skills', 'المهارات', 'Skills add versioned knowledge and workflows from the Marketplace. Only installed, enabled and verified Skills may be attached to an executable task; the Marketplace contract is consumed when it exists in this checkout, and the panel states when it does not.', 'المهارات تضيف معرفة وسير عمل مُصدّرين بإصدارات من السوق. فقط المهارات المثبتة والمفعّلة والموثّقة تُرفق بمهمة قابلة للتنفيذ؛ عقد السوق يُستهلك عند وجوده في هذا المستودع، وتوضح اللوحة عند غيابه.'),
  guideSection('Connectors and tools', 'الموصلات والأدوات', 'Connectors link your own accounts. Each tool exposes specific scopes and a permission class (read, write, external side effect, destructive). Selecting a connector never authorizes every tool, and external actions need fresh approval.', 'الموصلات تربط حساباتك. كل أداة تكشف نطاقات محددة وفئة صلاحية (قراءة، كتابة، أثر خارجي، تدميري). اختيار موصل لا يفوّض كل أدواته، والأفعال الخارجية تحتاج موافقة جديدة.'),
  guideSection('GitHub import', 'استيراد GitHub', 'Public import resolves repository metadata, shows owner, visibility, default branch and commit, then clones only through an approved trusted bridge — never installs dependencies or runs scripts. Private OAuth appears only when its client and secure token vault are configured.', 'الاستيراد العام يقرأ بيانات المستودع ويعرض المالك والظهور والفرع والالتزام، ثم ينسخ عبر جسر موثوق معتمد فقط — بدون تثبيت حزم أو تشغيل سكربتات. تسجيل الدخول الخاص لـ GitHub يظهر فقط عند تهيئة عميله وخزنة رموز آمنة.'),
  guideSection('Plan, execute, preview, deliver', 'التخطيط والتنفيذ والمعاينة والتسليم', 'A plan is a proposal with no project mutation. Execution needs an approved executor; verification needs real command results; preview shows a real runtime; deployment needs a receipt. The evidence band keeps those stages apart instead of collapsing them into a success badge.', 'الخطة مقترح بلا تعديل على المشروع. التنفيذ يحتاج منفّذًا معتمدًا، والتحقق يحتاج نتائج أوامر حقيقية، والمعاينة تعرض وقت تشغيل حقيقيًا، والنشر يحتاج إيصالًا. شريط الأدلة يفصل هذه المراحل بدل دمجها في شارة نجاح.'),
];

const subscribeNothing = () => () => {};
const guideSeen = () => {
  try { return !!window.localStorage.getItem(PREVIEW_GUIDE_KEY); } catch { return true; }
};
const guideSeenOnServer = () => true;

export function usePreviewGuide(enabled = true) {
  const [mode, setMode] = useState<PreviewGuideMode>(null);
  const [engaged, setEngaged] = useState(false);
  // A browser-only preference read with the hydration-safe snapshot pattern:
  // the server (and the first hydration pass) assume "seen", then the client
  // snapshot decides. No state is written from an effect.
  const seen = useSyncExternalStore(subscribeNothing, guideSeen, guideSeenOnServer);
  // First run is an offer, not a modal: the workspace must stay usable on
  // arrival, so the guide button itself carries the invitation until the
  // visitor opens (and closes) the tour or the guide.
  const invite = enabled && !seen && !engaged && mode === null;
  const open = (next: PreviewGuideMode) => { setEngaged(true); setMode(next); };
  const close = () => {
    setEngaged(true);
    setMode(null);
    try { window.localStorage.setItem(PREVIEW_GUIDE_KEY, 'seen'); } catch { /* optional preference */ }
  };
  return { mode, invite, open, close };
}

export function PreviewGuideDialog({ mode, open, close }: { mode: PreviewGuideMode; open: (mode: PreviewGuideMode) => void; close: () => void }) {
  const language = useSiteLanguage();
  const t = (copy: Copy) => resolveRouteCopy(language, copy.en, copy.ar);
  const [step, setStep] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const last = step === TOUR.length - 1;

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (mode && !node.open) node.showModal();
    if (!mode && node.open) node.close();
  }, [mode]);

  if (!mode) return null;
  const tourStep = TOUR[Math.min(step, TOUR.length - 1)];

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="preview-guide-title"
      onClose={close}
      onCancel={() => { /* native Escape closes; onClose records the first run */ }}
    >
      <header className={styles.head}>
        <div>
          <span className={styles.eyebrow}>{mode === 'tour' ? t({ en: 'KNOUX BUILD · GUIDED TOUR', ar: 'KNOUX BUILD · جولة موجّهة' }) : t({ en: 'KNOUX BUILD · GUIDE', ar: 'KNOUX BUILD · الدليل' })}</span>
          <h2 id="preview-guide-title">{mode === 'tour' ? t({ en: 'Your first few minutes', ar: 'دقائقك الأولى' }) : t({ en: 'How KNOUX Build works', ar: 'كيف يعمل KNOUX Build' })}</h2>
        </div>
        <button type="button" className={styles.close} onClick={close} aria-label={t({ en: 'Close the guide', ar: 'إغلاق الدليل' })}>×</button>
      </header>

      <div className={styles.body}>
        {mode === 'tour' ? (
          <article className={styles.tourCard}>
            <span className={styles.stepBadge}>{t({ en: `STEP ${step + 1} OF ${TOUR.length}`, ar: `الخطوة ${step + 1} من ${TOUR.length}` })}</span>
            <h3>{t(tourStep.title)}</h3>
            <p>{t(tourStep.body)}</p>
            <p className={styles.note}>{t(tourStep.note)}</p>
            <div className={styles.dots} aria-hidden="true">
              {TOUR.map((item, index) => <span key={item.title.en} className={styles.dot} data-on={index === step ? '' : undefined} />)}
            </div>
          </article>
        ) : (
          <>
            <p className={styles.intro}>{t({ en: 'The workspace keeps the intelligence, the request, the canvas and the evidence in one frame. Here is what each part really does.', ar: 'مساحة العمل تجمع الذكاء والطلب واللوحة والأدلة في إطار واحد. هذا ما يفعله كل جزء فعليًا.' })}</p>
            <div className={styles.sections}>
              {GUIDE.map((item) => (
                <section key={item.title.en} className={styles.section}>
                  <h3>{t(item.title)}</h3>
                  <p>{t(item.body)}</p>
                </section>
              ))}
            </div>
          </>
        )}
      </div>

      <footer className={styles.footer}>
        <button type="button" className={styles.linkButton} onClick={() => { setStep(0); open('tour'); }}>{t({ en: 'Restart the tour', ar: 'إعادة الجولة' })}</button>
        <div className={styles.actions}>
          {mode === 'tour' ? <button type="button" className={styles.ghost} onClick={close}>{t({ en: 'Skip', ar: 'تخطي' })}</button> : null}
          {mode === 'tour' && step > 0 ? <button type="button" className={styles.ghost} onClick={() => setStep((value) => Math.max(0, value - 1))}>{t({ en: 'Back', ar: 'رجوع' })}</button> : null}
          {mode === 'tour' ? (
            <button type="button" className={styles.primary} onClick={() => { if (last) close(); else setStep((value) => value + 1); }}>
              {last ? t({ en: 'Finish', ar: 'إنهاء' }) : t({ en: 'Next', ar: 'التالي' })}
            </button>
          ) : (
            <button type="button" className={styles.primary} onClick={() => { setStep(0); open('tour'); }}>{t({ en: 'Start the 4-step tour', ar: 'ابدأ الجولة (٤ خطوات)' })}</button>
          )}
        </div>
      </footer>
    </dialog>
  );
}
