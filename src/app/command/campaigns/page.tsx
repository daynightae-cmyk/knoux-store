'use client';

/**
 * Command Center — Campaign Production Studio.
 *
 * The route is now the studio itself: one surface that carries the client, the
 * channels, the plan, the creative, the preview and the state of the campaign.
 * `CampaignProductionStudio` owns that composition; this file keeps the two
 * things the studio deliberately opens rather than embeds — the review builder
 * and the campaign creation dialog — and the two record surfaces that are
 * evidence rather than composition: the approval record and the performance
 * rows.
 *
 * The lifecycle rules still come from `lib/growth/campaigns.ts`, not from this
 * file. The UI reflects them; it does not implement them.
 */

import { useRef, useState } from 'react';
import Link from 'next/link';
import { CampaignReview } from '@/components/command/studio/CampaignReview';
import { CampaignApproval } from '@/components/command/studio/CampaignApproval';
import { CampaignProductionStudio } from '@/components/command/studio/CampaignProductionStudio';
import { hasUnsavedCampaignReview } from '@/lib/growth/studio';
import { CreateGrowthDraft } from '@/components/command/studio/CreateGrowthDraft';
import { CommandShell } from '@/components/command/CommandShell';
import { areaBySlug } from '@/components/command/navigation';
import {
  EmptyState,
  MetricCell,
  OriginLabel,
  Pane,
  PlatformName,
  Section,
} from '@/components/command/primitives';
import { useWorkspace } from '@/components/command/workspace-context';
import { cueAtmosphere } from '@/components/build/dev/living-atmosphere';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';

import {
  daysInclusive,
  formatBudget,
  nextStates,
} from '@/lib/growth/campaigns';
import {
  CAMPAIGN_OBJECTIVES,
  CAMPAIGN_PLATFORMS,
  CAMPAIGN_STATUS_MEANING,
  type Campaign,
} from '@/lib/growth/types';
import styles from '@/components/command/command.module.css';
import studio from './production.module.css';

export default function CampaignsPage() {
  return <Campaigns />;
}

