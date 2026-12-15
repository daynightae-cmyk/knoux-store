'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { GENERATION_PROFILES, type GenerationProfile } from '@/lib/build/profile';
import { PLAN_SECTIONS, parseEngineeringPlan, type EngineeringPlan, type EngineeringSession } from '@/lib/build/engineering-plan';
import type { BuildWorkspaceState } from '@/lib/build/workspace-state';
import type { VerificationCheck } from '@/lib/build/types';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { currentWorkspaceVerificationChecks } from '../dev/verification-results';
import { GeneratedProjectExecution } from './GeneratedProjectExecution';
import styles from './preview-workspace.module.css';

const phases = ['Resolve', 'Route', 'Plan', 'Review'];
const EXAMPLE_REQUESTS = [
  { en: 'A responsive landing page with a working contact form', ar: 'صفحة هبوط متجاوبة مع نموذج تواصل فعّال' },
  { en: 'An admin dashboard with tables, filters and charts', ar: 'لوحة تحكم إدارية بجداول وفلاتر ورسوم بيانية' },
  { en: 'A storefront product page with variants and a cart', ar: 'صفحة منتج لمتجر مع خيارات وسلة شراء' },
] as const;
// Evidence glyphs are decorative: the step name and status carry the meaning.
const LIFECYCLE_GLYPHS: Record<string, string> = {
  Planning: '◈', 'Generated proposal': '⌘', 'Real file execution': '⌁',
  Build: '▣', Test: '⚗', Verification: '◇', Deployment: '⬡',
};
type CheckoutState = Pick<BuildWorkspaceState, 'projectRef' | 'project' | 'git'>;
type RequestContext = NonNullable<EngineeringSession['context']> & { projectRef?: string | null; projectId?: string | null; headSha?: string | null };
type LifecycleStep = { name: string; status: string; evidence: string };

export function generationCheckoutScope(state: CheckoutState) {
  return JSON.stringify([state.projectRef, state.project?.id ?? null, state.project?.name ?? null, state.project?.root ?? null, state.git?.branch ?? null, state.git?.headSha ?? null]);
}

/**
 * What a change of the checkout scope means.
 *
 * `discovery` — the workspace learned something it did not know: the project,
 * the branch, the commit. The request was made before the facts were read,
 * so it is not about another checkout; it is re-pointed at what is now known
 * and it continues. A visitor whose generation died because the workspace
 * finished reading its own repository has been told "Request aborted" for
 * something they did not do.
 *
 * `switch` — the scope names another checkout: a different project, a
 * different branch, a different commit, or facts that were read and are now
 * unreadable. The request belongs to the old checkout and is cancelled.
 */
export function scopeTransition(from: string, to: string): 'same' | 'discovery' | 'switch' {
  let before: unknown;
  let after: unknown;
  try {
    before = JSON.parse(from);
    after = JSON.parse(to);
  } catch {
    return 'switch';
  }
  if (!Array.isArray(before) || !Array.isArray(after) || before.length !== after.length) return 'switch';
  let learned = false;
  for (let index = 0; index < before.length; index += 1) {
    const was = before[index] as string | null | undefined;
    const now = after[index] as string | null | undefined;
    if (was === now) continue;
    // The project reference is the checkout itself: it changes only when the
    // visitor moves to another project, never when the workspace reads its
    // own facts.
    if (index === 0) return 'switch';
    if (was === null || was === undefined) {
      learned = true;
      continue;
    }
    return 'switch';
  }
  return learned ? 'discovery' : 'same';
}

/** Legacy or other-checkout proposals cannot become current evidence. */
export function scopedEngineeringSession(state: CheckoutState & { engineering: EngineeringSession }): EngineeringSession {
  const session = state.engineering;
  const context = session.context as RequestContext | null;
  const sameCheckout = context && context.projectRef === state.projectRef && context.projectId === (state.project?.id ?? null)
    && context.project === (state.project?.name ?? null) && context.worktree === (state.project?.root ?? null)
    && context.branch === (state.git?.branch ?? null) && context.headSha === (state.git?.headSha ?? null);
  if (!sameCheckout) return { ...session, requestId: null, context: null, stage: 'LISTENING', plan: null, draftPlan: null, streamText: '', error: null, requested: null, selection: null, characters: 0, measurement: null, execution: null };
  return session;
}

