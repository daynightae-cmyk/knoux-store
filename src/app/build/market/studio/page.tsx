import type { Metadata } from 'next';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { StudioWorkbench, type StudioTemplate } from '@/components/market-agents/market/studio-workbench';
import { monogram } from '@/components/market-agents/shared/artwork';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog, templateAsset } from '@/lib/market-agents/catalog';

export const metadata: Metadata = {
  title: 'KNOUX Market — creator studio',
  description: 'Inspect any registered package against its real manifest. The authoring runtime is not connected, and the surface states it.',
};

export default function CreatorStudioPage() {
  const templates: StudioTemplate[] = catalog.templates.map((template) => ({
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

  return (
    <div className={styles.route}>
      <SectionMasthead area="market" active="studio" />

      <section className={styles.sectionHead}>
        <div>
          <h1><MgIcon name="palette" size={18} /> Creator Studio</h1>
          <p>
            Design, inspect and prepare a package from the registry. The canvas and inspector are real; the authoring runtime
            that would persist a design is not connected here, so write actions stay disabled and explain themselves.
          </p>
        </div>
        <Link href="/build/market/catalog">Catalogue <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.chips}>
        <Link className={styles.chip} aria-pressed="true" href="/build/market/studio">Design editor</Link>
        <Link className={styles.chip} aria-pressed="false" href="/build/market/remix">Remix Lab</Link>
        <Link className={styles.chip} aria-pressed="false" href="/build/market/catalog">Templates</Link>
        <Link className={styles.chip} aria-pressed="false" href="/build/market/library">My Library</Link>
      </div>

      <StudioWorkbench templates={templates} mode="studio" />

      <div className={styles.statRow}>
        <div className={styles.statCard}><i><MgIcon name="package" size={17} /></i><span><b>{catalog.templates.length}</b><span>Inspectable packages</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="sliders" size={17} /></i><span><b>{catalog.templates.reduce((total, template) => total + template.customizationSlots.length, 0)}</b><span>Declared slots</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="layers" size={17} /></i><span><b>{catalog.categories.length}</b><span>Categories</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="lock" size={17} /></i><span><b>0</b><span>Writable surfaces</span></span></div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHead}><MgIcon name="shieldCheck" size={16} /><h3>What the studio cannot do here</h3></div>
        <ul className={styles.steps}>
          <li>No design document is stored: the registry holds packages, not in-progress authoring state.</li>
          <li>Export is disabled because no build/export worker is connected to this deployment.</li>
          <li>Saving a design would require an authenticated creator account and a storage bucket; neither is configured.</li>
          <li>The canvas still renders the real package artwork and reads the real manifest, so the inspection itself is genuine.</li>
        </ul>
      </div>
    </div>
  );
}