function Campaigns() {
  const { records, activeClient, isDemoWorkspace, selectedCreativeId, selectCreative } = useWorkspace();
  const language = useSiteLanguage();
  const t = (en: string, ar: string) => resolveRouteCopy(language, en, ar);
  const area = areaBySlug('campaigns')!;
  const campaigns = records.campaigns;
  const rows = records.performanceRows;
  const currency = activeClient.country === 'EG' ? 'EGP' : 'AED';

  const [selectedId, setSelectedId] = useState<string>('');
  const review = useRef<HTMLDialogElement>(null);
  const creation = useRef<HTMLDialogElement>(null);

  const selected =
    campaigns.find((campaign) => campaign.id === selectedId)
    ?? campaigns.find(
      (campaign) =>
        campaign.creativeSetIds.includes(selectedCreativeId) ||
        records.creatives.some((draft) => draft.id === selectedCreativeId && draft.campaignId === campaign.id),
    )
    ?? campaigns[0];

  const awaiting = campaigns.filter((campaign) => campaign.status === 'READY_FOR_REVIEW');

  function selectCampaign(id: string) {
    setSelectedId(id);
    const campaign = campaigns.find((item) => item.id === id);
    if (!campaign) return;
    const creative = records.creatives.find(
      (draft) => draft.campaignId === campaign.id || campaign.creativeSetIds.includes(draft.id),
    );
    if (creative) selectCreative(creative.id);
    if (campaign.id !== selected?.id) cueAtmosphere('confirm');
  }

  return (
    <CommandShell
      area={area}
      production={{ actions: <>
        {isDemoWorkspace && <span className={studio.demoLabel}>{t('Demo workspace', 'مساحة عمل تجريبية')}</span>}
        <Link className={studio.secondary} href="/command/clients">{t('Clients', 'العملاء')}</Link>
      </> }}
      dock={{
        surface: 'campaigns',
        subjectId: selected?.id,
        inputs: { campaignId: selected?.id, objective: selected?.objective, platforms: selected?.platforms },
        contextLine: selected
          ? `${selected.name} · ${selected.status} · ${formatBudget(selected.budgetMinor, selected.currency)}`
          : `${campaigns.length} ${t('campaign(s)', 'حملات')}`,
      }}
      facts={[
        { label: t('Awaiting approval', 'بانتظار الموافقة'), value: String(awaiting.length) },
        { label: t('Approved, not live', 'معتمدة، غير منشورة'), value: String(campaigns.filter((c) => c.status === 'APPROVED').length) },
      ]}
    >
      {!isDemoWorkspace && <dialog ref={creation} className={studio.dialog} aria-label="New campaign">
        <button type="button" className={studio.secondary} onClick={() => creation.current?.close()}>Close</button>
        <CreateGrowthDraft key={activeClient.id} kind="campaign" />
      </dialog>}

      <CampaignProductionStudio
        selectedId={selectedId}
        onSelect={selectCampaign}
        onReview={() => review.current?.showModal()}
        onNewCampaign={() => creation.current?.showModal()}
      />

      {selected && <dialog ref={review} className={studio.dialog} aria-label="Campaign review">
        <button type="button" className={studio.secondary} onClick={() => review.current?.close()}>Close review</button>
        <CampaignReview campaign={selected} />
      </dialog>}

      {selected && (
        <Section title={t('Approval record', 'سجل الموافقة')} note={CAMPAIGN_STATUS_MEANING[selected.status]}>
          <div className={styles.commandGrid2 ?? ''}>
            <Pane title={t('Plan as recorded', 'الخطة كما سُجّلت')}>
              <div className={styles.ccApprovalFacts ?? ''}>
                <Fact label="Client" value={activeClient.name} />
                <Fact label="Objective" value={selected.objective} />
                <Fact label="Budget" value={formatBudget(selected.budgetMinor, selected.currency)} />
                <Fact label="Duration" value={`${daysInclusive(selected.startDate, selected.endDate)} days`} />
                <Fact label="Window" value={`${selected.startDate} → ${selected.endDate}`} />
                <Fact label="Target" value={selected.locations.join(', ') || 'Not specified'} />
              </div>
              <p className={styles.ccPaneBody ?? ''}>
                <strong>Languages:</strong> {selected.languages.join(', ')}
              </p>
              {selected.audienceNotes ? (
                <p className={styles.ccPaneBody ?? ''}>
                  <strong>Audience:</strong> {selected.audienceNotes}
                </p>
              ) : null}
              {selected.conversionTarget ? (
                <p className={styles.ccPaneBody ?? ''}>
                  <strong>Conversion target:</strong> {selected.conversionTarget}
                </p>
              ) : null}
              {selected.landingPageUrl ? (
                <p className={styles.ccPaneBody ?? ''}>
                  <strong>Landing page:</strong> {selected.landingPageUrl}
                </p>
              ) : null}
              <p className={styles.ccPaneBody ?? ''}>
                <strong>Channels:</strong>{' '}
                {selected.platforms.map((platform) => (
                  <PlatformName key={platform} platform={platform} label={platform.replaceAll('_', ' ')} />
                ))}
              </p>
            </Pane>

            <Pane title={t('Lifecycle', 'دورة الحياة')} className={styles.ccApproval ?? ''}>
              <p className={styles.ccPaneBody ?? ''}>
                Status <strong>{selected.status}</strong>. Legal next states:{' '}
                {nextStates(selected.status).join(', ') || 'none — terminal'}.
              </p>

              <ApprovalActions key={`${activeClient.id}:${selected.id}:${selected.updatedAt}`} campaign={selected} />

              <div className={styles.ccApprovalActions ?? ''}>
                <button
                  type="button"
                  className={`${styles.ccButton ?? ''} ${styles.ccButtonPrimary ?? ''}`}
                  disabled
                  title="Launch requires separate authorization and an available provider execution adapter."
                >
                  Launch
                </button>
                <span className={styles.ccMetricMeta ?? ''}>
                  Disabled. No connector call has been made and none can be made in this build.
                </span>
              </div>

              <p className={styles.ccPaneBody ?? ''} style={{ marginTop: 8 }}>
                <strong>Risk level 2</strong> — privileged change. Spending money requires explicit
                approval with disclosed reason, scope, risk and rollback. That is the KNOuX Repair
                safety policy applied to advertising, not a new model.
              </p>
            </Pane>
          </div>
        </Section>
      )}

      <Section title={t('Campaign field vocabulary', 'مفردات حقول الحملة')} note={t('The fields a plan must carry before it can be approved.', 'الحقول التي يجب أن تحملها الخطة قبل اعتمادها.')}>
        <div className={styles.commandGrid3 ?? ''}>
          <MetricCell label="Objectives" value={null} note={CAMPAIGN_OBJECTIVES.join(' · ')} />
          <MetricCell label="Platforms" value={null} note={CAMPAIGN_PLATFORMS.join(' · ')} />
          <MetricCell
            label="Provider campaign ids"
            value={null}
            note={
              Object.keys(selected?.remoteCampaignIds ?? {}).length > 0
                ? `Demo placeholder only: ${Object.values(selected?.remoteCampaignIds ?? {}).join(', ')}`
                : 'None. A provider id exists only after a real creation call.'
            }
          />
        </div>
      </Section>

      <Section title={t('Performance for this client', 'الأداء لهذا العميل')} note={t('Normalised. Absent metrics remain absent.', 'موحّد. المقاييس الغائبة تبقى غائبة.')}>
        {rows.length === 0 ? (
          <EmptyState title={t('No performance rows', 'لا توجد صفوف أداء')} />
        ) : (
          <div tabIndex={0} role="group" aria-label="Scrollable table" className={styles.ccTableWrap ?? ''}>
            <table className={styles.ccTable ?? ''}>
              <thead>
                <tr>
                  <th scope="col">Platform</th>
                  <th scope="col" className={styles.ccTableNum ?? ''}>Spend</th>
                  <th scope="col" className={styles.ccTableNum ?? ''}>Reach</th>
                  <th scope="col" className={styles.ccTableNum ?? ''}>Leads</th>
                  <th scope="col" className={styles.ccTableNum ?? ''}>CPL</th>
                  <th scope="col" className={styles.ccTableNum ?? ''}>ROAS</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td>{row.platformLabel}</td>
                    <Num value={row.metrics.spend} kind="currency" currency={currency} />
                    <Num value={row.metrics.reach} />
                    <Num value={row.metrics.leads} />
                    <Num value={row.derived.costPerLead} kind="currency" currency={currency} />
                    <Num value={row.derived.roas} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </CommandShell>
  );
}

/**
 * Approval controls.
 *
 * Each action asks the transition table whether the move is legal and renders
 * the refusal verbatim when it is not. That is why the Approve button on a
 * campaign already marked APPROVED explains itself rather than just being grey.
 */
function ApprovalActions({ campaign }: { campaign: Campaign }) {
  const { activeClient, records, studioEdits, campaignPlans, isDemoWorkspace } = useWorkspace();
  const staged = campaignPlans.find(plan => plan.id === campaign.id);
  const plan = staged?.updatedAt === campaign.updatedAt ? staged : campaign;
  return <CampaignApproval campaign={campaign} demo={isDemoWorkspace} unsaved={hasUnsavedCampaignReview(campaign, plan, records.creatives, studioEdits, activeClient.website)} />;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.ccApprovalFact ?? ''}>
      <span className={styles.ccApprovalFactLabel ?? ''}>{label}</span>
      <span className={styles.ccApprovalFactValue ?? ''}>{value}</span>
    </div>
  );
}

function Num({
  value,
  kind = 'number',
  currency = 'AED',
}: {
  value: { value: number; origin: string } | null | undefined;
  kind?: 'currency' | 'number';
  currency?: string;
}) {
  if (!value) return <td className={`${styles.ccTableNum ?? ''} ${styles.ccTableAbsent ?? ''}`}>Not reported</td>;
  const text =
    kind === 'currency'
      ? `${currency} ${value.value.toFixed(2)}`
      : value.value.toLocaleString('en-AE', { maximumFractionDigits: 0 });
  return (
    <td className={styles.ccTableNum ?? ''}>
      {text}
      {value.origin === 'FIXTURE' ? <OriginLabel origin="FIXTURE" /> : null}
    </td>
  );
}
