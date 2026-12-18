'use client';

import { useMemo, useState, type FormEvent } from 'react';
import dynamic from 'next/dynamic';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import type { EngineeringPlan } from '@/lib/build/engineering-plan';
import { usePreviewBinding } from './usePreviewBinding';
import { NeonTubeRail } from './NeonTubeRail';
import { PromptComposer } from './PromptComposer';
import { GeneratedFiles } from './GeneratedFiles';
import { GeneratedProjectExecution } from '../generator/GeneratedProjectExecution';
import styles from './build-studio.module.css';

const PreviewSurface = dynamic(() => import('../surfaces/PreviewSurface').then((mod) => mod.PreviewSurface));

const DEVICES = [
  { id: 'desktop', label: 'DESKTOP', width: 1600, height: 1000 },
  { id: 'laptop', label: 'LAPTOP', width: 1440, height: 900 },
  { id: 'tablet', label: 'TABLET', width: 768, height: 1024 },
  { id: 'phone', label: 'MOBILE', width: 390, height: 844 },
] as const;

type StudioPanel = 'source' | 'console' | 'artifacts' | 'logs';

type Props = {
  draft: string;
  onDraft: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  planning: boolean;
  plan: EngineeringPlan | null;
  streamText: string;
  characters: number;
  templates: readonly { name: string; slug: string }[];
};

