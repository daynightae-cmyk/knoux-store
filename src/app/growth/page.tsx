import { GrowthExperience } from '@/components/growth/GrowthExperience';
import { SignalRail } from '@/components/DivisionShell';
import { DivisionBridge, NextLink, RevealGroup } from '@/components/blocks';
import { SiteText } from '@/components/i18n/SiteText';
import { BudgetScope, GrowthFlow } from '@/components/GrowthFlow';
import { pageMetadata } from '@/lib/metadata';
import { growthModules } from '@/data/growth';
import { growthSignalChannels } from '@/data/growth-field';
import { TrackOnView } from '@/components/TrackOnView';
import { SignalField } from '@/components/spatial/SignalField';
import { ProcessArchitecture } from '@/components/ProcessArchitecture';

export const metadata = pageMetadata(
  'Growth',
  'KNOuX Growth: campaign strategy, account and campaign setup, conversion tracking, creative preparation, optimisation and reporting across Google, Meta, social, content and SEO.',
  '/growth',
);

export default function GrowthPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <TrackOnView event={{ type: 'division_opened', division: 'growth', route: '/growth' }} />
      <GrowthExperience />
      <SignalRail division="growth" path="/growth" />
      <div className="shell"><ProcessArchitecture kind="growth" /></div>

      <section className="shell" id="channels" style={{ paddingTop: 'clamp(40px, 5vw, 80px)' }}>
        <RevealGroup>
          <div className="block-head">
            <div>
              <span className="label label--signal">CHANNELS</span>
              <h2 className="block-head__title">
                <SiteText en="Five channels," />
                <br />
                <SiteText en="one method." />
              </h2>
            </div>
            <p className="block-head__aside">
              <SiteText en="Each channel is a distinct discipline with its own prerequisites and outputs. The method underneath them is shared." />
            </p>
          </div>
        </RevealGroup>
        <SignalField channels={growthSignalChannels()} />
      </section>

      <section className="shell" id="flow" style={{ paddingTop: 'clamp(40px, 5vw, 80px)', paddingBottom: 'clamp(32px, 4vw, 56px)', scrollMarginTop: 80 }}>
        <RevealGroup>
          <div className="block-head">
            <div>
              <span className="label label--signal">ENTRY</span>
              <h2 className="block-head__title">
                <SiteText en="Three questions" />
                <br />
                <SiteText en="before anything else." />
              </h2>
            </div>
            <p className="block-head__aside">
              <SiteText en="Answering these narrows the work to real service modules. It does not produce a quote, a plan or a projection." />
            </p>
          </div>
        </RevealGroup>
        <div style={{ marginTop: 20 }}>
          <GrowthFlow />
        </div>
      </section>

      <section className="shell" style={{ paddingBottom: 'clamp(36px, 4.5vw, 64px)' }}>
        <BudgetScope />
      </section>

      <section className="shell" style={{ paddingBottom: 'clamp(40px, 5vw, 72px)' }}>
        <div className="block-head">
          <div>
            <span className="label label--signal">SERVICE MODULES</span>
            <h2 className="block-head__title">
              <SiteText en="What is" />
              <br />
              <SiteText en="actually offered." />
            </h2>
          </div>
          <p className="block-head__aside">
            <SiteText en="Every module KNOuX intends to deliver, described by the work involved. Anything not on this list is not offered." />
          </p>
        </div>
        <details className="evidence-disclosure"><summary>VIEW SERVICE MODULE REGISTRY</summary><div className="registry" style={{ marginTop: 34 }}>
          <div className="registry-row" style={{ gridTemplateColumns: '44px minmax(0,1fr) minmax(0,1.2fr) 90px', borderBottomColor: 'var(--line-strong)' }}>
            <span className="registry-row__id">ID</span>
            <span className="registry-row__name">Module</span>
            <span className="registry-row__purpose">Involves</span>
            <span className="label">Type</span>
          </div>
          {growthModules.map((module) => (
            <div key={module.id} className="registry-row" style={{ gridTemplateColumns: '44px minmax(0,1fr) minmax(0,1.2fr) 90px' }}>
              <span className="registry-row__id">{module.code}</span>
              <span className="registry-row__name">
                {module.name}
                <small>{module.statement}</small>
              </span>
              <span className="registry-row__purpose">{module.activities.slice(0, 3).join(' · ')}</span>
              <span className="registry-row__compat">{module.setup ? 'SETUP' : 'ONGOING'}</span>
            </div>
          ))}
        </div></details>
      </section>

      <section className="shell" style={{ paddingBottom: 'clamp(48px, 6vw, 96px)' }}>
        <DivisionBridge
          label="ACROSS DIVISIONS"
          title="Need a landing experience to send the traffic to?"
          body="A campaign that lands on a generic page wastes the work that produced it. KNOuX Web builds the destination and KNOuX Creative produces the assets it needs."
          href="/web"
          action="KNOuX Web"
        />
        <div style={{ marginTop: 40 }}>
          <NextLink label="Next division" name="Creative" href="/creative" />
        </div>
      </section>
    </main>
  );
}
