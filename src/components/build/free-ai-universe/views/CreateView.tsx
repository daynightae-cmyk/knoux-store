'use client';

import { useMemo, useState, type FormEvent } from 'react';
import styles from '../free-ai-universe.module.css';
import { Breadcrumb, ChipRow, OfferChip, StatTile } from './shared';
import { filterProviders } from '@/lib/free-ai-universe/service';
import { hasFreeClaim, trialState, type TrialState } from '@/lib/free-ai-universe/classify';
import type { CatalogProvider, FreeOffer, FreeOfferClass, UniverseSnapshot } from '@/lib/free-ai-universe/types';

type Persistence = 'AVAILABLE' | 'CONFIG_REQUIRED' | 'AUTH_REQUIRED' | 'BLOCKED';
type TrialActivation = { offerId: string; activatedAt: string };

/**
 * Compose a prototype on top of providers that are already evidenced as free.
 *
 * The form proposes an intent, not a build result. It answers three questions
 * with the catalogue it already has: which provider can serve this, what free
 * terms it carries, and whether the trial countdown is a real one. Nothing on
 * this page is a promise that a build will run; the submit action records the
 * intent locally and states what the canonical workspace would still need.
 */

function ComposeForm({ intent, setIntent, modelFamily, setModelFamily, apiOnly, setApiOnly, noCard, setNoCard, submitted, submit }: Readonly<{
  intent: string;
  setIntent: (value: string) => void;
  modelFamily: string;
  setModelFamily: (value: string) => void;
  apiOnly: boolean;
  setApiOnly: (value: boolean) => void;
  noCard: boolean;
  setNoCard: (value: boolean) => void;
  submitted: string | null;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}>) {
  return <form className={styles.card} onSubmit={submit} aria-labelledby="compose-heading" noValidate>
    <header className={styles.cardHead}><div><p>Compose</p><h2 id="compose-heading">Describe the prototype</h2></div></header>
    <div className={styles.formField}>
      <label htmlFor="compose-intent">What should it do?</label>
      <textarea id="compose-intent" name="intent" rows={3} value={intent} onChange={(event) => setIntent(event.target.value)} placeholder="A support assistant that answers billing questions from our own docs." aria-describedby="compose-intent-hint" />
      <small id="compose-intent-hint" className={styles.detailNote}>Free providers are ranked against these words. Leave it empty to see the whole catalogue.</small>
    </div>

    <fieldset className={styles.formField}>
      <legend>Model family</legend>
      <div className={styles.toggleList}>
        {[['coding', 'Coding'], ['general', 'General purpose'], ['research', 'Research'], ['multimodal', 'Multimodal']].map(([value, label]) => (
          <label key={value} className={styles.checkRow}>
            <input type="radio" name="model-family" value={value} checked={modelFamily === value} onChange={() => setModelFamily(value)} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>

    <fieldset className={styles.formField}>
      <legend>Constraints</legend>
      <label className={styles.checkRow}><input type="checkbox" checked={apiOnly} onChange={(event) => setApiOnly(event.target.checked)} /> API access</label>
      <label className={styles.checkRow}><input type="checkbox" checked={noCard} onChange={(event) => setNoCard(event.target.checked)} /> No credit card</label>
    </fieldset>

    <button type="submit" className={styles.primaryAction} disabled={intent.trim().length === 0}>Compose from the free layer</button>
    {submitted ? <output className={styles.syncNote}>Intent recorded: {submitted}. The workspace will not claim a running prototype until a provider route is connected and proven.</output> : null}
  </form>;
}

function MatchedProviders({ matches, total, selected, onChoose }: Readonly<{
  matches: CatalogProvider[];
  total: number;
  selected: CatalogProvider | null;
  onChoose: (id: string) => void;
}>) {
  return <section className={styles.card} aria-labelledby="match-heading">
    <header className={styles.cardHead}><div><p>Matched catalogue</p><h2 id="match-heading">Free providers</h2></div><span>{matches.length} of {total}</span></header>
    {matches.length === 0
      ? <div className={styles.empty}>No provider matches this wording with the selected constraints.</div>
      : <div className={styles.pillList}>{matches.map((provider) => <button key={provider.id} type="button" aria-pressed={selected?.id === provider.id} className={selected?.id === provider.id ? styles.filterPillActive : styles.filterPill} onClick={() => onChoose(provider.id)}>{provider.name}</button>)}</div>}
  </section>;
}

function TrialNote({ trial, offer, activation, onActivateTrial }: Readonly<{
  trial: TrialState | null;
  offer: FreeOffer | null;
  activation: TrialActivation | null;
  onActivateTrial: (offerId: string) => void;
}>) {
  if (trial?.kind === 'ACTIVE') {
    return <p className={styles.detailNote}>Trial active since {new Date(activation?.activatedAt ?? '').toLocaleDateString('en-GB')} · {trial.daysRemaining} day{trial.daysRemaining === 1 ? '' : 's'} remaining · ends {new Date(trial.expiry).toLocaleDateString('en-GB')}.</p>;
  }
  if (trial?.kind === 'STARTABLE') {
    return <button type="button" className={styles.primaryAction} onClick={() => { if (offer) onActivateTrial(offer.id); }}>Start the evidenced trial</button>;
  }
  if (trial?.kind === 'NOT_APPLICABLE') {
    return <p className={styles.detailNote}>These terms do not start a countdown on activation, so no trial clock is shown.</p>;
  }
  return null;
}

function SelectedPlan({ selected, offer, offerClasses, trial, activation, persistence, blocker, onActivateTrial }: Readonly<{
  selected: CatalogProvider | null;
  offer: FreeOffer | null;
  offerClasses: FreeOfferClass[];
  trial: TrialState | null;
  activation: TrialActivation | null;
  persistence: Persistence;
  blocker?: string;
  onActivateTrial: (offerId: string) => void;
}>) {
  if (!selected) {
    return <section className={styles.card} aria-labelledby="plan-heading" aria-live="polite">
      <header className={styles.cardHead}><div><p>Selected</p><h2 id="plan-heading">No provider</h2></div></header>
      <div className={styles.empty}>Choose a matched provider to inspect its free terms.</div>
    </section>;
  }

  return <section className={styles.card} aria-labelledby="plan-heading" aria-live="polite">
    <header className={styles.cardHead}><div><p>Selected</p><h2 id="plan-heading">{selected.name}</h2></div></header>
    <ChipRow>{offerClasses.map((value) => <OfferChip key={value} classification={value} />)}</ChipRow>
    <dl className={styles.factList}>
      <dt>Provider type</dt><dd>{selected.providerType.replace(/_/g, ' ').toLowerCase()}</dd>
      <dt>API access</dt><dd>{selected.offers.some((entry) => entry.apiIncluded === true) ? 'Included' : selected.offers.every((entry) => entry.apiIncluded === false) ? 'Not offered' : 'Not stated'}</dd>
      <dt>Card required</dt><dd>{selected.offers.some((entry) => entry.cardRequired === false) ? 'No' : 'Not substantiated'}</dd>
      <dt>Adapter</dt><dd>{selected.registeredAdapter ? 'Registered' : 'Not in the canonical registry'}</dd>
    </dl>
    <div className={styles.osState}>
      <strong>{persistence}</strong>
      <p>{blocker ?? 'Provider OS persistence is available for your workspace.'}</p>
    </div>
    <TrialNote trial={trial} offer={offer} activation={activation} onActivateTrial={onActivateTrial} />
  </section>;
}

export function CreateView({ snapshot, trialActivations, onActivateTrial, persistence, blocker }: Readonly<{
  snapshot: UniverseSnapshot;
  trialActivations: TrialActivation[];
  onActivateTrial: (offerId: string) => void;
  persistence: Persistence;
  blocker?: string;
}>) {
  const [intent, setIntent] = useState('');
  const [modelFamily, setModelFamily] = useState('coding');
  const [noCard, setNoCard] = useState(false);
  const [apiOnly, setApiOnly] = useState(false);
  const [chosenProvider, setChosenProvider] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);

  const matches = useMemo(
    () => filterProviders(snapshot, { query: intent, apiIncluded: apiOnly, noCard }),
    [snapshot, intent, apiOnly, noCard],
  );

  const selected: CatalogProvider | null = useMemo(() => {
    const explicit = matches.find((provider) => provider.id === chosenProvider);
    return explicit ?? matches[0] ?? null;
  }, [matches, chosenProvider]);

  const offer = selected?.offers.find((entry) => hasFreeClaim(entry)) ?? null;
  const offerClasses = selected
    ? [...new Set(selected.offers.filter((entry) => hasFreeClaim(entry)).map((entry) => entry.classification))]
    : [];

  const activation = offer ? trialActivations.find((row) => row.offerId === offer.id) ?? null : null;
  /* The countdown is only shown when the offer's own terms derive one from the
     user's timestamp. `trialState` is the single place that decides this, so the
     interface cannot invent a "14 days left" the catalogue never promised. */
  const trialContext = activation ? { activatedAt: activation.activatedAt } : null;
  const trial = offer ? trialState(offer, trialContext) : null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = intent.trim();
    if (trimmed.length === 0) return;
    setSubmitted(`${selected ? selected.name : 'No provider'} · ${modelFamily} · ${trimmed}`);
  }

  return <div className={styles.stack}>
    <Breadcrumb trail={['Free AI Universe', 'Create']} />

    <header className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.heroEyebrow}>KNOUX <span>FREE AI UNIVERSE</span></p>
        <h1>Compose from the <em>free layer</em></h1>
        <p className={styles.heroSub}>
          Describe the tool you want. The catalogue answers with providers whose free access is already evidenced —
          no invented quota and no invented runtime.
        </p>
      </div>
      <div className={styles.statRowCompact}>
        <StatTile label="Confirmed free" value={snapshot.metrics.knownFreeProviders} accent />
        <StatTile label="Free models" value={snapshot.metrics.freeModels} />
        <StatTile label="Awaiting review" value={snapshot.metrics.reviewRequired} />
      </div>
    </header>

    <div className={styles.overviewGrid}>
      {/* The compose form carries its own explicit submit contract. The native
          form element is the only interactive parent of its controls, so no
          field is nested inside a clickable card, and every control has its
          label bound by id. */}
      <ComposeForm
        intent={intent}
        setIntent={setIntent}
        modelFamily={modelFamily}
        setModelFamily={setModelFamily}
        apiOnly={apiOnly}
        setApiOnly={setApiOnly}
        noCard={noCard}
        setNoCard={setNoCard}
        submitted={submitted}
        submit={submit}
      />

      <div className={styles.railColumn}>
        <MatchedProviders matches={matches} total={snapshot.metrics.providers} selected={selected} onChoose={setChosenProvider} />
        <SelectedPlan
          selected={selected}
          offer={offer}
          offerClasses={offerClasses}
          trial={trial}
          activation={activation}
          persistence={persistence}
          blocker={blocker}
          onActivateTrial={onActivateTrial}
        />
      </div>
    </div>
  </div>;
}