export function BuildStudio({ draft, onDraft, onSubmit, onCancel, planning, plan, streamText, characters, templates }: Props) {
  const { state, dispatch } = useBuildWorkspace();
  const language = useSiteLanguage();
  const arabic = language === 'ar';
  const t = (en: string, ar: string) => resolveRouteCopy(language, en, ar);
  const binding = usePreviewBinding();
  const [panel, setPanel] = useState<StudioPanel>('source');

  const route = state.workspace.selectedRoute ?? '/';
  const liveUrl = binding.runtimeUrl ? `${binding.runtimeUrl}${route}` : null;
  const sourcePaths = useMemo(() => [...new Set(state.snapshot?.files.map((f) => f.path) ?? [])].slice(0, 24), [state.snapshot]);
  const model = binding.events.length ? `${state.ai.providerId ?? 'router'} / ${state.ai.modelId ?? 'auto'}` : state.ai.modelId ?? state.ai.providerId ?? null;
  const agent = state.marketplace.selectedAgent?.display_name ?? state.ai.defaultAgentId ?? null;
  const commit = state.git?.headSha ?? null;
  const skills = state.marketplace.selectedConnectorTools.length + (state.marketplace.selectedSkill ? 1 : 0);

  const selectPath = (path: string) => {
    const matching = state.snapshot?.files.find((f) => f.path === path);
    if (matching) dispatch({ type: 'file/open', file: { ...matching, content: '', draft: null, readOnly: true, cursorLine: 1, cursorColumn: 1 } });
    const routeMatch = state.snapshot?.routes.find((r) => r.file === path || path.includes(r.file.replace(/\.[^.]+$/, '')));
    if (routeMatch) dispatch({ type: 'route/select', route: routeMatch.route });
    dispatch({ type: 'surface/active', surface: 'preview' });
  };

  const panels: readonly [StudioPanel, string, string][] = [
    ['source', 'Source Files', 'الملفات المصدر'],
    ['console', 'Console', 'وحدة التحكم'],
    ['artifacts', 'Artifacts', 'المقتطفات'],
    ['logs', 'Logs', 'السجلات'],
  ];

  return <div className={styles.studio} data-region="studio" role={plan ? 'region' : undefined} aria-label={plan ? 'Generation result: preview and code' : undefined}>
    <section className={`${styles.previewPane} r3-panel r3-panel--primary`} data-region="project-preview" aria-label={t('Project Preview', 'معاينة المشروع')}>
      <header className={styles.previewHead}>
        <strong>{t('Project Preview', 'معاينة المشروع')}</strong>
        <span className={styles.live} data-on={binding.phase === 'ready' ? '' : undefined}><i aria-hidden="true" />{t('LIVE', 'مباشر')}</span>
        <span className={styles.url} dir="ltr" title={liveUrl ?? ''}>{liveUrl ?? t('NO RUNTIME URL', 'لا يوجد عنوان تشغيل')}</span>
        <select className={styles.headSelect} aria-label={t('Preview route', 'مسار المعاينة')} value={route} onChange={(event) => dispatch({ type: 'route/select', route: event.target.value })}>
          {[...new Set([route, ...(state.snapshot?.routes.map((r) => r.route) ?? [])])].filter((r) => !r.includes('[')).map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select className={styles.headSelect} aria-label={t('Preview device', 'جهاز المعاينة')} value={state.preview.viewport.id} onChange={(event) => { const device = DEVICES.find((d) => d.id === event.target.value); if (device) dispatch({ type: 'preview/viewport', viewport: { ...device } }); }}>
          {DEVICES.map((device) => <option key={device.id} value={device.id}>{device.label}</option>)}
        </select>
        <button type="button" className={styles.headButton} onClick={() => dispatch({ type: 'preview/refresh' })}>{t('Refresh', 'تحديث')}</button>
        <div role="group" aria-label="Preview studio tools" className={styles.viewportRow}>
          {['LIVE PREVIEW','CONSOLE','ACCESSIBILITY','RESPONSIVE LAB','EVIDENCE'].map((mode) => <button type="button" key={mode} onClick={() => window.dispatchEvent(new CustomEvent('knoux:preview-mode', { detail: { mode } }))}>{mode}</button>)}
        </div>
        <div role="group" aria-label="Preview viewport" className={styles.viewportRow}>
          {[{id:'phone',label:'MOBILE',width:390,height:844},{id:'tablet',label:'TABLET',width:768,height:1024},{id:'desktop',label:'DESKTOP',width:1600,height:1000}].map((device) => <button type="button" key={device.id} aria-pressed={state.preview.viewport.id === device.id} onClick={() => dispatch({ type:'preview/viewport', viewport:device })}>{device.label}</button>)}
        </div>
      </header>
      {plan?.generatedProject ? <div role="group" aria-label="Artifact device" className={styles.deviceRow}>
        {[{id:'desktop',label:'Desktop',width:1600,height:1000},{id:'tablet',label:'Tablet',width:768,height:1024},{id:'phone',label:'Mobile',width:390,height:844}].map((device) => <button type="button" key={device.id} aria-pressed={state.preview.viewport.id === device.id} onClick={() => dispatch({ type:'preview/viewport', viewport:device })}>{device.label}</button>)}
      </div> : null}
      <div className={styles.previewBody} data-has-runtime={liveUrl ? '' : undefined}>
        {liveUrl || plan?.generatedProject ? <div className={styles.previewSurface}><PreviewSurface cinematic workspace compactFit /></div> :
          <div className={styles.emptyFrame}>
            <div className={styles.emptyFrameGrid} aria-hidden="true" />
            <div className={styles.emptyFrameCopy}>
              <strong>{t('No runtime connected', 'لا يوجد تشغيل متصل')}</strong>
              <span>{t('A real runtime URL is required before an iframe can be created.', 'يلزم عنوان تشغيل حقيقي قبل إنشاء إطار معاينة.')}</span>
              <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('knoux:r3-launcher', { detail: { open: true } }))}>{t('Bind Runtime', 'ربط Runtime')}</button>
            </div>
            <ul className={styles.growingTree} aria-label={t('Growing file tree', 'شجرة الملفات النامية')}>
              {binding.plannedFiles.map((file) => <li key={file.path} data-written={binding.writtenFiles.some((f) => f.path === file.path) ? '' : undefined} dir="ltr">{file.path}</li>)}
              {!binding.plannedFiles.length ? <li>{t('No planned files yet', 'لا ملفات مخططة بعد')}</li> : null}
            </ul>
          </div>}
        {/* One gold scanline per real file.written arrival; keyed by the event count. */}
        {binding.scanlineKey > 0 ? <span key={binding.scanlineKey} className={styles.scanline} aria-hidden="true" /> : null}
        {binding.error ? <span className={styles.errorBadge} role="status">{t('ERROR · last healthy state kept', 'خطأ · تم الاحتفاظ بآخر حالة سليمة')}</span> : null}
      </div>
    </section>

    <aside className={styles.rightPane} data-region="studio-tools" aria-label={t('Studio tools', 'أدوات الاستوديو')}>
      <div className={styles.strip} data-region="model-runtime">
        <span><small>{t('Model / Runtime', 'النموذج / التشغيل')}</small><strong dir="ltr">{model ?? t('Per request', 'حسب الطلب')}</strong></span>
        <span><small>{t('Agent', 'الوكيل')}</small><strong>{agent ?? t('Default', 'افتراضي')}</strong></span>
        <span><small>{t('Skills', 'المهارات')}</small><strong>{skills}</strong></span>
      </div>
      <div className={styles.tabs} role="group" aria-label={t('Studio panels', 'لوحات الاستوديو')}>
        {panels.map(([id, en, ar]) => <button key={id} type="button" aria-pressed={panel === id} className={panel === id ? styles.tabActive : ''} onClick={() => setPanel(id)}>{t(en, ar)}</button>)}
      </div>
      <div className={styles.panelBody} data-audit-allow-clip="Console/Terminal in a dedicated tab with a fixed frame and a designed scrollbar">
        {panel === 'source' ? <GeneratedFiles binding={binding} plan={plan} model={model} agent={agent} commit={commit} onSelectPath={selectPath} arabic={arabic} /> : null}
        {panel === 'console' ? <div className={styles.plainPanel}><strong>{t('Console', 'وحدة التحكم')}</strong><p>{characters ? t(`${characters.toLocaleString()} provider characters received (unvalidated stream).`, `تم استلام ${characters.toLocaleString()} حرفًا من المزوّد (تدفق غير مُتحقَّق).`) : t('No provider stream in this session.', 'لا يوجد تدفق مزوّد في هذه الجلسة.')}</p>{streamText ? <pre>{streamText.slice(-800)}</pre> : null}</div> : null}
        {panel === 'artifacts' ? <div className={styles.plainPanel}><strong>{t('Artifacts', 'المقتطفات')}</strong><p>{plan ? t(`${Object.keys(plan).length} plan sections received from a real proposal.`, `تم استلام ${Object.keys(plan).length} أقسام خطة من مقترح حقيقي.`) : t('No artifacts produced in this session.', 'لم تُنتج مقتطفات في هذه الجلسة.')}</p>
          {plan?.generatedProject ? <GeneratedProjectExecution artifact={plan.generatedProject} compact onReceipt={(execution) => dispatch({ type: 'engineering/update', requestId: state.engineering.requestId, patch: { execution } })} /> : null}
        </div> : null}
        {panel === 'logs' ? <div className={styles.plainPanel}><strong>{t('Logs', 'السجلات')}</strong>{state.activity.length ? <ul className={styles.logList}>{state.activity.slice(-6).reverse().map((entry) => <li key={entry.id}><span>{new Date(entry.at).toLocaleTimeString()}</span>{entry.message}</li>)}</ul> : <p>{t('No activity recorded in this session.', 'لم يُسجَّل نشاط في هذه الجلسة.')}</p>}</div> : null}
      </div>
      <PromptComposer draft={draft} onDraft={onDraft} onSubmit={onSubmit} onCancel={onCancel} planning={planning} binding={binding} sourcePaths={sourcePaths} templates={templates} arabic={arabic} />
    </aside>

    <div className={styles.railRow}><NeonTubeRail binding={binding} arabic={arabic} /></div>
  </div>;
}