export function currentGenerationChecks(state: Pick<BuildWorkspaceState, 'projectRef' | 'git' | 'verification'>) {
  // This imported snapshot belongs to the native checkout, never an imported project.
  return currentWorkspaceVerificationChecks(state);
}

export function measuredGenerationCheck(check: VerificationCheck) {
  if (!['pass', 'fail'].includes(check.status) || !check.evidence.trim() || !check.ranAt || !Number.isFinite(Date.parse(check.ranAt))) return false;
  if (['build', 'test'].includes(check.id) && !check.command?.trim()) return false;
  if (check.command) return Number.isInteger(check.exitCode) && (check.status === 'pass' ? check.exitCode === 0 : check.exitCode !== 0);
  return true;
}

export function deriveGenerationLifecycle(state: Pick<BuildWorkspaceState, 'projectRef' | 'project' | 'git' | 'engineering' | 'verification' | 'adapter'>, suppliedSession?: EngineeringSession): LifecycleStep[] {
  const session = scopedEngineeringSession({ ...state, engineering: suppliedSession ?? state.engineering });
  let proposal = false;
  if (session.plan) { try { parseEngineeringPlan(JSON.stringify(session.plan)); proposal = true; } catch { /* Partial output is not a proposal. */ } }
  const planning = ['RESOLVING', 'ROUTING', 'GENERATING'].includes(session.stage);
  const checks = currentGenerationChecks(state);
  const measured = checks.filter((check) => check.id !== 'deployment' && measuredGenerationCheck(check));
  const execution = session.execution;
  const executionStep: LifecycleStep = execution ? {
    name: 'Real file execution',
    status: (() => {
      const state = execution.state as string;
      if (state === 'ready') return 'PREVIEW LIVE';
      if (state === 'deployed') return 'DEPLOYED';
      if (state === 'exported') return 'EXPORTED';
      if (state === 'built') return 'BUILT';
      if (state === 'validating') return 'WRITING';
      if (state === 'stopped') return 'STOPPED';
      if (state === 'failed') return 'FAILED';
      return 'CANCELLED';
    })(),
    evidence: (() => {
      const compiled = execution.compiled ?? { files: execution.files, bytes: execution.bytes, build: execution.build };
      return `${compiled.files?.length ?? 0} reviewed static files · ${compiled.bytes ?? 0} bytes${compiled.build ? ` · build ${compiled.build.status} (${compiled.build.durationMs ?? '—'}ms)` : ''}${execution.bundle ? ` · bundle SHA-256 ${execution.bundle.sha256.slice(0, 16)}…` : ''}${execution.preview?.url ? ` · preview ${execution.preview.url}` : ''}${execution.deploy?.status ? ` · deploy ${execution.deploy.status}` : ''}${execution.preview?.blocker ? ` · ${execution.preview.blocker}` : ''}${execution.error ? ` · ${execution.error}` : ''}`;
    })(),
  } : session.plan?.generatedProject ? {
    name: 'Real file execution',
    status: 'AWAITING CONFIRMATION',
    evidence: 'A bounded static artifact is ready. No files are written until an allowlisted operator reviews them and submits APPLY STATIC PROJECT.',
  } : {
    name: 'Real file execution',
    status: 'UNCONNECTED',
    evidence: 'No structured write executor for this proposal. Project write capability is not execution evidence.',
  };
  const checkStep = (name: string, id: string): LifecycleStep => {
    const check = checks.find((check) => check.id === id);
    return { name, status: check && measuredGenerationCheck(check) ? check.status.toUpperCase() : check && ['blocked', 'unconfigured', 'not-applicable'].includes(check.status) ? check.status.toUpperCase().replaceAll('-', ' ') : 'NOT MEASURED', evidence: check ? `${check.label}: ${check.evidence}${check.exitCode !== null ? ` · exit ${check.exitCode}` : ''}` : 'No measured check for the current checkout SHA.' };
  };
  return [
    { name: 'Planning', status: session.stage === 'CANCELLED' ? 'CANCELLED' : proposal ? 'PROPOSAL RECEIVED' : planning ? 'IN PROGRESS' : session.error ? 'BLOCKED' : 'NOT STARTED', evidence: planning ? `${session.characters.toLocaleString()} provider characters received; not file execution.` : session.stage === 'CANCELLED' ? 'Request aborted. No further provider output or fallback accepted.' : 'Provider planning only; no project mutation.' },
    { name: 'Generated proposal', status: proposal ? 'READY FOR REVIEW' : 'NOT GENERATED', evidence: proposal ? `${PLAN_SECTIONS.length} validated sections; proposed files are not written files.` : 'A complete parsed engineering proposal is required.' },
    executionStep,
    checkStep('Build', 'build'),
    checkStep('Test', 'test'),
    { name: 'Verification', status: measured.length ? 'MEASURED OUTCOMES' : 'NOT MEASURED', evidence: measured.length ? measured.map((check) => `${check.label}: ${check.status.toUpperCase()}${check.exitCode !== null ? ` (exit ${check.exitCode})` : ''}`).join(' · ') : 'No measured outcomes bound to the current native checkout SHA.' },
    { name: 'Deployment', status: (() => {
      const deployCap = state.adapter.capabilities['deploy.trigger'];
      if (deployCap === 'available') return 'AVAILABLE';
      if (deployCap === 'blocked' || deployCap === 'unconfigured') return deployCap === 'blocked' ? 'BLOCKED' : 'UNCONFIGURED';
      return 'UNCONNECTED';
    })(), evidence: (() => {
      const deployBlocker = state.adapter.blockers['deploy.trigger'];
      if (deployBlocker) return `Deployment adapter: ${deployBlocker}.`;
      return 'No deployment adapter. Environment and preview availability do not prove deployment.';
    })() },
  ];
}

