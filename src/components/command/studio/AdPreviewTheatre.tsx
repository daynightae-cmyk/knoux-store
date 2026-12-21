'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { PLACEMENTS, brandViolations, destinationValid, beginEdit, type StudioEdit, type PlacementId } from '@/lib/growth/studio';
import { previewMedia } from '@/lib/growth/media';
import { useWorkspace } from '../workspace-context';
import { CommandIcon } from '../CommandIcon';
import { trapDialogFocus } from '../dialog-focus';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import styles from './studio.module.css';

export function PlacementPreview({ edit, clientName, placement, safe = false, ratio, mediaUrl, mediaKind, mediaPending = false }: { edit: StudioEdit; clientName: string; placement: PlacementId; safe?: boolean; ratio?: string; mediaUrl?: string | null; mediaKind?: 'IMAGE' | 'VIDEO' | null; mediaPending?: boolean }) {
  const preset = PLACEMENTS.find((item) => item.id === placement)!;
  const creative = edit.creative;
  const language = useSiteLanguage();
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const { url: resolved, kind } = previewMedia({ selectedAssetId: edit.mediaAssetId, originalAssetId: creative.mediaAssetId, originalUrl: creative.mediaUrl, originalKind: creative.mediaKind, resolvedUrl: mediaUrl, resolvedKind: mediaKind });
  const media = resolved && failedSource === resolved
    ? <div className={styles.media} style={{ aspectRatio: ratio ?? preset.ratio }} role="status"><p>Media could not be loaded. Refresh the private media library or select another asset.</p></div>
    : resolved && kind === 'VIDEO' && !preset.formats.includes('MP4')
    ? <div className={styles.media} style={{ aspectRatio: ratio ?? preset.ratio }}><p>This placement requires an image. Select a video placement to preview this asset.</p></div>
    : resolved
    ? <div className={styles.media} style={{ aspectRatio: ratio ?? preset.ratio, position: 'relative' }}>{kind === 'VIDEO' ? <video key={resolved} src={resolved} controls playsInline preload="metadata" onError={() => setFailedSource(resolved)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} aria-label={`${clientName} creative video`} /> : <Image key={resolved} src={resolved} alt={`${clientName} creative`} fill sizes="(max-width: 650px) 90vw, 400px" onError={() => setFailedSource(resolved)} style={{ objectFit: 'cover' }} unoptimized />}{safe && <div className={styles.safe}>Composition guide · not a verified platform safe zone</div>}</div>
    : <div className={styles.media} style={{ aspectRatio: ratio ?? preset.ratio }}><svg viewBox="0 0 180 180" aria-hidden="true"><path d="M90 12 158 51v78l-68 39-68-39V51z M90 12v156 M22 51l136 78 M158 51 22 129" /></svg><span>{edit.mediaAssetId ? mediaPending ? 'LOADING MEDIA' : 'MEDIA UNAVAILABLE' : 'EMPTY ASSET SLOT'}</span><small>{edit.mediaAssetId ? 'Media selected · loading or unavailable' : edit.asset ? `${edit.asset} · reference only; no resolved media URL` : 'No approved media selected'}</small>{safe && <div className={styles.safe}>Composition guide · not a verified platform safe zone</div>}</div>;
  const copy = <p className={styles.copy}>{creative.primaryText || 'Primary copy appears here'}</p>;
  /**
   * The headline is the title of the previewed composition, and it is exposed
   * as a heading inside a labelled region: the theatre announces what it is
   * showing, and the copy being previewed is its own title.
   */
  const headline = <h3>{creative.headline || creative.concept}</h3>;
  const destination = <span className={styles.destination} dir="ltr">{destinationValid(edit.destination) ? new URL(edit.destination).hostname : 'Destination not configured'}</span>;
  return <article className={`${styles.ad} ${styles[preset.kind]}`} dir={edit.locale === 'ar' ? 'rtl' : 'ltr'} aria-label={`${preset.label} design preview`}>
    <header><span className={styles.avatar}>{clientName.slice(0, 1)}</span><div><strong>{clientName}</strong><small>{resolveRouteCopy(language, 'DESIGN PREVIEW · NOT PUBLISHED', 'معاينة تصميم · غير منشور')}</small></div><span aria-hidden="true">···</span></header>
    {preset.kind === 'search' ? <div className={styles.searchBody}><small>Sponsored · local text approximation</small>{destination}{headline}{copy}<p>{creative.description}</p></div> : preset.kind === 'message' ? <div className={styles.messageBody}><small>Local business message composition</small>{headline}{copy}<span>{creative.cta}</span>{destination}</div> : <>
      {preset.kind === 'feed' && copy}
      {media}
      {preset.kind === 'vertical' ? <div className={styles.overlay}>{placement !== 'tiktok' && headline}{copy}<span>{creative.cta}</span></div> : <div className={styles.adFooter}>{destination}{headline}{preset.kind === 'video' && copy}<span className={styles.cta}>{creative.cta || 'Choose CTA'}</span></div>}
    </>}
  </article>;
}

