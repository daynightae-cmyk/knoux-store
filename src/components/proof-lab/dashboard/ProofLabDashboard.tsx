import Link from 'next/link';
import type { DashboardData } from '@/lib/proof-lab/model';
import {
  formatDateTime,
  formatUsd,
  shortHash,
  stateLabel,
  stateTone,
  verdictLabel,
} from '@/lib/proof-lab/model';
import {
  ArrowRightIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  CubeIcon,
  DocumentIcon,
  EngineIcon,
  FlaskIcon,
  KeyIcon,
  LinkedEvidenceIcon,
  PassportIcon,
  PlusIcon,
  ScalesIcon,
  ShieldCheckIcon,
  VerifiedBadgeIcon,
} from '../icons';
import { DashboardLive } from './DashboardLive';
import styles from './proof-lab.module.css';

const COUNTERS = [
  { key: 'benchmarks', label: 'Benchmarks', tone: 'ink' },
  { key: 'evaluated', label: 'Evaluated', tone: 'green' },
  { key: 'verified', label: 'Verified', tone: 'gold' },
  { key: 'passports', label: 'Passports', tone: 'cyan' },
] as const;

function Counter({
  value,
  label,
  tone,
}: {
  value: number | null;
  label: string;
  tone: 'ink' | 'green' | 'gold' | 'cyan';
}) {
  return (
    <div className={styles.counter} data-tone={tone}>
      <strong>{value === null ? '—' : value.toLocaleString('en-US')}</strong>
      <span>{label}</span>
    </div>
  );
}

function PanelHead({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className={styles.panelHead}>
      <div className={styles.panelTitle}>
        <span className={styles.panelIcon}>{icon}</span>
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      {action}
    </header>
  );
}

function GhostLink({ href, children, label }: { href: string; children: React.ReactNode; label?: string }) {
  return (
    <Link className={styles.ghostCta} href={href} aria-label={label}>
      {children} <ArrowRightIcon size={13} />
    </Link>
  );
}

/* ------------------------------------------------------------------ header */

