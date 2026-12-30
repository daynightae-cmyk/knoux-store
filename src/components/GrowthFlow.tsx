'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  bandForAmount,
  budgetBands,
  growthModules,
  growthObjectives,
  growthReaches,
  growthTargets,
  type GrowthChannelSlug,
} from '@/data/growth';
import { track } from '@/lib/analytics';
import styles from './growth-flow.module.css';

/**
 * Growth entry flow — the patch bay (v2 brief, §Growth).
 *
 * Three questions in order: what is being grown, what success looks like, and
 * where the audience should be reached. Each answer is a jack on the panel;
 * the signal bus above carries the current patch, and the result panel lists
 * the real service modules those answers resolve to. Nothing here promises a
 * result, a price or a forecast.
 */

const CURRENCIES = [
  { code: 'AED', label: 'AED' },
  { code: 'USD', label: 'USD' },
  { code: 'SAR', label: 'SAR' },
  { code: 'EGP', label: 'EGP' },
];

const FADER_MAX = 100000;
const FADER_STEP = 250;
const METER_SEGMENTS = 12;

export function GrowthFlow() {
  const [target, setTarget] = useState<string>('');
  const [objective, setObjective] = useState<string>('');
  const [reaches, setReaches] = useState<string[]>([]);

  const modules = useMemo(() => {
    if (!target && !objective && reaches.length === 0) return [];
    const channels = new Set<GrowthChannelSlug>();
    if (target) {
      const entry = growthTargets.find((item) => item.id === target);
      entry?.defaultChannelSlugs.forEach((slug) => channels.add(slug));
    }
    reaches.forEach((id) => {
      const entry = growthReaches.find((item) => item.id === id);
      if (entry?.channelSlug) channels.add(entry.channelSlug);
    });
    if (channels.size === 0) channels.add('google-ads');

    const ids = new Set<string>();
    for (const slug of channels) {
      for (const candidate of growthModules) {
        if (candidate.channelSlugs.includes(slug)) ids.add(candidate.id);
      }
    }
    // Measurement and strategy are prerequisites for any paid channel.
    if (channels.size > 0) {
      ids.add('growth-campaign-strategy');
      ids.add('growth-conversion-tracking');
    }
    const objectiveEntry = growthObjectives.find((item) => item.id === objective);
    if (objectiveEntry?.capabilityIds.includes('creative-campaign') || objectiveEntry?.capabilityIds.includes('creative-brand-identity')) {
      ids.add('growth-creative-preparation');
    }
    return [...ids];
  }, [target, objective, reaches]);

  const targetEntry = growthTargets.find((entry) => entry.id === target);
  const objectiveEntry = growthObjectives.find((entry) => entry.id === objective);
  const reachLabels = reaches
    .map((id) => growthReaches.find((entry) => entry.id === id)?.label)
    .filter((label): label is string => Boolean(label));
  const step = target ? (objective ? 3 : 2) : 1;
  const patched = Boolean(target) || Boolean(objective) || reaches.length > 0;

  return (
    <div className={styles.bay}>
      <div className={styles.bus} aria-hidden="true">
        <div className={styles.busCell} data-on={Boolean(target)}>
          <span>01 · SOURCE</span>
          <strong>{targetEntry?.label ?? '—'}</strong>
        </div>
        <div className={styles.busCell} data-on={Boolean(objective)}>
          <span>02 · SUCCESS</span>
          <strong>{objectiveEntry?.label ?? '—'}</strong>
        </div>
        <div className={styles.busCell} data-on={reaches.length > 0}>
          <span>03 · REACH</span>
          <strong>{reachLabels.length > 0 ? reachLabels.join(' · ') : '—'}</strong>
        </div>
        <div className={styles.busCell} data-on={modules.length > 0}>
          <span>OUT · SCOPE</span>
          <strong>{modules.length > 0 ? `${modules.length} module${modules.length === 1 ? '' : 's'}` : '—'}</strong>
        </div>
      </div>

      <div className={styles.panels}>
        <fieldset className={styles.panel} data-on={Boolean(target)} data-step="1">
          <legend className={styles.legend}>
            <span>01</span> What do you want to grow?
          </legend>
          <p className={styles.prompt}>Start from what exists.</p>
          <div className={styles.sockets} role="group" aria-label="What do you want to grow?">
            {growthTargets.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={styles.socket}
                aria-pressed={target === entry.id}
                onClick={() => {
                  setTarget(target === entry.id ? '' : entry.id);
                  track({ type: 'composer_started', preset: `growth-target-${entry.id}` });
                }}
              >
                <span className={styles.jack} aria-hidden="true" />
                <span className={styles.socketTitle}>{entry.label}</span>
                <span className={styles.socketSub}>{entry.statement}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.panel} data-on={Boolean(objective)} data-step="2" disabled={!target}>
          <legend className={styles.legend}>
            <span>02</span> What is your objective?
          </legend>
          <p className={styles.prompt}>{target ? 'Define success before spending on it.' : 'Patch 01 first: a target opens this panel.'}</p>
          <div className={styles.sockets} role="group" aria-label="What is your objective?">
            {growthObjectives.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={styles.socket}
                aria-pressed={objective === entry.id}
                onClick={() => setObjective(objective === entry.id ? '' : entry.id)}
              >
                <span className={styles.jack} aria-hidden="true" />
                <span className={styles.socketTitle}>{entry.label}</span>
                <span className={styles.socketSub}>{entry.statement}</span>
              </button>
            ))}
          </div>
          {objectiveEntry ? (
            <div className={styles.metered}>
              <span className={styles.miniLabel}>MEASURED BY</span>
              <ul>
                {objectiveEntry.measuredBy.map((measure) => (
                  <li key={measure}>{measure}</li>
                ))}
              </ul>
              <p>These are the measures that would be read. No target is set on this page.</p>
            </div>
          ) : null}
        </fieldset>

        <fieldset className={styles.panel} data-on={reaches.length > 0} data-step="3" disabled={!objective}>
          <legend className={styles.legend}>
            <span>03</span> Where should we reach people?
          </legend>
          <p className={styles.prompt}>{objective ? 'Only channels KNOuX actually works in.' : 'Patch 02 first: an objective opens this panel.'}</p>
          <div className={styles.sockets} role="group" aria-label="Where should we reach people?">
            {growthReaches.map((entry) => {
              const selected = reaches.includes(entry.id);
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={styles.socket}
                  aria-pressed={selected}
                  onClick={() =>
                    setReaches(selected ? reaches.filter((id) => id !== entry.id) : [...reaches, entry.id])
                  }
                >
                  <span className={styles.jack} aria-hidden="true" />
                  <span className={styles.socketTitle}>{entry.label}</span>
                  <span className={styles.socketSub}>{entry.note}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <section className={styles.result} data-on={modules.length > 0} aria-live="polite" aria-label="Modules in scope">
          <span className={styles.miniLabel}>OUT · MODULES IN SCOPE</span>
          {modules.length > 0 ? (
            <>
              <p className={styles.prompt}>
                {modules.length} service module{modules.length === 1 ? '' : 's'} follow from those answers.
              </p>
              <ol className={styles.outList}>
                {modules.map((id) => {
                  const row = growthModules.find((candidate) => candidate.id === id);
                  if (!row) return null;
                  return (
                    <li key={id}>
                      <span className={styles.outCode}>{row.code}</span>
                      <span className={styles.outBody}>
                        <strong>{row.name}</strong>
                        <small>{row.statement}</small>
                      </span>
                      <span className={styles.outType}>{row.setup ? 'SETUP' : 'ONGOING'}</span>
                    </li>
                  );
                })}
              </ol>
              <div className={styles.actions}>
                <Link className="action" href="/contact?requestType=growth&target=growth">
                  Send this as an enquiry
                  <span className="action-arrow" aria-hidden="true">↗</span>
                </Link>
                <Link className="action" href="/build" prefetch={false}>Compose the full stack</Link>
              </div>
            </>
          ) : (
            <p className={styles.prompt}>
              Patch a socket on the left. The modules those answers resolve to appear here, drawn from the same registry the channel pages use.
            </p>
          )}
          <p className={styles.meta}>
            <span>Step {step} of 3</span>
            <span>No cost, forecast or result is produced from these answers</span>
          </p>
        </section>
      </div>

      {patched ? (
        <p className={styles.patchSummary}>
          <span>PATCH IN USE</span>
          {[targetEntry?.label, objectiveEntry?.label, ...reachLabels].filter(Boolean).join(' → ')}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Campaign budget input — the channel-strip fader (v2 brief, §Growth).
 *
 * The fader sets the figure; the meter reads it against the published scope
 * bands and nothing more. It never produces a projection, a benchmark or a
 * recommendation of where the money should go.
 */
export function BudgetScope() {
  const [amount, setAmount] = useState(0);
  const [currency, setCurrency] = useState('AED');
  const [kind, setKind] = useState<'media' | 'project'>('media');

  const band = amount > 0 ? bandForAmount(amount, kind === 'project' ? 'project' : currency) : null;
  const ratio = Math.min(1, amount / FADER_MAX);
  const lit = amount > 0 ? Math.max(1, Math.round(ratio * METER_SEGMENTS)) : 0;
  const figure = amount > 0
    ? `${new Intl.NumberFormat('en-US').format(amount)} ${kind === 'project' ? 'project' : currency}`
    : '';
  const bandIndex = band ? budgetBands.findIndex((entry) => entry.id === band.id) : -1;

  return (
    <div className={styles.budget} id="budget">
      <div className={styles.budgetCopy}>
        <span className="label label--signal">CAMPAIGN BUDGET</span>
        <h3>A figure changes the conversation, not the promise.</h3>
        <p>
          Entering an intended budget tells KNOuX how much scope a project has to work with. It is used to
          understand what can be configured properly and to carry the figure into the enquiry. It is not used to
          produce a forecast, a benchmark, a cost-per-result estimate or a return projection, and no such
          projection appears anywhere on this site.
        </p>
        <div className={styles.budgetKinds}>
          <label>
            <input type="radio" name="budget-kind" checked={kind === 'media'} onChange={() => setKind('media')} />
            Media / ad spend
          </label>
          <label>
            <input type="radio" name="budget-kind" checked={kind === 'project'} onChange={() => setKind('project')} />
            Project build cost
          </label>
        </div>
      </div>

      <div className={styles.strip} id="budget-scope">
        <div className={styles.stripHead}>
          <span className={styles.miniLabel}>SCOPE FADER</span>
          <select value={currency} onChange={(event) => setCurrency(event.target.value)} aria-label="Budget currency" disabled={kind === 'project'}>
            {CURRENCIES.map((entry) => (
              <option key={entry.code} value={entry.code}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.faderRow}>
          <div className={styles.meter} aria-hidden="true">
            {Array.from({ length: METER_SEGMENTS }, (_, index) => (
              <i key={index} data-lit={index < lit || undefined} data-high={index >= METER_SEGMENTS - 2 || undefined} />
            ))}
          </div>
          <div className={styles.fader}>
            <input
              id="budget-fader"
              type="range"
              min={0}
              max={FADER_MAX}
              step={FADER_STEP}
              value={amount}
              onChange={(event) => setAmount(Number(event.target.value))}
              aria-label="Intended budget amount"
              aria-valuetext={figure || 'Not set'}
              aria-describedby="budget-scope-note"
            />
            <div className={styles.ticks} aria-hidden="true">
              <span data-at="0">0</span>
              <span data-at="5">5k</span>
              <span data-at="15">15k</span>
              <span data-at="50">50k</span>
              <span data-at="100">100k</span>
            </div>
          </div>
          <output className={styles.readout} htmlFor="budget-fader">{figure || '—'}</output>
        </div>

        <div className={styles.stripRead}>
          {band ? (
            <>
              <dl>
                <dt>Scope band</dt>
                <dd>{band.label}</dd>
                <dt>What it implies</dt>
                <dd>{band.description}</dd>
              </dl>
              <p className={styles.caveat} id="budget-scope-note">
                This band describes the shape of the work, not a recommendation. KNOuX will not tell you what return
                a figure should produce, and a figure alone does not establish a feasible plan.
              </p>
              <a
                className="action"
                style={{ marginTop: 14 }}
                href={`/contact?requestType=growth&budget=${encodeURIComponent(`${amount} ${kind === 'project' ? 'project' : currency}`)}`}
                onClick={() => track({ type: 'budget_stated', currency, band: band.id })}
              >
                Continue with this figure
                <span className="action-arrow" aria-hidden="true">↗</span>
              </a>
            </>
          ) : (
            <>
              <p className={styles.caveat} id="budget-scope-note">
                Move the fader to see the scope band it implies. A figure is optional: an enquiry without one is
                still a valid starting point.
              </p>
              <ol className={styles.bandList}>
                {budgetBands.slice(1, 5).map((entry) => (
                  <li key={entry.id} data-active={bandIndex === budgetBands.indexOf(entry) || undefined}>
                    <span>{entry.label}</span>
                    <small>{entry.description}</small>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
