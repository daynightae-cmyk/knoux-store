import Link from 'next/link';
import { PageIntro } from '@/components/PageIntro';
import { SignalRail } from '@/components/DivisionShell';
import { DivisionBridge, NextLink, RevealGroup } from '@/components/blocks';
import { CapabilityMatrix, SystemsStudio } from '@/components/WebSystems';
import { pageMetadata } from '@/lib/metadata';
import { engineeringStages, webSystems } from '@/data/services';
import { webSystemBlueprints } from '@/data/services-field';
import { TrackOnView } from '@/components/TrackOnView';
import { SystemBlueprint } from '@/components/spatial/SystemBlueprint';
import { WebExplodedScene } from '@/components/web/WebExplodedScene';
import styles from './web.module.css';

export const metadata = pageMetadata(
  'Web Engineering',
  'KNOuX Web Engineering organised by system type: corporate sites, e-commerce, web applications, portals, admin systems and interactive experiences.',
  '/web',
);

type WebPageProps = { searchParams: Promise<{ system?: string | string[] }> };

export default async function WebPage({ searchParams }: WebPageProps) {
  const { system } = await searchParams;
  const initialSystem = Array.isArray(system) ? system[0] : system;
  return (
    <main id="main-content" className={styles.page} tabIndex={-1} aria-label="Web systems studio">
      <TrackOnView event={{ type: 'division_opened', division: 'web', route: '/web' }} />
      <PageIntro
        index="03"
        label="Web"
        title="Systems, not"
        italic="pages."
        description="KNOuX web engineering is organised by what the system has to do. No prices, no delivery windows, no client counts — those are agreed per project, not published as claims."
      />
      <section className={`shell ${styles.studio}`} id="systems" aria-labelledby="web-systems-title">
        <h2 className="visually-hidden" id="web-systems-title">Web Systems Studio</h2>
        <SystemsStudio systems={webSystems} initialSystem={initialSystem} key={initialSystem ?? 'default'} />
      </section>
      <SignalRail division="web" path="/web" />

      <section className="shell" style={{ paddingBlock: 'clamp(42px, 6vw, 92px)' }}><SystemBlueprint systems={webSystemBlueprints()} /></section>

      <section className="shell" id="matrix" style={{ paddingBottom: 'clamp(80px, 9vw, 150px)', scrollMarginTop: 80 }}>
        <div className="block-head">
          <div>
            <span className="label label--signal">CAPABILITY MATRIX</span>
            <h2 className="block-head__title">
              One vocabulary,
              <br />
              five divisions.
            </h2>
          </div>
          <p className="block-head__aside">
            Capabilities are shared across the institution. A capability with a marker in more than one column can be
            delivered either way, and the choice is a scoping decision rather than a sales one.
          </p>
        </div>
        <details className="evidence-disclosure"><summary>VIEW CAPABILITY MATRIX</summary><div style={{ marginTop: 34 }}>
          <CapabilityMatrix />
        </div></details>
      </section>

      <RevealGroup>
        <section className="shell" id="types" style={{ paddingBlock: 'clamp(42px, 6vw, 92px)' }} aria-labelledby="web-types-title">
          <div className="block-head">
            <div>
              <span className="label label--signal">SYSTEM TYPES</span>
              <h2 className="block-head__title" id="web-types-title" dir="ltr">
                Indexed by
                <br />
                what it does.
              </h2>
            </div>
            <p className="block-head__aside" dir="auto">
              Six system types cover most of what KNOuX builds — and every one of them runs through the same four
              engineering stages, stacked here in the order a visitor meets them.
            </p>
          </div>
          <WebExplodedScene systems={webSystems} stages={engineeringStages} />
          {/* Canonical detail links stay in the page HTML for crawlers and
              assistive tech without repeating the type list on screen. */}
          <nav className="visually-hidden" aria-label="Web system dossiers">
            {webSystems.map((system) => (
              <Link key={system.id} href={`/web/${system.slug}`}>
                {system.title}
              </Link>
            ))}
          </nav>
        </section>
      </RevealGroup>

      <section className="shell" style={{ paddingBottom: 'clamp(80px, 9vw, 150px)' }}>
        <DivisionBridge
          label="ACROSS DIVISIONS"
          title="Ready to acquire customers for it?"
          body="A build is only half a system. KNOuX Growth covers campaign structure, measurement and the content that gives a site something to be found for."
          href="/growth"
          action="KNOuX Growth"
        />
        <div style={{ marginTop: 60 }}>
          <NextLink label="Next division" name="Growth" href="/growth" />
        </div>
      </section>
    </main>
  );
}
