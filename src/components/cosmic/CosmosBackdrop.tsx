'use client';

/**
 * CosmosBackdrop — the shared KNOuX night sky.
 *
 * A pure CSS/DOM composition (no canvas, no WebGL, no images) painted only
 * from the canonical `--knoux-*` tokens: deep space base, drifting violet
 * nebula, a faint gold horizon, two parallax star depths and an ember bed.
 * It is the atmosphere shared by the opening splash and any full-screen
 * surface that needs the same universe behind it.
 */

import styles from './cosmos-backdrop.module.css';

export function CosmosBackdrop({ className }: Readonly<{ className?: string }>) {
  return (
    <div
      className={className ? `${styles.cosmos} ${className}` : styles.cosmos}
      data-cosmos-backdrop
      aria-hidden="true"
    >
      <span className={styles.nebula} />
      <span className={styles.aurora} />
      <span className={styles.starsFar} />
      <span className={styles.starsNear} />
      <span className={styles.horizon} />
      <span className={styles.embers} />
      <span className={styles.vignette} />
    </div>
  );
}