/**
 * Arabic display copy for the evidence register. The derived data keeps its
 * English tokens (`data-status`, the receipt text) because those are measured
 * facts; only the rendered label is localised.
 */
const RAIL_NAMES: Record<string, string> = {
  Planning: 'التخطيط', 'Generated proposal': 'المقترح المُولَّد', 'Real file execution': 'تنفيذ ملفات فعلي',
  Build: 'البناء', Test: 'الاختبار', Verification: 'التحقق', Deployment: 'النشر',
};
const RAIL_STATUSES: Record<string, string> = {
  'NOT STARTED': 'لم يبدأ', 'NOT GENERATED': 'لم يُنشأ', 'UNCONNECTED': 'غير متصل', 'NOT MEASURED': 'غير مقاس',
  'NOT RUN': 'لم يُشغَّل', 'NOT APPLICABLE': 'لا ينطبق', 'BLOCKED': 'محجوب', 'CANCELLED': 'ملغى',
  'IN PROGRESS': 'قيد التنفيذ', 'READY': 'جاهز', 'AVAILABLE': 'متاح', 'UNCONFIGURED': 'غير مُهيأ',
  'UNKNOWN': 'غير معروف', PASS: 'ناجح', FAIL: 'فاشل', MEASURED: 'مقاس',
  'MEASURED OUTCOMES': 'نتائج مقاسة', 'PROPOSAL RECEIVED': 'مقترح مستلم', 'READY FOR REVIEW': 'جاهز للمراجعة',
  'AWAITING CONFIRMATION': 'بانتظار تأكيد', 'PREVIEW LIVE': 'معاينة حية', DEPLOYED: 'منشور',
  EXPORTED: 'مُصدَّر', BUILT: 'مبني', WRITING: 'كتابة', STOPPED: 'متوقف', FAILED: 'فشل',
};
const RAIL_EVIDENCE: Record<string, string> = {
  'Provider planning only; no project mutation.': 'تخطيط لدى المزوّد فقط؛ لا تعديل على المشروع.',
  'A complete parsed engineering proposal is required.': 'مطلوب مقترح هندسي كامل ومحلَّل.',
  'No structured write executor for this proposal. Project write capability is not execution evidence.': 'لا منفذ كتابة مُهيكل لهذا المقترح. قدرة الكتابة ليست دليلاً على التنفيذ.',
  'No measured check for the current checkout SHA.': 'لا فحص مقاس لـ SHA النسخة الحالية.',
  'No measured outcomes bound to the current native checkout SHA.': 'لا نتائج مقاسة مرتبطة بـ SHA النسخة الأصلية الحالية.',
  'A bounded static artifact is ready. No files are written until an allowlisted operator reviews them and submits APPLY STATIC PROJECT.': 'أثر ثابت محدود جاهز. لا تُكتب أي ملفات حتى يراجعها مشغِّل مُصرَّح له ويرسل APPLY STATIC PROJECT.',
};

