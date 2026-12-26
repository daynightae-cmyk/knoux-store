'use client';

import type { PreviewBinding } from './usePreviewBinding';
import styles from './build-studio.module.css';

/**
 * KNOUX LUMEN FLOW ENGINE — CODE → ENERGY FLOW → PREVIEW CONSTRUCTION.
 *
 * Evolved from the Neon Tube rail. Every lit state below is derived from a real
 * binding event (usePreviewBinding): plan.created, file.planned, file.written,
 * build.finished, runtime.url, preview.ready, preview.error. There is no timer
 * and no simulated progress: a paused or cancelled generation keeps an honest
 * waiting/cancelled state, and the ignition only plays when the actual preview
 * document reports ready.
 */

/** The six real plan phases. Statuses come from events, never from a timer. */
const PHASES = [
  { id: 'plan', en: 'Plan', ar: 'خطة' },
  { id: 'files', en: 'Files', ar: 'ملفات' },
  { id: 'build', en: 'Build', ar: 'بناء' },
  { id: 'test', en: 'Test', ar: 'اختبار' },
  { id: 'verify', en: 'Verify', ar: 'تحقق' },
  { id: 'deploy', en: 'Deploy', ar: 'نشر' },
] as const;

type Status = 'idle' | 'active' | 'complete' | 'error' | 'indeterminate';

export function LumenFlow({ binding, arabic }: { binding: PreviewBinding; arabic: boolean }) {
  const t = (en: string, ar: string) => (arabic ? ar : en);
  const has = (type: string) => binding.events.some((e) => e.type === type);
  const cancelled = binding.stage === 'CANCELLED';
  const statuses: Record<string, Status> = {
    plan: cancelled ? 'idle' : binding.phase === 'error' ? 'error' : has('plan.created') ? 'complete' : binding.phase === 'planning' ? 'active' : 'idle',
    files: cancelled ? 'idle' : binding.filesWritten > 0 ? (binding.filesPlanned && binding.filesWritten >= binding.filesPlanned ? 'complete' : 'active') : binding.phase === 'writing' ? 'indeterminate' : 'idle',
    build: cancelled ? 'idle' : has('build.finished') ? 'complete' : binding.phase === 'building' ? 'active' : 'indeterminate',
    test: 'indeterminate',
    verify: 'indeterminate',
    deploy: 'indeterminate',
  };
  const progress = binding.progressKnown
    ? Math.min(1, Math.max(0, binding.filesWritten / (binding.filesPlanned || 1)))
    : null;
  const activeIndex = PHASES.findIndex((p) => statuses[p.id] === 'active' || statuses[p.id] === 'indeterminate');
  const headIndex = activeIndex >= 0 ? activeIndex : 0;
  const headOffset = progress === null
    ? null
    : ((headIndex + progress) / PHASES.length) * 100;
  const ignited = binding.previewReady;
  const active = binding.phase !== 'idle' && binding.phase !== 'ready' && !cancelled;

  return (
    <section
      className={styles.rail}
      data-region="lumen-flow"
      data-active={active ? '' : undefined}
      data-ignited={ignited ? '' : undefined}
      data-cancelled={cancelled ? '' : undefined}
      aria-label={t('Lumen Flow Engine', 'محرك التدفق المضيء')}
    >
      <div className={styles.railHead}>
        <span className={styles.railTitle}>{t('LUMEN FLOW ENGINE', 'محرك التدفق المضيء')}</span>
        <span className={styles.railPhase} data-phase={cancelled ? 'cancelled' : binding.phase}>{cancelled ? t('CANCELLED', 'ملغى') : binding.phase.toUpperCase()}</span>
        <span className={styles.railCount}>
          {binding.progressKnown
            ? `${binding.filesWritten}/${binding.filesPlanned} ${t('files', 'ملف')}`
            : t('Progress indeterminate · total unavailable', 'التقدم غير محدد · الإجمالي غير متوفر')}
        </span>
        {binding.unavailable.length ? <span className={styles.railUnknown} title={binding.unavailable.join(' · ')}>{t('Unavailable events:', 'أحداث غير متوفرة:')} {binding.unavailable.join(' · ')}</span> : null}
      </div>
      <div
        className={styles.tube}
        dir={arabic ? 'rtl' : 'ltr'}
        data-active={active ? '' : undefined}
        data-indeterminate={progress === null && active ? '' : undefined}
        data-ignited={ignited ? '' : undefined}
      >
        {/* Optical glass layers: Fresnel edges, an inner core and the one
            ignition pulse. Purely presentational; every state comes from the
            binding above. */}
        <span className={styles.lumenGlass} aria-hidden="true" />
        <span className={styles.lumenCore} aria-hidden="true" />
        {PHASES.map((phase) => <span key={phase.id} className={styles.segment} data-status={statuses[phase.id]} aria-label={`${phase.en}: ${statuses[phase.id]}`}><b>{t(phase.en, phase.ar)}</b></span>)}
        {active ? <span className={styles.lightHead} data-indeterminate={progress === null ? '' : undefined} style={headOffset !== null ? { insetInlineStart: `${headOffset}%` } : undefined} aria-hidden="true" /> : null}
        {binding.events.filter((e) => e.type === 'file.written').map((e, index) => <span key={e.id} className={styles.bead} style={{ '--bead-index': index } as React.CSSProperties} aria-hidden="true" />)}
        {ignited ? <span className={styles.lumenIgnition} aria-hidden="true" /> : null}
      </div>
      <div className={styles.timeline} aria-label={t('Execution timeline', 'المسار الزمني للتنفيذ')}>
        <div className={styles.timelineNode}><small>{t('STATE', 'الحالة')}</small><strong>{cancelled ? t('cancelled', 'ملغى') : binding.phase}</strong><span>{binding.stage}</span></div>
        <div className={styles.timelineNode}><small>{t('WRITTEN', 'مكتوب')}</small><strong>{binding.filesWritten}</strong><span>{t('real receipts', 'إيصالات حقيقية')}</span></div>
        <div className={styles.timelineNode}><small>{t('RUNTIME', 'التشغيل')}</small><strong>{binding.runtimeUrl ? t('LINKED', 'مرتبط') : t('NONE', 'لا يوجد')}</strong><span>{binding.runtimeUrl ?? t('not connected', 'غير متصل')}</span></div>
        <div className={styles.timelineNode}><small>{t('PREVIEW', 'المعاينة')}</small><strong data-ready={ignited ? '' : undefined}>{ignited ? t('IGNITED', 'مضيء') : t('AWAITING READINESS', 'بانتظار الجاهزية')}</strong><span>{t('document load, not generation completion', 'تحميل المستند، لا اكتمال التوليد')}</span></div>
        <div className={styles.timelineNode}><small>{t('ERROR', 'خطأ')}</small><strong data-error={binding.error ? '' : undefined}>{binding.error ? t('PRESENT', 'موجود') : t('NONE', 'لا يوجد')}</strong><span>{binding.error ?? t('last healthy state kept', 'الاحتفاظ بآخر حالة سليمة')}</span></div>
      </div>
    </section>
  );
}
