'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { divisions } from '@/lib/entities';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './TheThread.module.css';

/**
 * TheThread — the visual connective tissue of the KNOuX store (v2 brief).
 *
 * One element, two readings:
 *  - `rail`  (default): a thin violet luminous line on the screen edge with
 *    eight nodes, one per wing. The current wing is lit. Decorative only.
 *  - `floor`: the same eight-node line as an interactive floor plan in the
 *    site footer — the institution laid flat, every wing a real link.
 *
 * Public pages outside Build only: Build mounts its own R3 shell and
 * WordPress is locked, so neither gets the rail or the floor plan.
 */

function activeWingIndexFor(pathname: string): number {
  return divisions.findIndex((wing) => {
    if (wing.route === pathname) return true;
    // Sub-routes (e.g., /growth/seo) belong to their wing.
    if (wing.route !== '/' && pathname.startsWith(`${wing.route}/`)) return true;
    return false;
  });
}

export function TheThread({ variant = 'rail' }: { variant?: 'rail' | 'floor' }) {
  const pathname = usePathname() ?? '/';
  const language = useSiteLanguage();
  const t = (text: string) => translatedSiteCopy(text, language);

  const isBuild = pathname === '/build' || pathname.startsWith('/build/');
  const isWordPress = pathname === '/wordpress' || pathname.startsWith('/wordpress/');
  if (isBuild || isWordPress) return null;

  const currentIndex = activeWingIndexFor(pathname);

  if (variant === 'floor') {
    return (
      <nav className={styles.floor} aria-label={t('The Thread — eight wings')} data-thread="floor">
        <div className={styles.floorHead}>
          <span className={styles.floorLabel}>{t('THE THREAD / FLOOR PLAN')}</span>
          <span className={styles.floorCount}>{String(divisions.length).padStart(2, '0')} {t('WINGS')}</span>
        </div>
        <div className={styles.floorRail}>
          <span className={styles.floorLine} aria-hidden="true" />
          {divisions.map((wing, index) => {
            const current = currentIndex === index;
            return (
              <Link
                key={wing.id}
                href={wing.route}
                prefetch={false}
                className={styles.floorNode}
                data-active={current ? 'true' : undefined}
                aria-current={current ? 'page' : undefined}
              >
                <span className={styles.floorDot} aria-hidden="true" />
                <span className={styles.floorIndex}>{wing.index}</span>
                <span className={styles.floorName}>{t(wing.label)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <div className={styles.threadContainer} aria-hidden="true" data-thread="rail">
      <div className={styles.track}>
        {divisions.map((wing, index) => (
          <span
            key={wing.id}
            className={`${styles.node} ${currentIndex === index ? styles.nodeActive : ''}`}
            data-wing={wing.id}
            data-index={index + 1}
          />
        ))}
        <span
          className={styles.glow}
          style={{
            transform: currentIndex === -1
              ? 'translateY(-50%) scale(0)'
              : `translateY(${((currentIndex + 0.5) / divisions.length) * 100}%) scale(1)`,
          }}
        />
      </div>
    </div>
  );
}
