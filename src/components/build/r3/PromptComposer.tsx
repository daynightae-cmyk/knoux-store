'use client';

import { useState, type FormEvent } from 'react';
import type { PreviewBinding } from './usePreviewBinding';
import styles from './build-studio.module.css';

type Props = {
  draft: string;
  onDraft: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  planning: boolean;
  binding: PreviewBinding;
  /** Real files from the project snapshot; used as context, never invented. */
  sourcePaths: readonly string[];
  templates: readonly { name: string; slug: string }[];
  arabic: boolean;
};

export function PromptComposer({ draft, onDraft, onSubmit, onCancel, planning, binding, sourcePaths, templates, arabic }: Props) {
  const t = (en: string, ar: string) => (arabic ? ar : en);
  const [picker, setPicker] = useState<'files' | 'templates' | null>(null);
  const append = (text: string) => { onDraft(`${draft.trim() ? `${draft.trim()}\n` : ''}${text}`); setPicker(null); };

  return <section className={`${styles.composer} r3-panel`} data-region="prompt-composer" aria-label={t('Build prompt', 'موجّه البناء')}>
    <div className={styles.composerHead}>
      <strong>{t('Build Prompt', 'موجّه البناء')}</strong>
      <span className={styles.composerState} data-phase={binding.phase} role="status">{planning ? t('WORKING', 'يعمل') : binding.phase.toUpperCase()}</span>
    </div>
    <form className={styles.composerForm} onSubmit={onSubmit}>
      <label className="dev-visually-hidden" htmlFor="r3-prompt">{t('Describe what you want to build', 'صِف ما تريد بناءه')}</label>
      <textarea id="r3-prompt" value={draft} onChange={(event) => onDraft(event.target.value)} disabled={planning} rows={3} maxLength={16000} placeholder={t('Describe the product, the routes and what must actually work…', 'صِف المنتج والمسارات وما يجب أن يعمل فعليًا…')} />
      <div className={styles.composerTools}>
        <button type="button" aria-expanded={picker === 'files'} disabled={!sourcePaths.length} onClick={() => setPicker(picker === 'files' ? null : 'files')} title={sourcePaths.length ? t('Attach a real project file as context', 'أرفق ملفًا حقيقيًا كسياق') : t('No project files are readable in this session', 'لا ملفات مشروع مقروءة في هذه الجلسة')}>+ {t('Add Files', 'إرفاق ملفات')}</button>
        <button type="button" aria-expanded={picker === 'templates'} disabled={!templates.length} onClick={() => setPicker(picker === 'templates' ? null : 'templates')} title={templates.length ? t('Insert a first-party template name', 'أدرج اسم قالب من السجل') : t('No templates available', 'لا قوالب متاحة')}>▦ {t('Template', 'قالب')}</button>
        <button type="button" disabled title={t('No authenticated bridge screenshot writer is installed in this deployment.', 'لا توجد أداة التقاط شاشة مصادَق عليها في هذا النشر.')}>⛶ {t('Screenshot', 'لقطة شاشة')}</button>
        {planning ? <button type="button" className={styles.cancel} onClick={onCancel}>{t('Cancel', 'إلغاء')}</button> : null}
        {/* The one gold CTA. No private spinner: its state is the rail/Sigil state. */}
        <button type="submit" className={styles.generate} data-primary-cta disabled={!draft.trim() || planning} aria-label={t('Generate / Plan', 'توليد / تخطيط')}><span aria-hidden="true">✦</span> {t('Generate / Plan', 'توليد / تخطيط')}</button>
      </div>
    </form>
    {picker ? <div className={styles.picker} role="group" aria-label={picker}>
      {picker === 'files' ? sourcePaths.slice(0, 12).map((path) => <button key={path} type="button" onClick={() => append(`Context file: ${path}`)} dir="ltr">{path}</button>) : null}
      {picker === 'templates' ? templates.map((item) => <button key={item.slug} type="button" onClick={() => append(`Use the ${item.name} template as a starting point.`)}>{item.name}</button>) : null}
    </div> : null}
    <p className={styles.composerNote}>{t('Slash commands: none are published by this runtime, so none are shown.', 'أوامر slash: لا ينشر هذا التشغيل أيًّا منها، ولذلك لا يُعرض أي منها.')}</p>
  </section>;
}
