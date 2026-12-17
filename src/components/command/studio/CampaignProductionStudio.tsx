'use client';

/**
 * Campaign Production Studio.
 *
 * The owner Growth references describe one surface rather than three: the
 * client and the campaign at the top, the channels that would carry the money,
 * the plan, the creative, a live preview, the state of the campaign and the
 * workflow it is standing in. This component is that composition, built out of
 * the workspace state that already exists — the staged plan, the creative
 * edits, the connection records and the lifecycle table.
 *
 * Two rules run through it:
 *
 *  1. Nothing here invents a value. A budget is the campaign's own
 *     `budgetMinor`, a connection state is the stored connection record, the
 *     preview is the same `PlacementPreview` the Creative Studio renders, and
 *     the workflow position is derived from `nextStates()` — not from a
 *     progress bar that was drawn to look finished.
 *  2. Nothing here can spend or publish. The publish step stays disabled and
 *     says why, exactly as the approval panel does.
 */

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AdPreviewTheatre } from './AdPreviewTheatre';
import { CommandIcon } from '../CommandIcon';
import { useWorkspace } from '../workspace-context';
import { CodeBadge, ConnectionBadge, EmptyState, OriginLabel, PlatformMark } from '../primitives';
import { PLACEMENTS, brandViolations } from '@/lib/growth/studio';
import { daysInclusive, formatBudget, nextStates } from '@/lib/growth/campaigns';
import {
  CAMPAIGN_OBJECTIVES,
  CAMPAIGN_STATUS_MEANING,
  type Campaign,
  type CampaignObjective,
  type CampaignPlatform,
  type CampaignStatus,
  type PlatformId,
} from '@/lib/growth/types';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import styles from './campaign-studio.module.css';

/* ------------------------------------------------------------ channel maps */

/**
 * The connector that would actually serve each campaign channel.
 *
 * A campaign records the *surface* it runs on; a connection record is stored
 * against the *account* that would spend. Google Search is served by a Google
 * Ads account and Google Business Profile is its own account, so the studio
 * reads the connection that would gate the spend rather than a channel name
 * that matches nothing.
 */
const CHANNEL_CONNECTOR: Record<CampaignPlatform, PlatformId> = {
  facebook: 'facebook',
  instagram: 'instagram',
  google_search: 'google_ads',
  google_maps: 'google_business',
  youtube: 'youtube',
};

const CHANNEL_LABEL: Record<CampaignPlatform, { en: string; ar: string }> = {
  facebook: { en: 'Meta · Facebook', ar: 'ميتا · فيسبوك' },
  instagram: { en: 'Meta · Instagram', ar: 'ميتا · إنستغرام' },
  google_search: { en: 'Google Ads · Search', ar: 'إعلانات جوجل · بحث' },
  google_maps: { en: 'Google · Business Profile', ar: 'جوجل · ملف النشاط' },
  youtube: { en: 'YouTube', ar: 'يوتيوب' },
};

const OBJECTIVE_LABEL: Record<CampaignObjective, { en: string; ar: string }> = {
  WHATSAPP: { en: 'WhatsApp enquiries', ar: 'استفسارات واتساب' },
  LEADS: { en: 'Leads', ar: 'عملاء محتملون' },
  CALLS: { en: 'Calls', ar: 'مكالمات' },
  WEBSITE: { en: 'Website visits', ar: 'زيارات الموقع' },
  AWARENESS: { en: 'Brand awareness', ar: 'التوعية بالعلامة' },
  BOOKINGS: { en: 'Bookings', ar: 'حجوزات' },
  SALES: { en: 'Sales', ar: 'مبيعات' },
};

const STATUS_TONE: Record<CampaignStatus, 'live' | 'warn' | 'bad' | 'info' | 'demo' | 'neutral'> = {
  DRAFT: 'neutral',
  READY_FOR_REVIEW: 'warn',
  CHANGES_REQUESTED: 'warn',
  APPROVED: 'info',
  LAUNCH_PENDING: 'info',
  LIVE: 'live',
  PAUSED: 'neutral',
  COMPLETED: 'neutral',
  FAILED: 'bad',
};

