import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from '@/components/market-agents/market-agents.module.css';
import { Artwork, monogram } from '@/components/market-agents/shared/artwork';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { catalog, relatedTemplates, templateAsset, templateBySlug } from '@/lib/market-agents/catalog';
import type { MarketAsset } from '@/lib/market-agents/types';

const RIGHTS: { key: string; label: string }[] = [
  { key: 'personalUse', label: 'Personal use' },
  { key: 'commercialUse', label: 'Commercial use' },
  { key: 'modification', label: 'Modification' },
  { key: 'derivativeWorks', label: 'Derivative works' },
  { key: 'redistribution', label: 'Redistribution' },
  { key: 'resale', label: 'Resale' },
  { key: 'attribution', label: 'Attribution required' },
  { key: 'sourceDistribution', label: 'Source distribution' },
  { key: 'sublicensing', label: 'Sublicensing' },
  { key: 'aiAssistedModification', label: 'AI-assisted modification' },
];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const template = templateBySlug(slug);
  if (!template) return { title: 'Template not found — KNOUX Market' };
  return {
    title: `${template.name} — KNOUX Market`,
    description: template.documentation ?? `${template.name}, a KNOUX first-party template in ${template.category}.`,
  };
}

export function generateStaticParams() {
  return catalog.templates.map((template) => ({ slug: template.slug }));
}

