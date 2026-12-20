'use client';

/**
 * The live caption beside the mascot and the visually hidden announcement.
 *
 * The bubble is decorative (aria-hidden); the only thing a screen reader hears
 * is the `role="status"` region, which the runtime updates on state changes
 * only — never on every streamed chunk.
 */

import styles from './mascot.module.css';
import type { Caption } from './mascot-state';

export function Bubble({ c }: Readonly<{ c?: Caption }>) {
  if (!c) return null;
  return (
    <div className={styles.bubble} dir="auto" aria-hidden="true" data-part="bubble">
      <span className={styles.bubbleTag}>{c.tag}</span>
      <bdi className={styles.bubbleText}>{c.text}</bdi>
    </div>
  );
}

export function Announce({ text }: Readonly<{ text: string }>) {
  return (
    <div className={styles.visuallyHidden} role="status" aria-live="polite" data-part="announce">
      {text}
    </div>
  );
}
