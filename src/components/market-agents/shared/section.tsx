import Link from 'next/link';
import styles from '../market-agents.module.css';
import { MgIcon, type MgIconName } from './icons';

const MARKET_TABS: { href: string; label: string; icon: MgIconName; key: string }[] = [
  { key: 'home', href: '/build/market', label: 'Overview', icon: 'store' },
  { key: 'catalog', href: '/build/market/catalog', label: 'Catalogue', icon: 'compass' },
  { key: 'library', href: '/build/market/library', label: 'My Library', icon: 'layers' },
  { key: 'studio', href: '/build/market/studio', label: 'Creator Studio', icon: 'palette' },
  { key: 'remix', href: '/build/market/remix', label: 'Remix Lab', icon: 'move' },
];

const AGENT_TABS: { href: string; label: string; icon: MgIconName; key: string }[] = [
  { key: 'directory', href: '/build/agents', label: 'Directory', icon: 'bot' },
  { key: 'studio', href: '/build/agents/studio', label: 'Agent Studio', icon: 'network' },
  { key: 'workflows', href: '/build/agents/workflows', label: 'Workflows', icon: 'workflow' },
];

/**
 * Section masthead: identity on the left, the section's own surfaces on the
 * right. Both Market and Agents are siblings inside the Build workspace, so the
 * workspace rail keeps its state and these tabs only move within the section.
 */
export function SectionMasthead({ area, active }: Readonly<{ area: 'market' | 'agents'; active: string }>) {
  const tabs = area === 'market' ? MARKET_TABS : AGENT_TABS;
  return (
    <header className={styles.masthead}>
      <div className={styles.mastheadLeft}>
        <span className={styles.mastheadMark} aria-hidden="true">
          <MgIcon name={area === 'market' ? 'store' : 'bot'} size={19} />
        </span>
        <span className={styles.mastheadCopy}>
          <b>{area === 'market' ? 'KNOUX Market' : 'KNOUX Agents'}</b>
          <span>{area === 'market' ? 'First-party registry' : 'Autonomous agent system'}</span>
        </span>
      </div>
      <nav className={styles.sectionTabs} aria-label={area === 'market' ? 'Market surfaces' : 'Agents surfaces'}>
        {tabs.map((tab) => (
          <Link key={tab.key} href={tab.href} aria-current={active === tab.key ? 'page' : undefined}>
            <MgIcon name={tab.icon} size={14} />
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}