function Header({ data, signature }: { data: DashboardData; signature: string }) {
  return (
    <header className={styles.header}>
      <div className={styles.topline}>
        <p className={styles.crumb}>
          KNOUX <span>/</span> BUILD <span>/</span> <strong>PROOF LAB</strong>
        </p>
        <div className={styles.topActions}>
          <DashboardLive signature={signature} engineOnline={data.available} />
          <Link className={styles.primaryCta} href="/build/proof-lab/new">
            <PlusIcon size={15} /> New Benchmark
          </Link>
        </div>
      </div>

      <div className={styles.heroRow}>
        <div className={styles.identity}>
          <span className={styles.heroMark} aria-hidden="true">
            <FlaskIcon size={30} />
          </span>
          <div>
            <h1>
              KNOUX <span>PROOF LAB</span>
            </h1>
            <p>Independent AI Capability Evaluation — Evidence Before Claims</p>
          </div>
        </div>

        <div className={styles.counters} aria-label="Proof Lab record counts">
          {COUNTERS.map((counter) => (
            <Counter
              key={counter.key}
              label={counter.label}
              tone={counter.tone}
              value={data.stats ? data.stats[counter.key] : null}
            />
          ))}
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ banner */

function EvidenceBanner() {
  return (
    <section className={styles.banner} aria-labelledby="proof-principle">
      <div className={styles.bannerIcon} aria-hidden="true">
        <ShieldCheckIcon size={26} />
      </div>
      <div className={styles.bannerText}>
        <h2 id="proof-principle">EVIDENCE BEFORE CLAIMS</h2>
        <p>Test. Compare. Verify.</p>
      </div>
      <div className={styles.bannerArt} aria-hidden="true">
        <span className={styles.bannerGlow} />
        <span className={styles.bannerGrid} />
        <span className={styles.bannerShield}>
          <ShieldCheckIcon size={64} />
        </span>
        <span className={styles.bannerFlask}>
          <FlaskIcon size={44} />
        </span>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- workbench */

function StageTrack({ data }: { data: DashboardData }) {
  return (
    <ol className={styles.stages} aria-label="Benchmark stages">
      {data.stages.map((stage, index) => (
        <li key={stage.key} className={styles.stage} data-state={stage.state}>
          <span className={styles.stageDot} aria-hidden="true">
            {stage.state === 'complete' ? <CheckIcon size={12} /> : index + 1}
          </span>
          <span className={styles.stageLabel}>{stage.label}</span>
          <span className="visually-hidden">{stage.state}</span>
        </li>
      ))}
    </ol>
  );
}

function Workbench({ data }: { data: DashboardData }) {
  const run = data.latestRun;
  const verify = data.latestVerify;
  const taskTitle = data.latestTask?.title ?? run?.task_id ?? null;
  const tone = run ? stateTone(run.state, run.verdict) : 'idle';

  return (
    <section className={`${styles.panel} ${styles.workbench}`} aria-labelledby="workbench-title">
      <PanelHead
        icon={<CubeIcon size={19} />}
        title="Benchmark Workbench"
        subtitle="Design and run evaluations to measure real capability"
        action={
          <GhostLink href="/build/proof-lab/runs" label="View every benchmark run">
            View All
          </GhostLink>
        }
      />

      {data.available && data.stages.length > 0 ? <StageTrack data={data} /> : null}

      {!data.available ? (
        <div className={styles.workbenchBody}>
          <div className={styles.emptyState}>
            <span className={styles.emptyGlyph} aria-hidden="true">
              <EngineIcon size={40} />
            </span>
            <h3>Evaluation engine unavailable</h3>
            <p>{data.error}</p>
            <p className={styles.emptyHint}>No benchmark state is being displayed until the engine answers.</p>
          </div>
        </div>
      ) : !run ? (
        <div className={styles.workbenchBody}>
          <div className={styles.emptyState}>
            <span className={styles.emptyGlyph} aria-hidden="true">
              <FlaskIcon size={44} />
            </span>
            <h3>Start Your First Evaluation</h3>
            <p>Select a model and benchmark task to begin the evaluation process.</p>
            <Link className={styles.goldCta} href="/build/proof-lab/new">
              <span aria-hidden="true">▶</span> New Benchmark
            </Link>
          </div>
        </div>
      ) : (
        <div className={styles.workbenchBody}>
          <div className={styles.currentRun}>
            <div className={styles.currentTop}>
              <span className={styles.toneChip} data-tone={tone}>
                {verdictLabel(run)}
              </span>
              <span className={styles.currentWhen}>
                {stateLabel(run.state)} · {formatDateTime(run.finished_at ?? run.started_at ?? run.created_at)}
              </span>
            </div>
            <h3 title={taskTitle ?? undefined}>{taskTitle}</h3>
            <p className={styles.currentMeta}>
              {data.latestModelName ?? run.model_id} · {run.provider_slug} · {run.task_id}
              {run.task_version ? ` v${run.task_version}` : ''}
            </p>

            {run.failure_class ? (
              <p className={styles.currentFailure}>
                <strong>{run.failure_class}</strong> — the engine stopped before a result was signed. No verdict was
                issued.
              </p>
            ) : null}

            <dl className={styles.runFacts}>
              <div>
                <dt>BUDGET CAP</dt>
                <dd>{formatUsd(run.budget_cap_usd)}</dd>
              </div>
              <div>
                <dt>MEASURED COST</dt>
                <dd>{formatUsd(run.cost_usd, 6)}</dd>
              </div>
              <div>
                <dt>EVIDENCE</dt>
                <dd>{run.evidence_count === null || run.evidence_count === undefined ? '—' : run.evidence_count}</dd>
              </div>
              <div>
                <dt>SIGNED RECORD</dt>
                <dd>{run.chain_seq === null || run.chain_seq === undefined ? 'Unsigned' : `seq ${run.chain_seq}`}</dd>
              </div>
            </dl>

            <div className={styles.currentActions}>
              <Link className={styles.solidCta} href={`/build/proof-lab/runs/${run.run_id}`}>
                Open run
              </Link>
              <Link className={styles.ghostCta} href={`/build/proof-lab/runs/${run.run_id}#verification`}>
                {verify ? (verify.valid ? 'Verified report' : 'Failed verification') : 'Verification report'}
              </Link>
              {verify?.valid ? (
                <span className={styles.verifiedNote}>
                  <VerifiedBadgeIcon size={14} /> Evidence verified
                </span>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------- evidence panel */

function EvidenceIntegrity({ data }: { data: DashboardData }) {
  const evidence = data.evidence;
  const state = !data.available
    ? 'unknown'
    : evidence && evidence.valid > 0
      ? 'verified'
      : evidence && evidence.checked > 0
        ? 'failed'
        : 'pending';

  const title =
    state === 'verified'
      ? 'VERIFIED EVIDENCE'
      : state === 'failed'
        ? 'VERIFICATION FAILED'
        : state === 'unknown'
          ? 'INTEGRITY UNKNOWN'
          : 'PENDING VERIFICATION';

  const copy =
    state === 'verified'
      ? 'Independent verification re-read the recorded evidence, signature and hash chain. Every check passed.'
      : state === 'failed'
        ? 'Verification was attempted and did not pass. Nothing on this surface is presented as proven.'
        : state === 'unknown'
          ? 'The engine could not be read, so no integrity claim is made here.'
          : 'Run a benchmark to generate verifiable evidence.';

  return (
    <aside className={`${styles.panel} ${styles.evidencePanel}`} aria-labelledby="evidence-title">
      <header className={styles.evidenceHead}>
        <span className={`${styles.panelIcon} ${styles.goldIcon}`} aria-hidden="true">
          <ShieldCheckIcon size={19} />
        </span>
        <h2 id="evidence-title">Evidence Integrity</h2>
      </header>

      <div className={styles.orbit} data-state={state} aria-hidden="true">
        <span className={styles.orbitRing} />
        <span className={styles.orbitRingInner} />
        <span className={styles.orbitCore}>
          {state === 'verified' ? <VerifiedBadgeIcon size={38} /> : <DocumentIcon size={38} />}
        </span>
        <span className={styles.orbitBadge}>
          {state === 'verified' ? <CheckIcon size={15} /> : <ClockIcon size={15} />}
        </span>
      </div>

      <p className={styles.evidenceState} data-state={state}>
        {title}
      </p>
      <p className={styles.evidenceCopy}>{copy}</p>

      {state === 'verified' && evidence ? (
        <dl className={styles.evidenceFacts}>
          <div>
            <dt>CHECKED</dt>
            <dd>{evidence.checked}</dd>
          </div>
          <div>
            <dt>VALID</dt>
            <dd>{evidence.valid}</dd>
          </div>
          <div>
            <dt>CHECKS</dt>
            <dd>
              {evidence.checks.filter((check) => check.passed).length}/{evidence.checks.length}
            </dd>
          </div>
          <div>
            <dt>CHAIN SEQ</dt>
            <dd>{evidence.latestChainSeq ?? '—'}</dd>
          </div>
        </dl>
      ) : null}

      {state === 'verified' && evidence ? (
        <p className={styles.evidenceKey}>
          <KeyIcon size={12} /> {evidence.latestKeyId ?? 'key not reported'} ·{' '}
          {formatDateTime(evidence.latestSignedAt)}
        </p>
      ) : null}

      {state === 'verified' && evidence?.latestRunId ? (
        <Link className={styles.wideGhost} href={`/build/proof-lab/runs/${evidence.latestRunId}#verification`}>
          <LinkedEvidenceIcon size={15} /> Open latest verification
        </Link>
      ) : state === 'pending' ? (
        <Link className={styles.wideGhost} href="/build/proof-lab/new">
          <FlaskIcon size={15} /> Create first benchmark
        </Link>
      ) : state === 'unknown' ? (
        <Link className={styles.wideGhost} href="/build/proof-lab">
          <ClockIcon size={15} /> Retry connection
        </Link>
      ) : (
        <Link className={styles.wideGhost} href="/build/proof-lab/runs">
          <DocumentIcon size={15} /> Inspect runs
        </Link>
      )}
    </aside>
  );
}

/* --------------------------------------------------------- model compare */

function modelLabel(name: string): string {
  return name.replace(/^[^:]{2,24}:\s*/, '');
}

function ModelComparison({ data }: { data: DashboardData }) {
  const rows = data.modelRows.slice(0, 3);

  return (
    <section className={`${styles.panel} ${styles.bottomPanel}`} aria-labelledby="compare-title">
      <PanelHead
        icon={<ScalesIcon size={19} />}
        title="Model Comparison"
        subtitle="Compare model performance across tasks"
        action={
          <GhostLink href="/build/proof-lab/runs" label="View all benchmark runs">
            Compare All
          </GhostLink>
        }
      />

      {rows.length === 0 ? (
        <div className={styles.smallEmpty}>
          <span aria-hidden="true">
            <ScalesIcon size={32} />
          </span>
          <p>No comparison data yet</p>
          <small>Run evaluations to compare models.</small>
        </div>
      ) : (
        <ul className={styles.compareList}>
          {rows.map((row) => (
            <li key={row.modelId}>
              <div className={styles.compareTop}>
                <span title={row.name}>{modelLabel(row.name)}</span>
                <strong>{row.passRate === null ? '—' : `${row.passRate}%`}</strong>
              </div>
              <div className={styles.compareBar} data-measured={row.passRate === null ? 'false' : 'true'}>
                <span style={row.passRate === null ? undefined : { width: `${row.passRate}%` }} />
              </div>
              <p>
                {row.total} run{row.total === 1 ? '' : 's'} · {row.passed} PASS · {row.failed} FAIL
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------ activity */

function RecentActivity({ data }: { data: DashboardData }) {
  return (
    <section className={`${styles.panel} ${styles.bottomPanel}`} aria-labelledby="activity-title">
      <PanelHead
        icon={<ClockIcon size={19} />}
        title="Recent Activity"
        subtitle="The latest records in the run ledger"
        action={
          <GhostLink href="/build/proof-lab/runs" label="View the full run history">
            View History
          </GhostLink>
        }
      />

      {data.recent.length === 0 ? (
        <div className={styles.smallEmpty}>
          <span aria-hidden="true">
            <DocumentIcon size={32} />
          </span>
          <p>No benchmark runs recorded yet</p>
          <small>Start a new evaluation to see activity here.</small>
        </div>
      ) : (
        <ul className={styles.activityList}>
          {data.recent.slice(0, 3).map(({ run, taskTitle, modelName }) => {
            const tone = stateTone(run.state, run.verdict);
            return (
              <li key={run.run_id}>
                <span className={styles.activityDot} data-tone={tone} aria-hidden="true" />
                <div className={styles.activityCopy}>
                  <Link href={`/build/proof-lab/runs/${run.run_id}`}>{taskTitle}</Link>
                  <p>
                    {modelLabel(modelName)} · {formatDateTime(run.created_at)}
                  </p>
                </div>
                <span className={styles.verdictChip} data-tone={tone} title={verdictLabel(run)}>
                  {verdictLabel(run)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------- passport */

function CapabilityPassport({ data }: { data: DashboardData }) {
  const passport = data.latestPassport;
  const model =
    passport && (data.modelRows.find((row) => row.modelId === passport.model_id)?.name ?? passport.model_id);

  return (
    <section className={`${styles.panel} ${styles.bottomPanel}`} aria-labelledby="passport-title">
      <PanelHead
        icon={<PassportIcon size={19} />}
        title="Capability Passport"
        subtitle="Measured capability, published as an artifact"
      />

      {!passport || !model ? (
        <div className={styles.smallEmpty}>
          <span aria-hidden="true">
            <PassportIcon size={32} />
          </span>
          <p>No passport published yet</p>
          <small>A passport is published only after a successful evaluation is verified.</small>
        </div>
      ) : (
        <div className={styles.passportBody}>
          <div className={styles.passportCard} aria-hidden="true">
            <span className={styles.passportShine} />
            <span className={styles.passportCrest}>
              <FlaskIcon size={22} />
            </span>
            <span className={styles.passportBrand}>KNOUX</span>
            <span className={styles.passportKind}>CAPABILITY PASSPORT</span>
            <span className={styles.passportModel}>{modelLabel(model)}</span>
            <span className={styles.passportFoot}>
              v{passport.version} · {shortHash(passport.sig_key_id, 18)}
            </span>
          </div>
          <div className={styles.passportCopy}>
            <p>
              <strong>{data.stats?.passports ?? 0}</strong> published passport
              {(data.stats?.passports ?? 0) === 1 ? '' : 's'} from verified evaluations.
            </p>
            <p className={styles.passportMeta}>
              <ChartIcon size={12} /> Published {formatDateTime(passport.published_at)}
            </p>
            {passport.run_ids[0] ? (
              <Link className={styles.solidCta} href={`/build/proof-lab/runs/${passport.run_ids[0]}`}>
                Open passport record
              </Link>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- shell */

export function ProofLabDashboard({ data }: { data: DashboardData }) {
  const signature =
    data.available && data.stats && data.latestRun
      ? [data.stats.benchmarks, data.stats.evaluated, data.latestRun.run_id, data.latestRun.state].join(':')
      : data.available && data.stats
        ? [data.stats.benchmarks, data.stats.evaluated, '', ''].join(':')
        : 'offline';

  return (
    <div className={styles.dashboard}>
      <Header data={data} signature={signature} />

      {!data.available ? (
        <div className={styles.offline} role="alert">
          <span className={styles.offlineIcon} aria-hidden="true">
            <EngineIcon size={22} />
          </span>
          <div>
            <strong>Evaluation engine unavailable</strong>
            <p>{data.error}</p>
          </div>
          <Link className={styles.ghostCta} href="/build/proof-lab">
            Retry
          </Link>
        </div>
      ) : null}

      <EvidenceBanner />

      <div className={styles.mainGrid}>
        <Workbench data={data} />
        <EvidenceIntegrity data={data} />
      </div>

      <div className={styles.footerGrid}>
        <ModelComparison data={data} />
        <RecentActivity data={data} />
        <CapabilityPassport data={data} />
      </div>

      <p className={styles.provenance}>
        <span>PROOF LAB ENGINE {data.engineVersion ? `v${data.engineVersion}` : 'version not reported'}</span>
        {data.chainHeadSeq !== null ? <span>RESULT CHAIN HEAD · SEQ {data.chainHeadSeq}</span> : null}
        <span>SHA-256 EVIDENCE · ED25519 SIGNATURES</span>
      </p>
    </div>
  );
}
