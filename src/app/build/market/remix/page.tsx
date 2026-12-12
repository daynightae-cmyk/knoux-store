import type { Metadata } from 'next';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { StudioWorkbench, type StudioTemplate } from '@/components/market-agents/market/studio-workbench';
import { monogram } from '@/components/market-agents/shared/artwork';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog, templateAsset } from '@/lib/market-agents/catalog';

export const metadata: Metadata = {
  title: 'KNOUX Market — remix lab',
  description: 'Read a package licence and its customisation slots before remixing. Remix execution requires an authoring runtime that is not connected here.',
};

export default function RemixLabPage() {
  const templates: StudioTemplate[] = catalog.templates
    .filter((template) => template.remixPermissions?.allowed)
    .map((template) => ({
      slug: template.slug,
      name: template.name,
      category: template.category,
      version: template.version,
      license: template.license,
      entryPoint: template.entryPoint ?? '',
      technologies: template.technologies,
      frameworks: template.frameworks,
      slots: template.customizationSlots.map((slot) => ({ id: slot.id, label: slot.label, type: slot.type })),
      art: templateAsset(template.slug),
      monogram: monogram(template.name),
    }));

  const remixable = catalog.templates.filter((template) => template.remixPermissions?.allowed);

  return (
    <div className={styles.route}>
      <SectionMasthead area="market" active="remix" />

      <section className={styles.sectionHead}>
        <div>
          <h1><MgIcon name="move" size={18} /> Remix Lab</h1>
          <p>
            {remixable.length} of {catalog.templates.length} registered packages allow remix. Each one is listed with the
            conditions its licence actually records — attribution, notice preservation, derivative rules.
          </p>
        </div>
        <Link href="/build/market/catalog">Catalogue <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.chips}>
        <Link className={styles.chip} aria-pressed="true" href="/build/market/remix">AI remix</Link>
        <Link className={styles.chip} aria-pressed="false" href="/build/market/studio">Design editor</Link>
        <Link className={styles.chip} aria-pressed="false" href="/build/market/catalog">Templates</Link>
        <Link className={styles.chip} aria-pressed="false" href="/build/market/library">My Library</Link>
      </div>

      <StudioWorkbench templates={templates} mode="remix" />

      <div className={styles.columns}>
        <section className={styles.panel}>
          <div className={styles.panelHead}><MgIcon name="key" size={16} /><h3>Remix conditions recorded by the registry</h3></div>
          <div className={styles.slotTable}>
            {remixable.slice(0, 8).map((template) => (
              <div key={template.slug} className={styles.slotRow}>
                <strong>{template.name}</strong>
                <span>{(template.remixPermissions?.conditions ?? []).join(' · ') || 'No condition recorded'}</span>
                <em>{template.license}</em>
              </div>
            ))}
          </div>
          <p className={styles.note}>
            These conditions come from each manifest&apos;s <code>remixPermissions</code>. They are the licence text the package ships with,
            not an interpretation this page made.
          </p>
        </section>

        <aside className={styles.panel}>
          <div className={styles.panelHead}><MgIcon name="lock" size={16} /><h3>Execution</h3></div>
          <div className={styles.empty} style={{ padding: '20px 14px' }}>
            <MgIcon name="lock" size={22} />
            <strong>Remix execution is not connected</strong>
            <p>Applying a remix needs the authoring runtime and an authenticated operator. Neither exists on this deployment, so the action is disabled rather than faked.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}