const TABS = ['Creative', 'Copy', 'Assets', 'Placements', 'Audience', 'Budget', 'Tracking', 'Approval'] as const;
type TheatreProps = { campaignId?: string; presentation?: 'production'; onReview?: () => void };

export function AdPreviewTheatre({ campaignId, presentation, onReview }: TheatreProps) {
  const workspace = useWorkspace();
  return <Theatre key={`${workspace.activeClient.id}:${campaignId ?? 'studio'}`} campaignId={campaignId} presentation={presentation} onReview={onReview} />;
}

function Theatre({ campaignId, presentation, onReview }: TheatreProps) {
  const production = presentation === 'production';
  const editor = useRef<HTMLDialogElement>(null);
  const { activeClient, records, studioEdits, selectedCreativeId, selectCreative, editCreative, placement, setPlacement, isDemoWorkspace, campaignPlans } = useWorkspace();
  const language = useSiteLanguage();
  const prod = (en: string, ar: string) => resolveRouteCopy(language, en, ar);
  const [tab, setTab] = useState<typeof TABS[number]>('Copy');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('updated');
  const [safe, setSafe] = useState(false);
  const [compare, setCompare] = useState(false);
  const [zoom, setZoom] = useState('100');
  const [aspect, setAspect] = useState('preset');
  const fullscreen = useRef<HTMLDialogElement>(null);
  type MediaItem = { id: string; fileName: string; mimeType: string; kind: 'IMAGE' | 'VIDEO'; url: string | null; urlState: string };
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [mediaState, setMediaState] = useState<'idle' | 'loading' | 'uploading' | 'saving' | 'error'>(isDemoWorkspace ? 'idle' : 'loading');
  const [mediaError, setMediaError] = useState('');
  const [libraryError, setLibraryError] = useState('');
  const [savedDrafts, setSavedDrafts] = useState<Record<string, { revision: number; updatedAt: string }>>({});
  const creatives = records.creatives.filter((item) => !campaignId || item.campaignId === campaignId || records.campaigns.find((campaign) => campaign.id === campaignId)?.creativeSetIds.includes(item.id));
  const current = creatives.find((item) => item.id === selectedCreativeId) ?? creatives[0];
  const edit = current ? studioEdits[current.id] : undefined;
  const preset = PLACEMENTS.find((item) => item.id === placement)!;
  const campaign = campaignPlans.find((item) => item.id === (campaignId ?? edit?.creative.campaignId));
  const violations = edit ? brandViolations(edit, activeClient.brand.forbiddenClaims) : [];
  const patch = (value: Parameters<typeof editCreative>[1]) => current && editCreative(current.id, value);
  const label = (en: string, ar: string) => edit?.locale === 'ar' || language === 'ar' ? ar : en;
  const live = !isDemoWorkspace;
  useEffect(() => {
    if (!live || !activeClient) return undefined;
    let cancelled = false;
    const refresh = async () => {
      try {
        const response = await fetch(`/api/growth/media?clientId=${encodeURIComponent(activeClient.id)}&selectedAssetId=${encodeURIComponent(edit?.mediaAssetId ?? '')}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Library unavailable (${response.status}).`);
        const payload = await response.json() as { assets?: MediaItem[] };
        if (!cancelled) { setMediaItems(payload.assets ?? []); setLibraryError(''); setMediaState(previous => previous === 'loading' ? 'idle' : previous); }
      } catch (error) {
        if (!cancelled) { setMediaState(previous => previous === 'loading' ? 'idle' : previous); setLibraryError(error instanceof Error ? error.message : 'Library failed.'); }
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 4 * 60 * 1000);
    window.addEventListener('focus', refresh);
    return () => { cancelled = true; window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [live, activeClient, edit?.mediaAssetId]);
  const upload = async (file: File) => {
    setMediaState('uploading'); setMediaError('');
    try {
      const form = new FormData();
      form.set('clientId', activeClient.id); form.set('file', file);
      const response = await fetch('/api/growth/media', { method: 'POST', body: form });
      const payload = await response.json() as { asset?: MediaItem; reason?: string };
      if (!response.ok || !payload.asset) throw new Error(payload.reason ?? `Upload refused (${response.status}).`);
      setMediaItems((items) => [payload.asset as MediaItem, ...items]);
      patch({ mediaAssetId: (payload.asset as MediaItem).id });
      setMediaState('idle');
    } catch (error) { setMediaState('error'); setMediaError(error instanceof Error ? error.message : 'Upload failed.'); }
  };
  const save = async () => {
    if (!edit || !current) return;
    setMediaState('saving'); setMediaError('');
    try {
      const response = await fetch('/api/growth/creatives', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          id: current.id, expectedUpdatedAt: savedDrafts[current.id]?.updatedAt ?? edit.baseUpdatedAt, clientId: activeClient.id, campaignId: current.campaignId,
          concept: edit.creative.concept, headline: edit.creative.headline,
          primaryText: edit.creative.primaryText, description: edit.creative.description,
          cta: edit.creative.cta, languages: edit.creative.languages,
          mediaAssetId: edit.mediaAssetId, destination: edit.destination,
        }),
      });
      const payload = await response.json() as { reason?: string; draft?: { updated_at: string } };
      if (!response.ok || !payload.draft) throw new Error(payload.reason ?? `Save refused (${response.status}).`);
      setSavedDrafts(previous => ({ ...previous, [current.id]: { revision: edit.revision, updatedAt: payload.draft!.updated_at } }));
      setMediaState('idle');
    } catch (error) { setMediaState('error'); setMediaError(error instanceof Error ? error.message : 'Save failed.'); }
  };
  const preview = (original = false) => {
    if (!edit || !current) return null;
    const source = original ? beginEdit(current, campaign?.landingPageUrl ?? activeClient.website ?? '') : edit;
    const assetId = original ? current.mediaAssetId : edit.mediaAssetId;
    const asset = mediaItems.find(item => item.id === assetId);
    const url = asset?.url ?? null;
    const kind = asset?.kind ?? null;
    return <PlacementPreview edit={source} clientName={activeClient.name} placement={placement} safe={safe} ratio={aspect === 'preset' ? undefined : aspect} mediaUrl={url} mediaKind={kind} mediaPending={mediaState === 'loading'} />;
  };
  if (!edit || !current) return <div className={styles.empty}><h2>No creative linked to this workspace</h2><p>Select a client with an authorized draft. No sample is substituted for missing live records.</p></div>;
  const deviceControls = (<div className={styles.deviceBar}><label>Zoom<select value={zoom} onChange={(event) => setZoom(event.target.value)}><option value="75">75%</option><option value="100">Fit / 100%</option></select></label><label>Aspect<select value={aspect} onChange={(event) => setAspect(event.target.value)} disabled={!['feed'].includes(preset.kind)}><option value="preset">{preset.ratio}</option><option value="1 / 1">1:1</option><option value="4 / 5">4:5</option></select></label><button type="button" aria-pressed={safe} onClick={() => setSafe(!safe)}>Guides</button><button type="button" aria-pressed={compare} onClick={() => setCompare(!compare)}>Compare source</button><button type="button" onClick={() => fullscreen.current?.showModal()}>Expand preview</button></div>);
  const navigationPanel = (
    <aside className={styles.studioNav} aria-label="Studio controls">{TABS.map((item, index) => <button key={item} type="button" aria-pressed={tab === item} onClick={() => setTab(item)}><CommandIcon code={['08', '04', '08', '01', '05', '02', '13', '14'][index]} />{item}</button>)}<div className={styles.library}><label>Find draft<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search copy…" /></label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{['DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED'].map((item) => <option key={item}>{item}</option>)}</select></label><label>Sort<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="updated">Latest updated</option><option value="name">Concept</option></select></label>{creatives.filter((item) => (status === 'all' || item.status === status) && `${item.concept} ${studioEdits[item.id]?.creative.headline}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => sort === 'name' ? a.concept.localeCompare(b.concept) : b.updatedAt.localeCompare(a.updatedAt)).map((item) => <button className={styles.draftButton} key={item.id} type="button" aria-pressed={current.id === item.id} onClick={() => selectCreative(item.id)}>{item.concept}<small>{item.status} · {item.format}</small></button>)}</div></aside>
  );
  const inspectorPanel = (
    <aside className={styles.inspector} dir={edit.locale === 'ar' ? 'rtl' : 'ltr'}><span className={styles.eyebrow}>{tab.toUpperCase()} / {activeClient.name}</span>
        {(tab === 'Copy' || tab === 'Creative') && <><label>{label('Copy language', 'لغة المحتوى')}<select aria-label="Copy language" value={edit.locale} onChange={(event) => patch({ locale: event.target.value as 'ar' | 'en' })}><option value="en">English</option><option value="ar">العربية</option></select></label><label>{label('Headline', 'العنوان')}<input aria-label="Headline" value={edit.creative.headline ?? ''} maxLength={500} onChange={(event) => patch({ creative: { headline: event.target.value } })} /><small>{edit.creative.headline?.length ?? 0} characters · local count</small></label><label>{label('Primary copy', 'النص الأساسي')}<textarea aria-label="Primary copy" rows={6} value={edit.creative.primaryText ?? ''} maxLength={4000} onChange={(event) => patch({ creative: { primaryText: event.target.value } })} /><small>{edit.creative.primaryText?.length ?? 0} characters</small></label><label>{label('Call to action', 'الدعوة لاتخاذ إجراء')}<input aria-label="Call to action" value={edit.creative.cta ?? ''} maxLength={120} onChange={(event) => patch({ creative: { cta: event.target.value } })} /></label><label>{label('Description', 'الوصف')}<textarea value={edit.creative.description ?? ''} onChange={(event) => patch({ creative: { description: event.target.value } })} /></label></>}
        {tab === 'Assets' && <><h3>Media library</h3><label>Upload:<input type='file' accept='image/jpeg,image/png,image/webp,video/mp4' disabled={!live || mediaState === 'uploading'} onChange={(event) => { const f = event.target.files?.[0]; if (f) void upload(f); event.target.value = ''; }} /></label><label>Attached media:<select value={edit.mediaAssetId ?? ''} onChange={(event) => patch({ mediaAssetId: event.target.value || null })}><option value="">Empty asset slot</option>{mediaItems.map((item) => <option key={item.id} value={item.id}>{item.fileName} · {item.urlState}</option>)}</select></label>{mediaState === 'loading' && <p role='status'>Loading media library…</p>}{libraryError && <p role='alert'>{libraryError}</p>}{mediaError && <p role='alert'>{mediaError}</p>}{!live && <p>Demo workspace: upload requires a live workspace.</p>}<button type='button' disabled={!live || mediaState === 'saving' || edit.revision === 0 || savedDrafts[current.id]?.revision === edit.revision} onClick={() => void save()}>{mediaState === 'saving' ? 'Saving…' : 'Save draft with media'}</button><label>Legacy reference:<select value={edit.asset} onChange={(event) => patch({ asset: event.target.value })}><option value=''>Empty asset slot</option>{activeClient.brand.approvedAssets.map((a) => <option key={a}>{a}</option>)}</select></label><p>References are stored privately per client and delivered via short-lived signed URLs. Unresolved references stay labelled UNRESOLVED.</p><h3>Brand system</h3><div className={styles.swatches}>{activeClient.brand.colors.map((color) => <span key={color} style={{ background: /^#[0-9a-f]{3,8}$/i.test(color) ? color : 'var(--text-3)' }} title={color} />)}</div><p>{activeClient.brand.fonts.join(' · ')}</p></>}
        {tab === 'Placements' && <><h3>{preset.label}</h3><p>{preset.hidden}</p><p>Inspect alternative layouts above. Compatibility needs provider review; a preview does not establish publishing support.</p></>}
        {tab === 'Audience' && <><h3>Campaign audience</h3><p>{campaign?.locations.join(', ') || 'No linked campaign geography'}</p><p>{campaign?.audienceNotes || 'Audience notes not reported'}</p><p>{campaign?.languages.join(' / ')}</p></>}
        {tab === 'Budget' && <><h3>Client-paid media</h3><p>{campaign ? `${campaign.currency} ${(campaign.budgetMinor / 100).toFixed(2)}` : 'No linked campaign budget'}</p><p>KNOuX service fees are separate. Edit budget in Campaigns; no spend occurs here.</p></>}
        {(tab === 'Tracking' || tab === 'Copy') && <label>{label('Destination URL', 'رابط الوجهة')}<input aria-label="Destination URL" type="url" dir="ltr" value={edit.destination} onChange={(event) => patch({ destination: event.target.value })} aria-invalid={!destinationValid(edit.destination)} />{!destinationValid(edit.destination) && <small role="status">Enter an HTTPS URL without credentials.</small>}</label>}
        {tab === 'Approval' && <><h3>{edit.revision > 0 ? 'Local changes need a new review' : current.status}</h3><p>Local revisions are not approved or saved. Review the exact campaign and copy together in Campaigns. A named authorized reviewer and durable write boundary are required.</p><Link href="/command/campaigns">Open campaign review</Link></>}
        <div className={styles.checks}><strong>{label('Brand checks', 'فحص العلامة')}</strong>{violations.length ? violations.map((claim) => <p role="alert" key={claim}>Forbidden claim: {claim}</p>) : <p>No exact forbidden-phrase match. Human review still required.</p>}<details><summary>Brand rules</summary><p>{activeClient.brand.tone}</p><ul>{activeClient.brand.forbiddenClaims.map((claim) => <li key={claim}>{claim}</li>)}</ul></details></div>
      </aside>
  );

  return <section className={styles.theatre} data-production-theatre={production || undefined} aria-label="Ad Preview Theatre">
    <div className={styles.toolbar}><div>{!production && <span className={styles.eyebrow}>{prod('GROWTH OS / CREATIVE INSTRUMENT', 'نظام النمو / أداة الإبداع')}</span>}<h2>{production ? prod('Final preview', 'المعاينة النهائية') : prod('Ad Preview Theatre', 'مسرح معاينة الإعلان')}</h2></div><span className={styles.state}>{isDemoWorkspace ? prod('DEMO / FIXTURE', 'بيئة تجريبية') : prod('STORED SOURCE', 'مصدر محفوظ')} · {prod('NOT PUBLISHED', 'غير منشور')}</span></div>
    {production ? <div className={styles.productionControls}>
      <label>{prod('Ad placement', 'موضع الإعلان')}<select value={placement} onChange={(event) => { setPlacement(event.target.value as PlacementId); setAspect('preset'); }}>
        {PLACEMENTS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
      <button type="button" onClick={() => fullscreen.current?.showModal()}>{prod('Expand preview ↗', 'توسيع المعاينة ↗')}</button>
    </div> : <div className={styles.placementBar} role="tablist" aria-label="Ad placement">{PLACEMENTS.map((item, index) => <button key={item.id} type="button" role="tab" id={`placement-${item.id}`} aria-controls="studio-canvas" aria-selected={placement === item.id} tabIndex={placement === item.id ? 0 : -1} onClick={() => { setPlacement(item.id); setAspect('preset'); }} onKeyDown={(event) => { if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) { event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? PLACEMENTS.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + PLACEMENTS.length) % PLACEMENTS.length; setPlacement(PLACEMENTS[next].id); setAspect('preset'); document.getElementById(`placement-${PLACEMENTS[next].id}`)?.focus(); } }}>{item.label}</button>)}</div>}
    <div className={styles.body}>
      {!production && navigationPanel}
      <div className={styles.canvasColumn}>{!production && deviceControls}
        <div id="studio-canvas" role={production ? "region" : "tabpanel"} aria-label={production ? preset.label + " preview" : undefined} aria-labelledby={production ? undefined : `placement-${placement}`} className={styles.canvas} style={{ '--preview-scale': Number(zoom) / 100 } as React.CSSProperties}><div className={compare ? styles.comparison : styles.single}>{compare && <div><span className={styles.version}>Stored source · {current.updatedAt}</span>{preview(true)}</div>}<div><span className={styles.version}>{label('Local revision', 'مراجعة محلية')} {edit.revision} · {edit.locale.toUpperCase()}</span>{preview()}</div></div></div>
        {!production && <div className={styles.spec}><strong>{preset.label} · {aspect === 'preset' ? preset.ratio : aspect}</strong><span>{preset.formats} · {preset.hidden}</span><p>Local DOM layout approximation. Not an official platform renderer or format validator. Guides are compositional only; verify current provider specifications before export. No reach, delivery or performance is predicted.</p></div>}
      </div>
      {!production && inspectorPanel}

    </div>
    {production && <>
      <div className={styles.productionActions}>
        <button type="button" onClick={() => editor.current?.showModal()}>{prod('Edit creative', 'تعديل الإبداع')}</button>
        <button type="button" aria-pressed={compare} onClick={() => setCompare(!compare)}>{prod('Compare source', 'مقارنة المصدر')}</button>
        {onReview && <button type="button" onClick={onReview}>{prod('Campaign review', 'مراجعة الحملة')}</button>}
      </div>
      <dialog ref={editor} className={styles.editorDialog} aria-label="Creative editor">
        <header><h2>{prod('Edit campaign creative', 'تعديل إبداع الحملة')}</h2><button type="button" onClick={() => editor.current?.close()}>{prod('Close editor', 'إغلاق المحرر')}</button></header>
        {deviceControls}
        <div className={styles.editorLayout}>{navigationPanel}{inspectorPanel}</div>
      </dialog>
    </>}
    <footer className={styles.activity} aria-live="polite"><strong>{savedDrafts[current.id]?.revision === edit.revision ? label('SAVED · durable draft', 'تم حفظ المسودة') : edit.revision > 0 ? 'NOT SAVED · local edits' : 'READ-ONLY SOURCE'}</strong><span>{isDemoWorkspace ? 'Demo editing only' : 'Draft persistence via /api/growth/creatives'} · revision {edit.revision} · {current.id}</span><span>Selection shared with Creative, Campaigns & Social. No platform called.</span></footer>
    <dialog ref={fullscreen} className={styles.fullscreen} aria-label="Expanded design preview" onKeyDown={trapDialogFocus} onClick={(event) => { if (event.target === event.currentTarget) fullscreen.current?.close(); }}><button type="button" onClick={() => fullscreen.current?.close()}>{prod('Close preview', 'إغلاق المعاينة')}</button><p>{resolveRouteCopy(language, 'DESIGN PREVIEW · NOT PUBLISHED', 'معاينة تصميم · غير منشور')}</p>{preview()}</dialog>
  </section>;
}