export function GenerationLifecycleRail({ state, session, heading = 'h2' }: { state: BuildWorkspaceState; session?: EngineeringSession; heading?: 'h2' | 'h3' }) {
  const Heading = heading;
  const ar = useSiteLanguage() === 'ar';
  const label = (table: Record<string, string>, value: string) => (ar ? table[value] ?? value : value);
  return <section className={styles.lifecycle} aria-label="Generation evidence lifecycle">
    <Heading className={styles.lifecycleHeading}>{ar ? 'أدلة تنفيذ المقترح' : 'Proposal → execution evidence'}</Heading>
    <p>{ar ? 'فحوصات النسخة أدلة مستقلة، وليست إثباتًا على أن هذا المقترح نُفِّذ.' : 'Checkout checks are independent evidence, not proof this proposal was executed.'}</p>
    <ol>{deriveGenerationLifecycle(state, session).map((step) => <li key={step.name} data-status={step.status}><strong><span className={styles.lifecycleGlyph} aria-hidden="true">{LIFECYCLE_GLYPHS[step.name] ?? '◇'}</span>{label(RAIL_NAMES, step.name)}</strong><span dir={ar ? 'rtl' : 'ltr'}>{label(RAIL_STATUSES, step.status)}</span><small>{label(RAIL_EVIDENCE, step.evidence)}</small></li>)}</ol>
  </section>;
}

