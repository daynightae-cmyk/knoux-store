'use client';

/**
 * Command Center — the workspace shell.
 *
 * Composes the context bar, the left rail with the client switcher, the
 * contextual KNOuX dock, and the active screen. It owns no data of its own; the
 * client selection lives in the workspace context so every child reads the same
 * state.
 *
 * `isActive` is passed in rather than read from the router so the shell does not
 * need `usePathname`, keeping it renderable from a server component too.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { COMMAND_GROUPS, areaHref, type CommandArea } from './navigation';
import { CommandIcon } from './CommandIcon';
import { trapDialogFocus } from './dialog-focus';
import { CommandDock, type DockSurface } from './CommandDock';
import { useWorkspace } from './workspace-context';

import { CapabilityBadge, ConnectionBadge } from './primitives';
import { SiteLanguagePicker } from '@/components/i18n/SiteLanguage';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import styles from './command.module.css';
/**
 * Route copy resolved against the site language.
 *
 * The hook lives here, in the component, rather than in a shared `usePageCopy`:
 * that module imported the language store, which every page already loads, so
 * the bundler grouped the route catalogue into the shared chunk and shipped it
 * to pages that never show route copy.
 */
function useRouteCopy() {
  const language = useSiteLanguage();
  return (english: string, arabic?: string) => resolveRouteCopy(language, english, arabic);
}

export type CommandShellProps = {
  area: CommandArea;
  children: ReactNode;
  dock: DockSurface;
  /** Small metrics shown in the context bar strip. */
  facts?: { label: string; value: string }[];
  production?: { actions: ReactNode };
};