export default async function TemplateDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const template = templateBySlug(slug);
  if (!template) notFound();

  const art: MarketAsset | null = templateAsset(slug);
  const related = relatedTemplates(template, 3);
  const rights = template.licenseRights ?? {};

  return (
    <div className={styles.route}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/build/market">Market</Link>
        <span>/</span>
        <Link href="/build/market/catalog">Catalogue</Link>
        <span>/</span>
        <span aria-current="page">{template.name}</span>
      </nav>

      <section className={styles.detailHero}>
        <div>
          <span className={styles.heroKicker}><i aria-hidden="true" />{template.category}</span>
          <h1 className={styles.detailTitle}>{template.name}</h1>
          <p className={styles.detailLede}>
            {template.documentation ?? `${template.name} is a registered ${template.category.toLowerCase()} package. Its manifest declares ${template.technologies.length} technologies and ${template.customizationSlots.length} customisation slots.`}
          </p>
          <div className={styles.badgeRow} style={{ marginTop: 12 }}>
            <span className={styles.badge} data-tone="gold">v{template.version}</span>
            <span className={styles.badge} data-tone="violet">{template.license}</span>
            <span className={styles.badge} data-tone="muted">{template.registryStatus}</span>
            <span className={styles.badge} data-tone="muted">{template.ownerType.replace('_', ' ')}</span>
          </div>
        </div>
        <div className={styles.detailArtWrap}>
          <Artwork asset={art} monogram={monogram(template.name)} label={template.category} icon="layout" sizes="(max-width: 980px) 90vw, 34vw" />
        </div>
      </section>

      <div className={styles.columns}>
        <div style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }}>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="layers" size={16} /><h3>Capabilities</h3><small>{template.technologies.length} technologies</small></div>
            <div className={styles.tags}>
              {template.technologies.map((technology) => <span key={technology} className={styles.tag}>{technology}</span>)}
              {!template.technologies.length ? <span className={styles.note}>The manifest declares no technology list.</span> : null}
            </div>
            <div className={styles.specList}>
              <div><dt>Frameworks</dt><dd>{template.frameworks.join(', ') || 'Not declared'}</dd></div>
              <div><dt>Compatibility</dt><dd>{template.compatibility?.frameworks.map((entry) => `${entry.name}${entry.minVersion ? ` ≥ ${entry.minVersion}` : ''}`).join(', ') || 'Not declared'}</dd></div>
              <div><dt>Entry point</dt><dd>{template.entryPoint ?? 'Not declared'}</dd></div>
              <div><dt>Runtime</dt><dd>{template.targetRuntime ?? 'Not declared'}</dd></div>
              <div><dt>Requirements</dt><dd>{Object.entries(template.requirements ?? {}).map(([key, value]) => `${key} ${value}`).join(' · ') || 'Not declared'}</dd></div>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="download" size={16} /><h3>Installation</h3></div>
            <ol className={styles.steps}>
              {template.installSteps.map((step) => <li key={step}>{step}</li>)}
              {!template.installSteps.length ? <li>The manifest records no install steps for this package.</li> : null}
            </ol>
            <div className={styles.panelHead} style={{ marginTop: 6 }}><MgIcon name="settings" size={16} /><h3>Use</h3></div>
            <ol className={styles.steps}>
              {template.useSteps.map((step) => <li key={step}>{step}</li>)}
              {!template.useSteps.length ? <li>The manifest records no usage steps for this package.</li> : null}
            </ol>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="sliders" size={16} /><h3>Customisation slots</h3><small>{template.customizationSlots.length}</small></div>
            <div className={styles.slotTable}>
              {template.customizationSlots.map((slot) => (
                <div key={slot.id} className={styles.slotRow}>
                  <strong>{slot.label}</strong>
                  <span>{slot.description || 'No description recorded.'}</span>
                  <em>{slot.type}</em>
                </div>
              ))}
              {!template.customizationSlots.length ? <p className={styles.note}>This manifest declares no customisation slots.</p> : null}
            </div>
          </section>
        </div>

        <div style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }}>
          <aside className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="download" size={16} /><h3>Acquire</h3></div>
            <div className={styles.empty} style={{ padding: '20px 14px' }}>
              <MgIcon name="lock" size={22} />
              <strong>Marketplace checkout is not connected</strong>
              <p>Installing or purchasing requires the marketplace account service, which this deployment does not configure. No button here pretends to work.</p>
            </div>
            <p className={styles.note}>The package record above is complete enough to inspect locally: manifest, licence and slots are real.</p>
          </aside>

          <aside className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="key" size={16} /><h3>Licence rights</h3><small>{template.license}</small></div>
            <div className={styles.rightsGrid}>
              {RIGHTS.filter((right) => typeof (rights as Record<string, unknown>)[right.key] === 'boolean').map((right) => (
                <span key={right.key} className={styles.right} data-on={(rights as Record<string, unknown>)[right.key] ? 'true' : 'false'}>
                  <i aria-hidden="true" />
                  {right.label}
                </span>
              ))}
            </div>
            {template.remixPermissions ? (
              <p className={styles.note}>
                Remix {template.remixPermissions.allowed ? 'allowed' : 'not allowed'}
                {template.remixPermissions.conditions.length ? ` · ${template.remixPermissions.conditions.join(' · ')}` : ''}
              </p>
            ) : null}
          </aside>
        </div>
      </div>

      {related.length ? (
        <>
          <section className={styles.sectionHead}>
            <div><h2><MgIcon name="shapes" size={17} /> Related in {template.category}</h2></div>
            <Link href={`/build/market/catalog?category=${template.categorySlug}`}>View category <MgIcon name="arrow" size={12} /></Link>
          </section>
          <div className={styles.rowThree}>
            {related.map((entry) => (
              <article key={entry.slug} className={styles.card}>
                <div className={styles.cardArt}>
                  <Artwork asset={templateAsset(entry.slug)} monogram={monogram(entry.name)} label={entry.category} icon="layout" />
                </div>
                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{entry.name}</h3>
                  <p className={styles.cardText}>{entry.technologies.slice(0, 3).join(' · ')}</p>
                  <div className={styles.cardFoot}>
                    <span className={styles.cardMeta}>v{entry.version}</span>
                    <Link className={styles.cardLink} href={`/build/market/templates/${entry.slug}`}>Open <MgIcon name="arrow" size={12} /></Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}