export function GenerationMonitor({
  draft, onDraft, onCompile, onReview, onFollowUp, onCancel, planning, modelPicker, engineering,
}: {
  draft: string;
  onDraft: (value: string) => void;
  onCompile: (event: FormEvent<HTMLFormElement>) => void;
  onReview: () => void;
  onFollowUp: (event: FormEvent<HTMLFormElement>, text: string, previousPlan: EngineeringPlan) => void;
  onCancel: () => void;
  planning: boolean;
  modelPicker: ReactNode;
  engineering?: EngineeringSession;
}) {
  const { state, dispatch } = useBuildWorkspace();
  const session = scopedEngineeringSession({ ...state, engineering: engineering ?? state.engineering });
  const { stage, plan, streamText, characters, selection, requested, error } = session;
  const language = useSiteLanguage();
  const t = (english: string, arabic: string) => resolveRouteCopy(language, english, arabic);
  const intent = useRef<HTMLTextAreaElement>(null);
  const [followUp, setFollowUp] = useState('');
  const [submitted, setSubmitted] = useState<{ text: string; plan: EngineeringPlan; scope: string } | null>(null);
  const scope = generationCheckoutScope(state);
  const lastRevision = submitted?.scope === scope ? submitted : null;
  const revisionPlan = plan ?? lastRevision?.plan;
  const active = stage === 'RESOLVING' ? 0 : stage === 'ROUTING' ? 1 : stage === 'GENERATING' ? 2 : stage === 'REVIEWING' || stage === 'EXECUTOR_NOT_CONNECTED' ? 3 : -1;
  const phaseStates = [Boolean(selection), Boolean(selection && (plan || streamText)), Boolean(plan), false].map((done, index) => index === active ? 'active' : done ? 'done' : 'pending');
  const visibleSections = plan ? PLAN_SECTIONS.filter((section) => plan[section].length) : [];

  return (
    <section className={styles.monitor} aria-labelledby="generation-monitor-heading">
      <header className={styles.monitorHeader}>
        <div>
          <h2 id="generation-monitor-heading">{t('Generation Process', 'مسار التوليد')}</h2>
          <p>{t('Engineering plan and provider output', 'خطة هندسية ومخرجات المزوّد')}</p>
        </div>
        <span className={styles.stage} data-active={planning} role="status">{stage.replaceAll('_', ' ')}</span>
      </header>

      <form className={styles.compose} onSubmit={(event) => { setSubmitted(null); setFollowUp(''); onCompile(event); }}>
        <label htmlFor="preview-build-intent">{t('What are you building?', 'ما الذي تبنيه؟')}</label>
        <div className={styles.examples} role="group" aria-label={t('Example requests — insert only', 'طلبات مثال — إدراج فقط')}>
          <span>{t('Examples · inserts only', 'أمثلة · إدراج فقط')}</span>
          {EXAMPLE_REQUESTS.map((example) => (
            <button key={example.en} type="button" disabled={planning} onClick={() => { onDraft(resolveRouteCopy(language, example.en, example.ar)); intent.current?.focus(); }}>
              {resolveRouteCopy(language, example.en, example.ar)}
            </button>
          ))}
        </div>
        <textarea ref={intent} id="preview-build-intent" value={draft} maxLength={16000} rows={3} placeholder={t('Describe the product, the routes and what must actually work…', 'صِف المنتج والمسارات وما يجب أن يعمل فعليًا…')} onChange={(event) => onDraft(event.target.value)} disabled={planning} />
        <div className={styles.composeActions}>
          <label>{t('Generation profile', 'ملف التوليد')}
            <select value={state.ai.generationProfile} disabled={planning} onChange={(event) => dispatch({ type: 'ai/profile', profile: event.target.value as GenerationProfile })}>
              {GENERATION_PROFILES.map((profile) => <option key={profile} value={profile}>{profile}</option>)}
            </select>
          </label>
          {planning ? <button type="button" className={styles.cancelButton} onClick={onCancel}>{t('Cancel planning', 'إلغاء التخطيط')}</button> : null}
          <button type="submit" className="bo-chip" aria-label={t('Generate engineering plan', 'أنشئ خطة هندسية')} disabled={!draft.trim() || planning}>{t('Generate engineering plan', 'أنشئ خطة هندسية')}</button>
        </div>
      </form>

      <dl className={styles.facts}>
        <div><dt>{t('Routing', 'التوجيه')}</dt><dd>{(requested?.mode ?? state.ai.routingMode).toUpperCase()}</dd></div>
        <div><dt>{t('Provider', 'المزوّد')}</dt><dd>{selection?.providerId ?? state.ai.providerId ?? t('Per request', 'حسب الطلب')}</dd></div>
        <div><dt>{t('Model', 'النموذج')}</dt><dd>{selection?.modelId ?? state.ai.modelId ?? t('Per request', 'حسب الطلب')}</dd></div>
      </dl>
      <details className={styles.intelligenceInspector}>
        <summary>{t('Planning model and agent · advanced', 'نموذج التخطيط والوكيل · متقدم')}</summary>
        <p>KNOuX Architect · planning</p>
        {modelPicker}
        <Link href="/build/engineering?area=agents">{t('Inspect agent access ↗', 'افحص صلاحيات الوكيل ↗')}</Link>
      </details>
      <ol className={styles.phases} aria-label={t('Planning stages', 'مراحل التخطيط')}>
        {phases.map((phase, index) => (
          <li key={phase} data-state={phaseStates[index]} aria-current={index === active ? 'step' : undefined}>
            <span aria-hidden="true">{index + 1}</span>{[t('Resolve', 'تحليل'), t('Route', 'توجيه'), t('Plan', 'تخطيط'), t('Review', 'مراجعة')][index]}
          </li>
        ))}
      </ol>
      {error ? <p className={styles.monitorError} role="alert">{error} <Link href="/build/providers">{t('Inspect providers', 'افحص المزوّدين')}</Link></p> : null}
      <div className={styles.output}>
        <div className={styles.outputHeader}>
          <strong>{plan ? t('Engineering plan', 'الخطة الهندسية') : t('Provider stream', 'بث المزوّد')}</strong>
          {characters > 0 ? <span>{characters.toLocaleString()} {t('characters', 'حرف')}</span> : null}
        </div>
        {plan ? (
          <div className={styles.planSummary}>
            <p>{visibleSections.length} {t('sections in the parsed proposal.', 'أقسام في المقترح المحلَّل.')}</p>
            {visibleSections.slice(0, 3).map((section) => <p key={section}><strong>{section.replaceAll('_', ' ')}</strong> · {plan[section].length} {t('items', 'عنصر')}</p>)}
            <button className="bo-chip" type="button" onClick={onReview}>{t('Review plan', 'راجع الخطة')}</button>
          </div>
        ) : streamText ? <pre tabIndex={0} aria-label={t('Unvalidated provider text', 'نص مزوّد غير مُتحقَّق منه')}>{streamText}</pre>
          : <p className={styles.outputEmpty}>{planning ? t('Waiting for provider output…', 'في انتظار مخرجات المزوّد…') : t('Provider output will appear here during planning.', 'ستظهر مخرجات المزوّد هنا أثناء التخطيط.')}</p>}
      </div>

      {plan?.generatedProject ? <GeneratedProjectExecution
        artifact={plan.generatedProject}
        onReceipt={(execution) => { if (session.requestId) dispatch({ type: 'engineering/update', requestId: session.requestId, patch: { execution } }); }}
      /> : null}

      {revisionPlan ? <section className={styles.followUp} aria-labelledby="revision-heading">
        <h3 id="revision-heading">{t('Revise the proposal', 'عدّل المقترح')}</h3>
        {lastRevision && <p className={styles.previousRequest}><strong>{t('Last follow-up', 'آخر متابعة')}</strong>{lastRevision.text}</p>}
        <form className={styles.compose} onSubmit={(event) => {
          event.preventDefault();
          const text = followUp.trim();
          if (!text || planning) return;
          setSubmitted({ text, plan: revisionPlan, scope });
          onFollowUp(event, text, revisionPlan);
        }}>
          <label htmlFor="preview-follow-up">{t('What should change?', 'ما الذي يجب أن يتغيّر؟')}</label>
          <textarea id="preview-follow-up" value={followUp} rows={2} maxLength={2000} disabled={planning} placeholder={t('Ask for a concrete change to the plan…', 'اطلب تعديلًا محددًا على الخطة…')} onChange={(event) => setFollowUp(event.target.value)} />
          <p>{t('The provider receives your follow-up and an excerpt of the previous plan.', 'يستلم المزوّد متابعتك ومقتطفًا من الخطة السابقة.')}</p>
          <button className="bo-chip" type="submit" disabled={!followUp.trim() || planning}>{t('Generate revised plan', 'أنشئ الخطة المعدّلة')}</button>
        </form>
      </section> : null}

      <footer className={styles.monitorFooter}>
        <span>{t('Current SHA checks', 'فحوصات SHA الحالية')} · {currentGenerationChecks(state).length || t('not measured', 'غير مقاسة')}</span>
        <Link href="/build/pipeline">{t('Open verification ↗', 'افتح التحقق ↗')}</Link>
      </footer>
    </section>
  );
}
