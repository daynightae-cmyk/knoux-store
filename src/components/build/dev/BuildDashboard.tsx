'use client';

/**
 * KNOUX Build dashboard — the foreground composition of `/build` (Screen 01).
 *
 * Presentational only. It renders what the workspace has actually measured:
 * a hero with the real Build Journey, Quick Actions wired to the existing
 * launcher and Market routes, the real first-party template registry, the real
 * platform/connection state, the live adapter facts and the real activity log.
 * The assistant panel receives the workspace's own composer as a child, so no
 * second engine, model registry or provider selector exists here.
 */

import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import styles from './build-dashboard.module.css';

export type DashboardTemplate = {
  slug: string;
  name: string;
  category: string;
  version: string;
  technologies: readonly string[];
  art: string | null;
};

export type DashboardStageState = 'complete' | 'active' | 'pending' | 'unavailable';
export type DashboardStage = { id: string; label: string; state: DashboardStageState; detail: string };

export type DashboardTone = 'ok' | 'warn' | 'bad' | 'none';
export type DashboardPlatform = { id: string; label: string; status: string; tone: DashboardTone; detail: string };
export type DashboardTarget = {
  id: string;
  label: string;
  ext: string;
  status: string;
  tone: DashboardTone;
  note: string;
  href?: string;
};
export type DashboardActivity = { id: string; at: string; message: string };

export type DashboardFacts = {
  project: string;
  branch: string;
  head: string;
  environment: string;
  runtime: string;
  provider: string;
  verification: string;
  deployment: string;
};

type IconProps = { name: 'spark' | 'github' | 'grid' | 'box' | 'layers' | 'target' | 'plug' | 'pulse' | 'clock' | 'windows' | 'android' | 'web' | 'terminal' | 'create' | 'develop' | 'verify' | 'ship' | 'bot' | 'send' };

const ICON_PATHS: Record<IconProps['name'], ReactNode> = {
  spark: <path d="M13 2 4 14h6l-1 8 9-12h-6z" />,
  github: <path d="M9 19c-4 1.5-4-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.3-.3 4.5-1.2 4.5-5A4 4 0 0 0 18 7.5 3.7 3.7 0 0 0 17.9 4S16.6 3.6 14 5.5a10.4 10.4 0 0 0-5 0C6.4 3.6 5.1 4 5.1 4A3.7 3.7 0 0 0 5 7.5 4 4 0 0 0 4 10.5c0 3.8 2.2 4.7 4.5 5-.6.6-.6 1.2-.5 2V21" />,
  grid: <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />,
  box: <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5" />,
  layers: <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5" />,
  target: <path d="M12 3v18M3 12h18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8" />,
  plug: <path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5" />,
  pulse: <path d="M3 12h4l2-6 3 12 2.5-6H21" />,
  clock: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2" />,
  windows: <path d="M3 5.5 10 4.5v7H3zM12 4.2 21 3v8.5h-9zM3 12.5h7v7L3 18.5zM12 12.5h9V21l-9-1.3z" />,
  android: <path d="M7 9h10v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM7 9a5 5 0 0 1 10 0M4 10v5M20 10v5M9 19v2M15 19v2M9.5 7.2v.01M14.5 7.2v.01" />,
  web: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3.6 9h16.8M3.6 15h16.8M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3" />,
  terminal: <path d="M4 6l5 6-5 6M12 18h8" />,
  create: <path d="M12 5v14M5 12h14" />,
  develop: <path d="M9 7 4 12l5 5M15 7l5 5-5 5" />,
  verify: <path d="m5 12 5 5L19 7" />,
  ship: <path d="M12 2c4 2.4 6 6.2 6 10l-3 3.5H9L6 12c0-3.8 2-7.6 6-10M9 15.5 7 21M15 15.5 17 21M12 11v.01" />,
  bot: <path d="M12 3v3M8 9h8a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3M9.5 13v.01M14.5 13v.01" />,
  send: <path d="M4 12 20 4l-7 16-2.5-6z" />,
};

function Icon({ name }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  );
}

function KnouxMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`} aria-hidden="true">
      <defs>
        <linearGradient id="knoux-dash-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--text-1)" />
          <stop offset="0.5" stopColor="var(--text-2)" />
          <stop offset="1" stopColor="var(--brand)" />
        </linearGradient>
      </defs>
      {MARK_PATHS.map((path) => (
        <path key={path.id} d={path.d} fill="url(#knoux-dash-mark)" />
      ))}
    </svg>
  );
}

function relativeTime(iso: string): string {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return 'TIME UNKNOWN';
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

const FEATURES = ['One Workspace', 'AI Agents', 'Real Plugins', 'Global Deployment'];

export type DashboardIntent = { label: string; prompt: string };

export type BuildDashboardProps = {
  templates: readonly DashboardTemplate[];
  journey: readonly DashboardStage[];
  platforms: readonly DashboardPlatform[];
  platformsNote: string;
  targets: readonly DashboardTarget[];
  activity: readonly DashboardActivity[];
  facts: DashboardFacts;
  intents: readonly DashboardIntent[];
  assistant: ReactNode;
  onOpenLauncher: () => void;
  onQuickIntent: (text: string) => void;
  disabled: boolean;
};

export function BuildDashboard({
  templates,
  journey,
  platforms,
  platformsNote,
  targets,
  activity,
  facts,
  intents,
  assistant,
  onOpenLauncher,
  onQuickIntent,
  disabled,
}: Readonly<BuildDashboardProps>) {
  const journeyDone = journey.filter((stage) => stage.state === 'complete').length;

  return (
    <div className={styles.dash}>
      <div className={styles.main}>
        {/* ------------------------------------------------------------ hero */}
        <section className={`${styles.panel} ${styles.hero}`} aria-labelledby="dash-hero-title">
          <div className={styles.heroBody}>
            <div className={styles.heroArt} aria-hidden="true">
              <div className={styles.heroDevice}>
                <div className={styles.heroDeviceBar}><span /><span /><span /></div>
                <div className={styles.heroDeviceBody}>
                  <KnouxMark className={styles.heroDeviceMark} />
                  <div className={styles.heroDeviceLines}><i /><i /><i /></div>
                </div>
              </div>
              <span className={styles.heroGlyph} data-g="windows"><Icon name="windows" /></span>
              <span className={styles.heroGlyph} data-g="android"><Icon name="android" /></span>
              <span className={styles.heroGlyph} data-g="web"><Icon name="web" /></span>
              <span className={styles.heroGlyph} data-g="term"><Icon name="terminal" /></span>
            </div>
            <div className={styles.heroCopy}>
              <div className={styles.heroTitleRow}>
                <h1 id="dash-hero-title" className={styles.heroTitle}>KNOuX Build</h1>
                <span className={styles.goldPill}>Create • Innovate • Deploy</span>
              </div>
              <p className={styles.heroLede}>
                Plan, prepare and ship applications with real provider routing and measured Build state.
              </p>
              <div className={styles.featurePills}>
                {FEATURES.map((feature) => (
                  <span key={feature} className={styles.featurePill}><i aria-hidden="true">✓</i>{feature}</span>
                ))}
              </div>
            </div>
          </div>

          <section className={styles.journey} aria-label="Your Build Journey">
            <div className={styles.journeyHead}>
              <strong>Your Build Journey</strong>
              <span>{journeyDone}/{journey.length} MEASURED</span>
            </div>
            <ol className={styles.steps}>
              {journey.map((stage) => (
                <li key={stage.id} className={styles.step} data-state={stage.state}>
                  <span className={styles.stepDot}><Icon name={stage.id === 'create' ? 'create' : stage.id === 'develop' ? 'develop' : stage.id === 'verify' ? 'verify' : 'ship'} /></span>
                  <span className={styles.stepLabel}>{stage.label}</span>
                  <span className={styles.stepDetail}>{stage.detail}</span>
                </li>
              ))}
            </ol>
          </section>
        </section>

        {/* --------------------------------------------------- quick actions */}
        <section className={styles.quickRow} aria-label="Quick actions">
          <button type="button" className={`${styles.quick} ${styles.quickPrimary}`} onClick={onOpenLauncher} disabled={disabled}>
            <span className={styles.quickIcon}><Icon name="create" /></span>
            <span className={styles.quickText}>Create New App<small>Project launcher</small></span>
          </button>
          <button type="button" className={styles.quick} onClick={onOpenLauncher} disabled={disabled}>
            <span className={styles.quickIcon}><Icon name="github" /></span>
            <span className={styles.quickText}>Import from GitHub<small>Public repositories</small></span>
          </button>
          <Link className={styles.quick} href="/build/market/catalog">
            <span className={styles.quickIcon}><Icon name="grid" /></span>
            <span className={styles.quickText}>Browse Templates<small>{templates.length} first-party</small></span>
          </Link>
          <Link className={styles.quick} href="/build/market">
            <span className={styles.quickIcon}><Icon name="box" /></span>
            <span className={styles.quickText}>Open Marketplace<small>Market · Agents</small></span>
          </Link>
        </section>

        {/* ---------------------------------------- templates | build targets */}
        <div className={styles.band}>
          <section className={styles.panel} aria-labelledby="dash-templates">
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}>
                <span className={styles.panelIcon}><Icon name="layers" /></span>
                <div>
                  <h2 id="dash-templates">Templates</h2>
                  <span className={styles.panelSub}>From the first-party registry</span>
                </div>
              </div>
              <Link className={styles.moreLink} href="/build/market/catalog">View All →</Link>
            </div>

            {templates.length ? (
              <div className={styles.templateGrid}>
                {templates.map((template) => (
                  <article key={template.slug} className={styles.templateCard}>
                    <div className={styles.templateArt}>
                      {template.art ? (
                        <Image src={template.art} alt="" width={640} height={360} sizes="(max-width: 900px) 90vw, 240px" />
                      ) : (
                        <span className={styles.templateArtFallback}>NO CAPTURED PREVIEW</span>
                      )}
                    </div>
                    <div className={styles.templateBody}>
                      <h3 className={styles.templateName}>{template.name}</h3>
                      <p className={styles.templateMeta}>
                        {template.category} · v{template.version}
                      </p>
                      <Link className={styles.templateUse} href={`/build/market/templates/${template.slug}`}>Use Template</Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className={styles.emptyNote}>The first-party template registry returned no records this render.</p>
            )}
          </section>

          <section className={styles.panel} aria-labelledby="dash-targets">
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}>
                <span className={styles.panelIcon}><Icon name="target" /></span>
                <div>
                  <h2 id="dash-targets">Build Targets</h2>
                  <span className={styles.panelSub}>Measured adapter support</span>
                </div>
              </div>
              <Link className={styles.moreLink} href="/build/deployments">Deployments →</Link>
            </div>
            <div className={styles.targetList}>
              {targets.map((target) => {
                const body = (
                  <>
                    <span className={styles.targetGlyph}><Icon name={target.id === 'windows' ? 'windows' : target.id === 'android' ? 'android' : 'web'} /></span>
                    <span>
                      <span className={styles.targetName}>{target.label}</span>
                      <span className={styles.targetExt}>{target.ext} · {target.note}</span>
                    </span>
                    <span className={styles.targetState}>
                      <span className={styles.statusBadge} data-tone={target.tone === 'none' ? undefined : target.tone}>{target.status}</span>
                    </span>
                  </>
                );
                return target.href ? (
                  <Link key={target.id} className={styles.targetCard} href={target.href}>{body}</Link>
                ) : (
                  <div key={target.id} className={styles.targetCard} title={target.note}>{body}</div>
                );
              })}
            </div>
          </section>
        </div>

        {/* ------------------------------------ plugins/extensions | project */}
        <div className={styles.band}>
          <section className={styles.panel} aria-labelledby="dash-plugins">
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}>
                <span className={styles.panelIcon}><Icon name="plug" /></span>
                <div>
                  <h2 id="dash-plugins">Plugins &amp; Extensions</h2>
                  <span className={styles.panelSub}>Connection state, measured</span>
                </div>
              </div>
              <Link className={styles.moreLink} href="/build/settings">Manage →</Link>
            </div>
            {platforms.length ? (
              <div className={styles.pluginList}>
                {platforms.slice(0, 4).map((platform) => (
                  <div key={platform.id} className={styles.pluginRow}>
                    <span className={styles.pluginGlyph} aria-hidden="true">{platform.label.slice(0, 2).toUpperCase()}</span>
                    <span style={{ minWidth: 0 }}>
                      <span className={styles.pluginName}>{platform.label}</span>
                      <span className={styles.pluginDetail}>{platform.detail}</span>
                    </span>
                    <span className={styles.statusBadge} data-tone={platform.tone === 'none' ? undefined : platform.tone}>{platform.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.emptyNote}>No integration capability inventory was readable on this deployment.</p>
            )}
            {platformsNote ? <p className={styles.noteClamp} title={platformsNote}>{platformsNote}</p> : null}
          </section>

          <section className={styles.panel} aria-labelledby="dash-status">
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}>
                <span className={styles.panelIcon}><Icon name="pulse" /></span>
                <div>
                  <h2 id="dash-status">Project Status</h2>
                  <span className={styles.panelSub}>Live adapter reading</span>
                </div>
              </div>
            </div>
            <div className={styles.statusFace}>
              <div className={styles.statusTop}>
                <span
                  className={styles.statusCheck}
                  data-tone={facts.environment === 'UNKNOWN' ? undefined : 'ok'}
                  aria-hidden="true"
                >
                  <Icon name={facts.environment === 'UNKNOWN' ? 'pulse' : 'verify'} />
                </span>
                <div className={styles.statusTopText}>
                  <h3 className={styles.statusHeadline}>{facts.project}</h3>
                  <span className={styles.statusBadge} data-tone={facts.environment === 'UNKNOWN' ? undefined : 'ok'}>{facts.environment}</span>
                </div>
              </div>
              <p className={styles.statusNote}>
                Read from the running adapter. UNKNOWN is never promoted to READY.
              </p>
              <dl className={styles.statusFacts}>
                <div><dt>Branch</dt><dd>{facts.branch}</dd></div>
                <div><dt>Head</dt><dd>{facts.head}</dd></div>
                <div><dt>Runtime</dt><dd>{facts.runtime}</dd></div>
                <div><dt>Verification</dt><dd>{facts.verification}</dd></div>
                <div><dt>Provider</dt><dd>{facts.provider}</dd></div>
                <div><dt>Deployment</dt><dd>{facts.deployment ?? 'UNKNOWN'}</dd></div>
              </dl>
              <div className={styles.statusActions}>
                <button type="button" className={styles.goldButton} onClick={onOpenLauncher} disabled={disabled}>
                  <Icon name="create" /> Start Build
                </button>
                <Link className={styles.ghostButton} href="/build/engineering">Open Engineering →</Link>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* -------------------------------------------------------------- rail */}
      <aside className={styles.rail}>
        <section className={styles.panel} aria-labelledby="dash-assistant">
          <div className={styles.assistant}>
            <div className={styles.assistantTop}>
              <span className={styles.assistantAvatar}><Icon name="bot" /></span>
              <div style={{ minWidth: 0 }}>
                <div className={styles.assistantName} id="dash-assistant">KNOuX Assistant</div>
                <div className={styles.assistantHint}>Planning · canonical provider runtime</div>
              </div>
              <span className={styles.assistantPing} aria-hidden="true" />
            </div>
            <div className={styles.chips} role="group" aria-label="Suggested intents">
              {intents.map((intent) => (
                <button key={intent.label} type="button" className={styles.chip} disabled={disabled} onClick={() => onQuickIntent(intent.prompt)}>{intent.label}</button>
              ))}
            </div>
            {assistant}
          </div>
        </section>

        <section className={styles.panel} aria-labelledby="dash-activity">
          <div className={styles.railPanelTitle}>
            <h2 id="dash-activity"><Icon name="clock" /> Recent Activity</h2>
            <span className={styles.moreLink}>{activity.length} EVENTS</span>
          </div>
          {activity.length ? (
            <ul className={styles.activityList}>
              {activity.slice(0, 6).map((entry) => (
                <li key={entry.id} className={styles.activityItem}>
                  <span className={styles.activityDot}><Icon name="pulse" /></span>
                  <span className={styles.activityBody}>
                    <span className={styles.activityMessage}>{entry.message}</span>
                    <span className={styles.activityTime}>{relativeTime(entry.at)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.emptyNote}>
              No activity has been recorded in this session. Events appear here only when the workspace performs a
              real read, route or request.
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
