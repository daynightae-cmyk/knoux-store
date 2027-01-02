import Link from 'next/link';
import styles from '../market-agents.module.css';
import { MgIcon, type MgIconName } from './icons';

const MARKET_TABS: { href: string; label: string; icon: MgIconName; key: string }[] = [
  { key: 'home', href: '/build/market', label: 'نظرة عامة', icon: 'store' },
  { key: 'catalog', href: '/build/market/catalog', label: 'الكتالوج', icon: 'compass' },
  { key: 'library', href: '/build/market/library', label: 'مكتبتي', icon: 'layers' },
  { key: 'studio', href: '/build/market/studio', label: 'استوديو الإبداع', icon: 'palette' },
  { key: 'skills', href: '/build/market/skills', label: 'KNOuX Skills', icon: 'gem' },
  { key: 'remix', href: '/build/market/remix', label: 'مختبر الدمج', icon: 'move' },
];

const AGENT_TABS: { href: string; label: string; icon: MgIconName; key: string }[] = [
  { key: 'directory', href: '/build/agents', label: 'الدليل', icon: 'bot' },
  { key: 'studio', href: '/build/agents/studio', label: 'الاستوديو', icon: 'network' },
  { key: 'workflows', href: '/build/agents/workflows', label: 'سير العمل', icon: 'workflow' },
];

/**
 * Section masthead: identity on the left, an optional real search field in the
 * centre and the section's own surfaces on the right. The search submits to the
 * catalogue's own filter, so it is a working control, never decoration.
 */
export function SectionMasthead({
  area,
  active,
  searchAction,
}: Readonly<{ area: 'market' | 'agents'; active: string; searchAction?: string }>) {
  const tabs = area === 'market' ? MARKET_TABS : AGENT_TABS;
  return (
    <header className={styles.masthead} dir="rtl">
      <div className={styles.mastheadLeft}>
        <span className={styles.mastheadMark} aria-hidden="true">
          <MgIcon name={area === 'market' ? 'store' : 'bot'} size={19} />
        </span>
        <span className={styles.mastheadCopy}>
          <b>{area === 'market' ? 'متجر KNOuX' : 'وكلاء KNOuX'}</b>
          <span>{area === 'market' ? 'سجل الطرف الأول' : 'منظومة وكلاء مستقلة'}</span>
        </span>
      </div>
      {searchAction ? (
        <form className={styles.mastheadSearch} action={searchAction} role="search">
          <MgIcon name="compass" size={14} />
          <input type="search" name="q" placeholder={`ابحث في ${area === 'market' ? 'متجر KNOuX' : 'وكلاء KNOuX'}…`} aria-label={`ابحث في ${area === 'market' ? 'متجر KNOuX' : 'وكلاء KNOuX'}`} />
        </form>
      ) : null}
      <nav className={styles.sectionTabs} aria-label={area === 'market' ? 'أقسام المتجر' : 'أقسام الوكلاء'}>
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

/**
 * Section heading in the reference grammar: a gold vertical bar, the title and a
 * single trailing "View all" affordance. No explanatory paragraph — the reference
 * keeps these bands quiet.
 */
export function SectionHead({
  title,
  href,
  linkLabel = 'View all',
}: Readonly<{ title: string; href?: string; linkLabel?: string }>) {
  return (
    <div className={styles.headRow}>
      <h2 className={styles.headTitle}>
        <i aria-hidden="true" />
        {title}
      </h2>
      {href ? (
        <Link className={styles.headLink} href={href}>
          {linkLabel} <MgIcon name="arrow" size={12} />
        </Link>
      ) : null}
    </div>
  );
}