export function CommandShell({ area, children, dock, facts = [], production }: CommandShellProps) {
  const navigation = useRef<HTMLDialogElement>(null);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const fullWidth = Boolean(production);
  useEffect(() => {
    if (!navigationOpen) return;
    const dialog = navigation.current;
    const overflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    const desktop = matchMedia('(min-width: 1081px)');
    const resize = () => { if (desktop.matches && !fullWidth) setNavigationOpen(false); };
    desktop.addEventListener('change', resize);
    return () => {
      desktop.removeEventListener('change', resize);
      dialog?.close();
      document.body.style.overflow = overflow;
    };
  }, [navigationOpen, fullWidth]);
  const { records, clients, activeClient, setActiveClientId, isDemoWorkspace, demoReason } = useWorkspace();
  const t = useRouteCopy();
  const connections = records.connections;
  const blocked = connections.filter((connection) => connection.state === 'BLOCKED').length;
  const needsWork = connections.filter(
    (connection) => connection.state === 'EXPIRED' || connection.state === 'PERMISSION_REQUIRED',
  ).length;

  const navigationContent = (<>
          <div className={styles.commandSwitch ?? ''}>
            <span className={styles.commandSwitchLabel ?? ''}>{t('Client workspace', 'مساحة عمل العميل')}</span>
            <div className={styles.commandSwitchRow ?? ''} role="group" aria-label={t('Select client', 'اختر العميل')}>
              {clients.map((client) => (
                <button
                  key={client.id}
                  type="button"
                  className={styles.commandClient ?? ''}
                  aria-pressed={client.id === activeClient.id}
                  onClick={() => setActiveClientId(client.id)}
                >
                  <span className={styles.commandClientDot ?? ''} aria-hidden="true" />
                  <span className={styles.commandClientName ?? ''}>{client.name}</span>
                </button>
              ))}
            </div>
            <p
              style={{
                fontFamily: 'var(--mono)',
                fontSize: 12,
                letterSpacing: '0.08em',
                color: 'var(--cc-ink-4)',
                margin: '10px 0 0',
                lineHeight: 1.6,
              }}
            >
              {demoReason ?? 'Authenticated stored workspace. Connection health is shown separately.'}
            </p>
          </div>

          <div className={styles.commandRailNav ?? ''}>
            {COMMAND_GROUPS.map((group) => (
              <div key={group.label} className={styles.commandRailGroup ?? ''}>
                <p className={styles.commandRailLabel ?? ''}>{group.label}</p>
                {group.areas.map((entry) => (
                  <Link
                    key={entry.slug || 'root'}
                    href={areaHref(entry.slug)}
                    className={styles.commandNavItem ?? ''}
                    aria-current={entry.slug === area.slug ? 'page' : undefined}
                    onClick={() => setNavigationOpen(false)}
                  >
                    <CommandIcon code={entry.code} /><span>{t(entry.label, entry.labelAr)}</span>
                    <span className={styles.commandNavCode ?? ''}>{entry.code}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>

          <div className={styles.commandRailGroup ?? ''}>
            <p className={styles.commandRailLabel ?? ''}>{t('Public division', 'القسم العام')}</p>
            <Link onClick={() => setNavigationOpen(false)} href="/growth" className={styles.commandNavItem ?? ''}>
              <span>{t('KNOuX Growth', 'نمو KNOuX')}</span>
              <span className={styles.commandNavCode ?? ''}>04</span>
            </Link>
          </div>
        </>);
  return (
    <div className={styles.command ?? ''} data-production={fullWidth || undefined}>
      <header className={styles.commandBar ?? ''}>
        <div className={styles.commandIdent ?? ''}>
          <KnouxMark />
          <span className={styles.commandIdentText ?? ''}>
            <span className={styles.commandName ?? ''}>KNOuX Growth Command</span>
            <span className={styles.commandSub ?? ''}>Revenue Flight Deck · human-controlled growth</span>
          </span>
        </div>

        <div className={styles.commandStrip ?? ''} tabIndex={0} role="group" aria-label="Workspace status indicators">
          {facts.map((fact) => (
            <div key={fact.label} className={styles.commandFact ?? ''}>
              <span className={styles.commandFactLabel ?? ''}>{fact.label}</span>
              <span className={styles.commandFactValue ?? ''}>{fact.value}</span>
            </div>
          ))}
          <div className={styles.commandFact ?? ''}>
            <span className={styles.commandFactLabel ?? ''}>{t('Connection health', 'حالة الاتصال')}</span>
            <span className={styles.commandFactValue ?? ''} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {isDemoWorkspace ? (
                <CapabilityBadge state="CONFIG_REQUIRED" />
              ) : (
                <span>{t('Stored workspace', 'مساحة عمل محفوظة')} · {connections.filter((connection) => connection.state === 'CONNECTED' && connection.origin !== 'FIXTURE').length}/{connections.length} {t('connected', 'متصل')}</span>
              )}
              {needsWork > 0 ? <span>{needsWork} {t('need attention', 'تحتاج مراجعة')}</span> : null}
              {blocked > 0 ? <span>{blocked} {t('blocked', 'محجوب')}</span> : null}
            </span>
          </div>
          {/* The command route group hides the site masthead, so the one site
              language authority has to be surfaced here — otherwise this
              operating console is the one surface where the visitor cannot
              choose the language. */}
          <div className={styles.commandFact ?? ''}>
            <SiteLanguagePicker />
          </div>
        </div>
      </header>

      <div className={styles.commandBody ?? ''}>
        <button className={styles.commandNavigationToggle} type="button" aria-label={t(`${activeClient.name} — Workspace navigation +`, `${activeClient.name} — تنقل مساحة العمل +`)} aria-haspopup="dialog" aria-controls="command-navigation" aria-expanded={navigationOpen} onClick={() => setNavigationOpen(true)}>{activeClient.name}{' '}<span>{t('Workspace navigation +', 'تنقل مساحة العمل +')}</span></button>
        {!fullWidth && <nav className={styles.commandRail} aria-label={t('Command Center sections', 'أقسام مركز القيادة')}>{navigationContent}</nav>}
        <dialog ref={navigation} id="command-navigation" className={styles.navigationDialog} aria-label={t('Workspace navigation', 'تنقل مساحة العمل')} onKeyDown={trapDialogFocus} onCancel={event => { event.preventDefault(); setNavigationOpen(false); }} onClick={(event) => { if (event.target === event.currentTarget) setNavigationOpen(false); }}><button type="button" className={styles.closeNavigation} onClick={() => setNavigationOpen(false)}>{t('Close navigation ×', 'إغلاق التنقل ×')}</button><nav aria-label={t('Mobile Command Center sections', 'أقسام مركز القيادة للجوال')}>{navigationContent}</nav></dialog>

        <main className={styles.commandMain ?? ''} id="main-content" tabIndex={-1}>
          <div className={styles.commandHead ?? ''}>
            <div className={styles.commandHeadText ?? ''}>
              <span className={styles.commandEyebrow ?? ''}>
                {fullWidth ? t('KNOuX Growth / Client Studio', 'نمو KNOuX / استوديو العميل') : area.code} · {activeClient.name}
              </span>
              <h1 className={styles.commandTitle ?? ''}>{fullWidth ? t('Campaign production', 'إنتاج الحملات') : t(area.label, area.labelAr)}</h1>
              {!fullWidth && <p className={styles.commandLede ?? ''}>{area.purpose}</p>}
            </div>
            <div className={styles.commandHeadActions ?? ''}>
              {production?.actions ?? connections.slice(0, 3).map((connection) => (
                <ConnectionBadge key={connection.id} state={connection.state} />
              ))}
            </div>
          </div>

          {!fullWidth && <CommandDock surface={dock} />}

          {children}

          {fullWidth && <CommandDock surface={dock} />}
          <p className={styles.ccFoot ?? ''}>
            <strong>One intelligence.</strong> Every channel, every client. KNOuX reasons through the
            KNOuX Intelligence layer; Meta and Google are connectors, not the brain. No campaign can
            spend without a named human approving a frozen budget.
          </p>
        </main>
      </div>
    </div>
  );
}

function KnouxMark() {
  return (
    <svg className={styles.commandGlyph ?? ''} viewBox="0 0 24 32" fill="none" aria-hidden="true">
      <path
        d="M12 1 L23 7 L23 25 L12 31 L1 25 L1 7 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.6"
      />
      <path d="M12 1 L12 31" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
      <path d="M1 7 L23 25 M23 7 L1 25" stroke="currentColor" strokeWidth="0.7" opacity="0.2" />
      <circle cx="12" cy="16" r="3.2" fill="currentColor" opacity="0.82" />
    </svg>
  );
}
