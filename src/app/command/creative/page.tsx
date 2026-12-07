'use client';

/**
 * Command Center — Creative Studio.
 *
 * Every AI output here is an editable draft. That is enforced in the data model
 * (`aiGenerated`, `status: 'DRAFT'`) and restated on screen, because a draft
 * that reads as final copy is how a forbidden claim reaches a client.
 *
 * The brand panel is shown alongside the drafts rather than behind a link,
 * because the forbidden-claims list is what a copywriter needs open while
 * writing, not after.
 */

import { AdPreviewTheatre } from '@/components/command/studio/AdPreviewTheatre';
import { CreateGrowthDraft } from '@/components/command/studio/CreateGrowthDraft';
import { CommandShell } from '@/components/command/CommandShell';
import { areaBySlug } from '@/components/command/navigation';
import { Pane, Section } from '@/components/command/primitives';
import { useWorkspace } from '@/components/command/workspace-context';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';

import styles from '@/components/command/command.module.css';

export default function CreativePage() {
  return <Creative />;
}

function Creative() {
  const { records, activeClient } = useWorkspace();
  const language = useSiteLanguage();
  const t = (en: string, ar: string) => resolveRouteCopy(language, en, ar);
  const area = areaBySlug('creative')!;
  const creatives = records.creatives;

  return (
    <CommandShell
      area={area}
      dock={{
        surface: 'creative-studio',
        contextLine: `${activeClient.name} · ${creatives.length} ${t('draft(s)', 'مسودات')} · ${creatives.filter((c) => c.aiGenerated).length} ${t('AI-generated', 'مولّدة بالذكاء الاصطناعي')}`,
      }}
      facts={[
        { label: t('Drafts', 'المسودات'), value: String(creatives.length) },
        { label: t('Approved', 'معتمدة'), value: String(creatives.filter((c) => c.status === 'APPROVED').length) },
      ]}
    >
      <CreateGrowthDraft key={activeClient.id} kind="creative" />
      <AdPreviewTheatre />
      <Section title={t('Brand context', 'سياق العلامة التجارية')} note={t('What constrains every draft below.', 'ما يقيّد كل مسودة أدناه.')}>
        <div className={styles.commandGrid3 ?? ''}>
          <Pane title={t('Forbidden claims', 'الادعاءات الممنوعة')}>
            <ul className={styles.ccPaneList ?? ''}>
              {activeClient.brand.forbiddenClaims.map((claim) => (
                <li key={claim} style={{ display: 'flex', gap: 8 }}>
                  <span aria-hidden="true" style={{ color: 'var(--cc-red)' }}>
                    ×
                  </span>
                  <span>{claim}</span>
                </li>
              ))}
            </ul>
          </Pane>

          <Pane title={t('Register', 'النبرة والأسلوب')}>
            <p className={styles.ccPaneBody ?? ''}>{activeClient.brand.tone}</p>
            {activeClient.brand.arabicStyle ? (
              <p className={styles.ccPaneBody ?? ''}>
                <strong>AR:</strong> {activeClient.brand.arabicStyle}
              </p>
            ) : null}
            {activeClient.brand.englishStyle ? (
              <p className={styles.ccPaneBody ?? ''}>
                <strong>EN:</strong> {activeClient.brand.englishStyle}
              </p>
            ) : null}
          </Pane>

          <Pane title={t('Approved assets', 'الأصول المعتمدة')}>
            <ul className={styles.ccPaneList ?? ''}>
              {activeClient.brand.approvedAssets.map((asset) => (
                <li key={asset}>{asset}</li>
              ))}
            </ul>
            {activeClient.brand.previousWinningCreativeIds.length > 0 ? (
              <p className={styles.ccPaneBody ?? ''} style={{ marginTop: 6, fontSize: 12 }}>
                <strong>{t('Previously winning:', 'أعمال ناجحة سابقة:')}</strong>{' '}
                {activeClient.brand.previousWinningCreativeIds.join(', ')}
              </p>
            ) : null}
          </Pane>
        </div>
      </Section>


    </CommandShell>
  );
}