/** Where a campaign stands in the five-step workflow. */
function workflowIndex(status: CampaignStatus): number {
  if (status === 'READY_FOR_REVIEW') return 1;
  if (status === 'APPROVED') return 2;
  if (status === 'LAUNCH_PENDING') return 3;
  if (status === 'LIVE' || status === 'PAUSED' || status === 'COMPLETED') return 4;
  return 0;
}

export function CampaignProductionStudio({
  selectedId,
  onSelect,
  onReview,
  onNewCampaign,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
  onReview: () => void;
  onNewCampaign: () => void;
}) {
  const language = useSiteLanguage();
  const t = (en: string, ar: string) => resolveRouteCopy(language, en, ar);
  const {
    records,
    activeClient,
    clients,
    setActiveClientId,
    isDemoWorkspace,
    selectedCreativeId,
    selectCreative,
    studioEdits,
    editCreative,
    placement,
    setPlacement,
    campaignPlans,
    stageCampaign,
  } = useWorkspace();

  const campaigns = campaignPlans;
  const plan = campaigns.find((campaign) => campaign.id === selectedId) ?? campaigns[0] ?? null;
  const [pulse, setPulse] = useState(0);

  const creatives = useMemo(
    () =>
      plan
        ? records.creatives.filter(
            (draft) => draft.campaignId === plan.id || plan.creativeSetIds.includes(draft.id),
          )
        : [],
    [records.creatives, plan],
  );
  const creative = creatives.find((draft) => draft.id === selectedCreativeId) ?? creatives[0] ?? null;
  const edit = creative ? studioEdits[creative.id] : undefined;

  // A campaign and its creative have to agree. When the operator moves to a
  // campaign whose creative is not the one currently selected, the selection
  // follows the campaign instead of leaving a stale preview on screen.
  useEffect(() => {
    if (!plan) return;
    if (creatives.length > 0 && !creatives.some((draft) => draft.id === selectedCreativeId)) {
      selectCreative(creatives[0].id);
    }
  }, [plan, creatives, selectedCreativeId, selectCreative]);

  function chooseCampaign(id: string) {
    onSelect(id);
    const next = campaigns.find((campaign) => campaign.id === id);
    const linked = records.creatives.filter(
      (draft) => draft.campaignId === id || Boolean(next?.creativeSetIds.includes(draft.id)),
    );
    if (linked[0]) selectCreative(linked[0].id);
    setPulse((value) => value + 1);
  }

  function chooseClient(id: string) {
    onSelect('');
    setActiveClientId(id);
    setPulse((value) => value + 1);
  }

  const smooth = (id: string) => {
    const node = document.getElementById(id);
    if (!node) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    node.querySelector<HTMLElement>('input, select, textarea, button')?.focus({ preventScroll: true });
  };

  if (!plan) {
    return (
      <div className={styles.studio}>
        <EmptyState title={t('No campaigns', 'لا توجد حملات')}>
          {t(
            'A campaign starts as a draft and becomes spendable only through a recorded approval.',
            'تبدأ الحملة كمسودة، ولا تصبح قابلة للإنفاق إلا عبر موافقة مسجّلة.',
          )}
        </EmptyState>
      </div>
    );
  }

  const days = daysInclusive(plan.startDate, plan.endDate);
  const violations = edit ? brandViolations(edit, activeClient.brand.forbiddenClaims) : [];
  const channels = plan.platforms;
  const connected = channels.filter((channel) => {
    const connection = records.connections.find(
      (record) => record.platform === CHANNEL_CONNECTOR[channel],
    );
    return connection?.state === 'CONNECTED' && connection.origin !== 'FIXTURE';
  });

  const hasCreativeCopy = creatives.some((draft) => Boolean(studioEdits[draft.id]?.creative.headline));
  const approved = ['APPROVED', 'LAUNCH_PENDING', 'LIVE', 'PAUSED', 'COMPLETED'].includes(plan.status);
  const published = ['LIVE', 'PAUSED', 'COMPLETED'].includes(plan.status);
  const waitingApproval = plan.status === 'READY_FOR_REVIEW';

  const gates = [
    {
      key: 'design',
      label: t('Design', 'التصميم'),
      state: hasCreativeCopy ? 'done' : 'wait',
      note: hasCreativeCopy
        ? t('A linked creative carries a headline.', 'إبداع مرتبط يحمل عنواناً.')
        : t('No linked creative carries a headline yet.', 'لا يوجد إبداع مرتبط بعنوان بعد.'),
    },
    {
      key: 'budget',
      label: t('Budget', 'إدارة الميزانية'),
      state: plan.budgetMinor > 0 && days > 0 ? 'done' : 'wait',
      note:
        plan.budgetMinor > 0 && days > 0
          ? `${formatBudget(plan.budgetMinor, plan.currency)} · ${days} ${t('days', 'يوماً')}`
          : t('A budget and a valid window are required.', 'الميزانية ومدة صالحة مطلوبتان.'),
    },
    {
      key: 'approval',
      label: t('Client approval', 'موافقة العميل'),
      state: approved ? 'done' : waitingApproval ? 'wait' : 'idle',
      note: approved
        ? t('A named human approved this plan.', 'وقد وقّع إنسان مُسمّى على هذه الخطة.')
        : waitingApproval
          ? t('Submitted. Waiting on a named approver.', 'مُرسل. في انتظار معتمد مُسمّى.')
          : t('Not submitted for review yet.', 'لم تُرسل للمراجعة بعد.'),
    },
    {
      key: 'publish',
      label: t('Publishing barrier', 'جدار النشر'),
      state: published ? 'done' : 'bad',
      note: published
        ? t('A provider reported this campaign as serving.', 'أبلغ المزود عن تقديم الحملة.')
        : t(
            'Publishing stays unavailable: no provider execution adapter is configured in this build.',
            'النشر غير متاح: لا يوجد موصل تنفيذ للمزوّد في هذه النسخة.',
          ),
    },
  ] as const;

  const readiness = Math.round((gates.filter((gate) => gate.state === 'done').length / gates.length) * 100);
  const step = workflowIndex(plan.status);

  return (
    <section className={styles.studio} aria-label={t('Campaign production studio', 'استوديو إنتاج الحملات')}>
      <header className={styles.head}>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>KNOuX Growth / Studio / Campaigns</span>
          <h2>{t('Campaign Production Studio', 'استوديو إنتاج الحملات')}</h2>
          <p>
            {t(
              'Client, channels, plan, creative, preview and approval state in one working surface. Every value below is read from this workspace; nothing here publishes or spends.',
              'العميل والمنصات والخطة والإبداع والمعاينة وحالة الموافقة في مساحة عمل واحدة. كل قيمة هنا مقروءة من مساحة العمل هذه؛ ولا شيء هنا ينشر أو ينفق.',
            )}
          </p>
        </div>
        <div className={styles.headMarks}>
          <span className={styles.badge}>{t('Campaign Production Studio', 'استوديو إنتاج الحملات')}</span>
          <span className={`${styles.badge} ${styles.badgeState}`}>
            {isDemoWorkspace ? 'DEMO / FIXTURE' : 'STORED WORKSPACE'} · NOT PUBLISHED
          </span>
        </div>
      </header>

      <div className={styles.deck}>
        {/* ------------------------------------------------------- column A */}
        <div className={styles.column}>
          <section className={styles.card} aria-labelledby="studio-session">
            <header className={styles.cardHead}>
              <CommandIcon code="05" />
              <h3 id="studio-session">{t('Client & campaign', 'العميل والحملة')}</h3>
              <span className={styles.hint}>{t('Session', 'الجلسة')}</span>
            </header>
            <div className={styles.cardBody}>
              <div className={styles.clientRail} role="group" aria-label={t('Clients', 'العملاء')}>
                {clients.map((client) => {
                  const isActive = client.id === activeClient.id;
                  return (
                    <button
                      type="button"
                      key={client.id}
                      className={styles.clientCard}
                      aria-pressed={isActive}
                      onClick={() => chooseClient(client.id)}
                    >
                      <span
                        className={styles.clientMark}
                        aria-hidden="true"
                        style={
                          {
                            '--mark-a': client.brand.colors[0] ?? 'var(--bg-2)',
                            '--mark-b': client.brand.colors[1] ?? 'var(--brand)',
                          } as CSSProperties
                        }
                      >
                        {client.name.slice(0, 1)}
                      </span>
                      <span className={styles.clientMeta}>
                        <strong>{client.name}</strong>
                        <small>
                          {client.businessCategory} · {client.city}
                        </small>
                      </span>
                      <span className={styles.clientBadge} data-origin={client.origin}>
                        {client.origin === 'FIXTURE' ? 'DEMO' : 'LIVE'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <label className={styles.field}>
                <span>{t('Campaign', 'الحملة')}</span>
                <select value={plan.id} onChange={(event) => chooseCampaign(event.target.value)}>
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className={styles.buttonRow}>
                <button
                  type="button"
                  className={`${styles.button} ${styles.buttonPrimary}`}
                  disabled={isDemoWorkspace}
                  title={
                    isDemoWorkspace
                      ? 'Demo workspace: creating a campaign requires a live workspace.'
                      : undefined
                  }
                  onClick={onNewCampaign}
                >
                  + {t('New campaign', 'حملة جديدة')}
                </button>
                <Link className={`${styles.button} ${styles.buttonGhost}`} href="/command/clients">
                  {t('Clients & brands', 'العملاء والعلامات')}
                </Link>
              </div>
              {isDemoWorkspace && (
                <p className={styles.note}>
                  {t(
                    'Demo workspace. Values are demonstration data and no campaign can be created or published here.',
                    'مساحة عمل تجريبية. القيم بيانات توضيحية ولا يمكن إنشاء أو نشر حملة هنا.',
                  )}
                </p>
              )}
            </div>
          </section>

          <section className={styles.card} id="campaign-studio-plan" aria-labelledby="studio-plan">
            <header className={styles.cardHead}>
              <CommandIcon code="13" />
              <h3 id="studio-plan">{t('Plan', 'الخطة')}</h3>
              <span className={styles.hint}>
                <CodeBadge tone={STATUS_TONE[plan.status]}>{plan.status.replaceAll('_', ' ')}</CodeBadge>
              </span>
            </header>
            <div className={styles.cardBody}>
              <div className={styles.pair}>
                <label className={styles.field}>
                  <span>{t('Objective', 'الهدف')}</span>
                  <select
                    value={plan.objective}
                    onChange={(event) =>
                      stageCampaign(plan.id, { objective: event.target.value as CampaignObjective })
                    }
                  >
                    {CAMPAIGN_OBJECTIVES.map((objective) => (
                      <option key={objective} value={objective}>
                        {t(OBJECTIVE_LABEL[objective].en, OBJECTIVE_LABEL[objective].ar)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  <span>{t('Conversion action', 'إجراء التحويل')}</span>
                  <input
                    value={plan.conversionTarget ?? ''}
                    onChange={(event) => stageCampaign(plan.id, { conversionTarget: event.target.value })}
                  />
                </label>
              </div>
              <div className={styles.triple}>
                <label className={styles.field}>
                  <span>{t('Media budget', 'ميزانية الإعلان')}</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={Number.isFinite(plan.budgetMinor) ? (plan.budgetMinor / 100).toFixed(2) : ''}
                    onChange={(event) => {
                      const major = Number(event.target.value);
                      stageCampaign(plan.id, {
                        budgetMinor: Number.isFinite(major) && major > 0 ? Math.round(major * 100) : 0,
                      });
                    }}
                  />
                </label>
                <label className={styles.field}>
                  <span>{t('Currency', 'العملة')}</span>
                  <select
                    value={plan.currency}
                    onChange={(event) =>
                      stageCampaign(plan.id, { currency: event.target.value as Campaign['currency'] })
                    }
                  >
                    {(['AED', 'EGP', 'USD'] as const).map((currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  <span>{t('Duration', 'مدة الحملة')}</span>
                  <input
                    value={days > 0 ? `${days} ${t('days', 'يوم')}` : t('No valid window', 'لا توجد مدة صالحة')}
                    readOnly
                    aria-readonly="true"
                  />
                </label>
              </div>
              <div className={styles.pair}>
                <label className={`${styles.field} ${styles.dateField}`}>
                  <span>{t('Start date', 'تاريخ البداية')}</span>
                  <input
                    type="date"
                    value={plan.startDate}
                    onChange={(event) => stageCampaign(plan.id, { startDate: event.target.value })}
                  />
                </label>
                <label className={`${styles.field} ${styles.dateField}`}>
                  <span>{t('End date', 'تاريخ النهاية')}</span>
                  <input
                    type="date"
                    value={plan.endDate}
                    onChange={(event) => stageCampaign(plan.id, { endDate: event.target.value })}
                  />
                </label>
              </div>
              <label className={styles.field}>
                <span>{t('Audience', 'الجمهور المستهدف')}</span>
                <textarea
                  rows={3}
                  value={plan.audienceNotes ?? ''}
                  onChange={(event) => stageCampaign(plan.id, { audienceNotes: event.target.value })}
                />
                <small>
                  {plan.locations.length > 0
                    ? `${t('Geography', 'الجغرافيا')}: ${plan.locations.join(' · ')}`
                    : t('No geography set. A plan cannot be approved without one.', 'لم تُحدَّد جغرافيا. لا تُعتمد خطة بدونها.')}
                </small>
              </label>
              <div className={styles.buttonRow}>
                <button
                  type="button"
                  className={`${styles.button} ${styles.buttonPrimary}`}
                  onClick={onReview}
                >
                  {t('Edit plan & review', 'تعديل الخطة ومراجعتها')}
                </button>
                <span className={styles.fieldLabel}>
                  {t('Legal next states', 'الحالات التالية القانونية')}:{' '}
                  {nextStates(plan.status).join(' · ') || t('none — terminal', 'لا شيء — نهائية')}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* ------------------------------------------------------- column B */}
        <div className={styles.column}>
          <section className={styles.card} aria-labelledby="studio-creative">
            <header className={styles.cardHead}>
              <CommandIcon code="08" />
              <h3 id="studio-creative">{t('Creative assets', 'الأصول الإبداعية')}</h3>
              <span className={styles.hint}>{creatives.length}</span>
            </header>
            <div className={styles.cardBody}>
              {creatives.length === 0 ? (
                <p className={styles.note}>
                  {t(
                    'No creative is linked to this campaign. The preview stays empty rather than showing a substitute.',
                    'لا يوجد إبداع مرتبط بهذه الحملة. تبقى المعاينة فارغة بدل عرض بديل.',
                  )}
                </p>
              ) : (
                <div className={styles.assetStrip} role="group" aria-label={t('Creative assets', 'الأصول الإبداعية')}>
                  {creatives.map((draft) => {
                    const draftEdit = studioEdits[draft.id];
                    return (
                      <button
                        type="button"
                        className={styles.asset}
                        key={draft.id}
                        aria-pressed={draft.id === creative?.id}
                        onClick={() => selectCreative(draft.id)}
                      >
                        <span
                          className={styles.assetVisual}
                          aria-hidden="true"
                          style={
                            {
                              '--asset-a': activeClient.brand.colors[0] ?? 'var(--bg-2)',
                              '--asset-b': activeClient.brand.colors[1] ?? 'var(--brand)',
                            } as CSSProperties
                          }
                        >
                          {draft.mediaUrl ? (
                            <Image src={draft.mediaUrl} alt="" fill sizes="180px" unoptimized />
                          ) : (
                            <span className={styles.assetEmpty}>{t('No media', 'بلا وسائط')}</span>
                          )}
                        </span>
                        <span className={styles.assetFormat}>{draft.format.replaceAll('_', ' ')}</span>
                        <strong>{draftEdit?.creative.headline || draft.concept}</strong>
                        <small>
                          {draft.status} · {draft.origin === 'FIXTURE' ? 'DEMO' : 'LIVE'}
                        </small>
                      </button>
                    );
                  })}
                </div>
              )}
              {creative && edit && (
                <label className={styles.field}>
                  <span>{t('Ad copy', 'نص الإعلان')}</span>
                  <textarea
                    rows={4}
                    value={edit.creative.primaryText ?? ''}
                    onChange={(event) =>
                      editCreative(creative.id, { creative: { primaryText: event.target.value } })
                    }
                  />
                  <small>
                    {edit.creative.primaryText?.length ?? 0} {t('characters', 'حرفاً')} ·{' '}
                    {t('local revision', 'مراجعة محلية')} {edit.revision}
                  </small>
                </label>
              )}
              {violations.length > 0 && (
                <p className={styles.channelNote} role="alert">
                  {t('Forbidden claim', 'ادعاء ممنوع')}: {violations.join(' · ')}
                </p>
              )}
            </div>
          </section>

          <section className={styles.card} aria-labelledby="studio-placements">
            <header className={styles.cardHead}>
              <CommandIcon code="01" />
              <h3 id="studio-placements">{t('Placements', 'أماكن العرض')}</h3>
              <span className={styles.hint}>{t('Shared with the preview', 'مشتركة مع المعاينة')}</span>
            </header>
            <div className={styles.cardBody}>
              <div className={styles.placementGrid} role="group" aria-label={t('Placements', 'أماكن العرض')}>
                {PLACEMENTS.map((item) => (
                  <button
                    type="button"
                    className={styles.placement}
                    key={item.id}
                    aria-pressed={placement === item.id}
                    onClick={() => setPlacement(item.id)}
                  >
                    <strong>{item.label}</strong>
                    <small>{item.ratio}</small>
                  </button>
                ))}
              </div>
              <p className={styles.note}>
                {t(
                  'A placement changes the preview and the creative editor together. It does not claim platform compatibility.',
                  'مكان العرض يغيّر المعاينة ومحرّر الإبداع معاً. وهو لا يدّعي توافق المنصة.',
                )}
              </p>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="studio-channels">
            <header className={styles.cardHead}>
              <CommandIcon code="04" />
              <h3 id="studio-channels">{t('Connected channels', 'المنصات المتصلة')}</h3>
              <span className={styles.hint}>
                {connected.length}/{channels.length} {t('ready', 'جاهزة')}
              </span>
            </header>
            <div className={styles.cardBody}>
              {channels.length === 0 ? (
                <p className={styles.note}>
                  {t(
                    'No channel is selected. An approver cannot see where the money would go.',
                    'لم تُحدَّد أي منصة. لا يمكن للمعتمد معرفة أين سيُنفق المال.',
                  )}
                </p>
              ) : (
                <div className={styles.channelGrid}>
                  {channels.map((channel) => {
                    const connector = CHANNEL_CONNECTOR[channel];
                    const connection = records.connections.find(
                      (record) => record.platform === connector,
                    );
                    const state = connection?.state ?? 'NOT_CONNECTED';
                    return (
                      <article className={styles.channel} key={channel}>
                        <span className={styles.channelMark} aria-hidden="true">
                          <PlatformMark platform={connector} />
                        </span>
                        <strong>{t(CHANNEL_LABEL[channel].en, CHANNEL_LABEL[channel].ar)}</strong>
                        <span className={styles.channelState}>
                          {connection ? (
                            <ConnectionBadge state={state} />
                          ) : (
                            <span className={`${styles.stateDot} ${styles.stateIdle}`}>
                              {t('Not connected', 'غير متصل')}
                            </span>
                          )}
                        </span>
                        {connection?.lastError ? (
                          <span className={styles.channelNote}>{connection.lastError}</span>
                        ) : (
                          <span className={styles.channelNote}>
                            {t('No stored credential for this account.', 'لا يوجد اعتماد مخزّن لهذا الحساب.')}
                          </span>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
              <Link className={`${styles.button} ${styles.buttonGhost}`} href="/command/connections">
                {t('Manage connections', 'إدارة الاتصالات')} ↗
              </Link>
            </div>
          </section>
        </div>

        {/* ------------------------------------------------------- column C */}
        <div className={`${styles.column} ${styles.columnSide}`}>
          <div className={styles.previewHolder}>
            <AdPreviewTheatre campaignId={plan.id} presentation="production" />
          </div>

          <section className={styles.card} id="campaign-studio-status" aria-labelledby="studio-status">
            <header className={styles.cardHead}>
              <CommandIcon code="06" />
              <h3 id="studio-status">{t('Campaign status', 'حالة الحملة')}</h3>
              <span className={styles.hint}>
                <OriginLabel origin={plan.origin} />
              </span>
            </header>
            <div className={styles.cardBody}>
              <ul className={styles.statusList}>
                {gates.map((gate) => (
                  <li className={styles.statusItem} key={gate.key}>
                    <span
                      className={`${styles.statusMark} ${
                        gate.state === 'done'
                          ? styles.stateOk
                          : gate.state === 'wait'
                            ? styles.stateWait
                            : gate.state === 'bad'
                              ? styles.stateBad
                              : styles.stateIdle
                      }`}
                      aria-hidden="true"
                    >
                      {gate.state === 'done' ? '✓' : gate.state === 'wait' ? '…' : gate.state === 'bad' ? '✕' : '·'}
                    </span>
                    <strong>{gate.label}</strong>
                    <small>{gate.note}</small>
                  </li>
                ))}
              </ul>
              <div className={styles.readiness}>
                <span className={styles.readinessRing} style={{ '--value': readiness } as CSSProperties}>
                  <span>{readiness}%</span>
                </span>
                <span className={styles.readinessText}>
                  <strong>{t('Campaign readiness', 'جاهزية الحملة')}</strong>
                  <span>
                    {t(
                      'Measured from the gates above: design, budget, approval and publishing. It is not a performance figure.',
                      'محسوبة من البوابات أعلاه: التصميم والميزانية والموافقة والنشر. وهي ليست مؤشر أداء.',
                    )}
                  </span>
                </span>
              </div>
              <p className={styles.note}>{CAMPAIGN_STATUS_MEANING[plan.status]}</p>
            </div>
          </section>
        </div>
      </div>

      <section className={styles.workflow} aria-labelledby="studio-workflow">
        <div className={styles.workflowHead}>
          <h3 id="studio-workflow">{t('Workflow', 'سير العمل')}</h3>
          <span>{t('Draft → Review → Approval → Publish → Results', 'المسودة ← المراجعة ← الموافقة ← النشر ← النتائج')}</span>
        </div>
        <ol className={styles.workflowRail} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {[
            {
              key: 'draft',
              name: t('Draft', 'المسودة'),
              sub: t('Build the plan', 'بناء الخطة'),
              action: () => smooth('campaign-studio-plan'),
            },
            {
              key: 'review',
              name: t('Review', 'المراجعة'),
              sub: t('Freeze a snapshot', 'تثبيت لقطة'),
              action: onReview,
            },
            {
              key: 'approval',
              name: t('Client approval', 'موافقة العميل'),
              sub: t('A named human signs', 'توقيع إنسان مُسمّى'),
              action: () => smooth('campaign-studio-status'),
            },
            {
              key: 'publish',
              name: t('Publish', 'النشر'),
              sub: t('Connector required', 'يتطلب موصلاً'),
              action: null,
            },
            {
              key: 'results',
              name: t('Results', 'النتائج'),
              sub: t('Reported metrics', 'مقاييس مُبلّغ عنها'),
              action: null,
              href: '/command/analytics',
            },
          ].map((item, index) => {
            const state = index < step ? 'done' : index === step ? 'active' : 'todo';
            const body = (
              <>
                <span className={styles.stepName}>
                  <span className={styles.stepIndex}>{String(index + 1).padStart(2, '0')}</span>
                  {item.name}
                </span>
                <small>{item.sub}</small>
              </>
            );
            return (
              <li key={item.key}>
                {item.href ? (
                  <Link className={styles.step} data-state={state} href={item.href}>
                    {body}
                  </Link>
                ) : item.action ? (
                  <button type="button" className={styles.step} data-state={state} onClick={item.action}>
                    {body}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.step}
                    data-state={state}
                    disabled
                    title="Publishing requires a provider execution adapter. None is configured in this build, so this step cannot be completed here."
                  >
                    {body}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <footer className={styles.footer}>
        <strong>{plan.name}</strong>
        <span>
          {formatBudget(plan.budgetMinor, plan.currency)} · {days} {t('days', 'يوم')} ·{' '}
          {plan.status.replaceAll('_', ' ')}
        </span>
        <span>
          {t('No platform was called.', 'لم يتم استدعاء أي منصة.')}
          {pulse > 0 ? ` · ${t('selection', 'اختيار')} ${pulse}` : ''}
        </span>
      </footer>
    </section>
  );
}
