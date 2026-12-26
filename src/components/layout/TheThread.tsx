'use client';

import { usePathname } from 'next/navigation';
import { divisions } from '@/lib/entities';
import styles from './TheThread.module.css';

/**
 * TheThread — the visual connective tissue of the KNOuX store (v2 brief).
 * A thin, violet luminous line on the screen edge representing the
 * institutional layout (8 wings). The current wing is highlighted,
 * and movement between wings is a seamless transition of the glow.
 */
export function TheThread() {
  const pathname = usePathname();

  // Find which wing the current path belongs to.
  const activeWingIndex = divisions.findIndex((wing) => {
    if (wing.route === pathname) return true;
    // Handle sub-routes (e.g., /growth/seo belongs to /growth)
    if (pathname.startsWith(wing.route) && wing.route !== '/') return true;
    return false;
  });

  // Fallback to index 0 (Software) or a neutral state if not in a wing.
  const currentIndex = activeWingIndex === -1 ? -1 : activeWingIndex;

  return (
    <nav className={styles.threadContainer} aria-label="Institutional location">
      <div className={styles.track}>
        {divisions.map((wing, index) => (
          <div 
            key={wing.id} 
            className={`${styles.node} ${currentIndex === index ? styles.nodeActive : ''}`}
            title={wing.label}
            data-index={index + 1}
          />
        ))}
        <div 
          className={styles.glow} 
          style={{ 
            transform: currentIndex === -1 
              ? 'translateY(-50%) scale(0)' 
              : `translateY(${((currentIndex + 0.5) / divisions.length) * 100}%) scale(1)` 
          }} 
        />
      </div>
    </nav>
  );
}
