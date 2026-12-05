'use client';

import { useEffect, type Dispatch, type SetStateAction } from 'react';

/**
 * Scroll-driven activation for an archive.
 *
 * The archive lists records in a column and keeps a context panel beside
 * them. The panel follows the reader down the column: the record that is most
 * visible becomes the active one. It is a real reading aid, not decoration,
 * so it has to behave the way a reader expects:
 *
 *   - when the reader reduces motion, everything is shown at once, because a
 *     fade that never runs would leave records invisible;
 *   - the observer is torn down when the archive unmounts;
 *   - the threshold is high enough that a record has to be genuinely in the
 *     middle of the viewport before it takes over.
 */
export function useArchiveActivation(
  root: React.RefObject<HTMLElement | null>,
  selector: string,
  setActive: Dispatch<SetStateAction<number>>,
) {
  useEffect(() => {
    const host = root.current;
    if (!host) return;

    const targets = Array.from(host.querySelectorAll<HTMLElement>(selector));
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((target) => target.setAttribute('data-visible', 'true'));
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      targets.forEach((target) => target.setAttribute('data-visible', 'true'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          target.setAttribute('data-visible', entry.isIntersecting ? 'true' : 'false');
          if (entry.isIntersecting && entry.intersectionRatio >= 0.52) {
            const index = Number(target.dataset.archiveIndex);
            if (Number.isFinite(index)) setActive(index);
          }
        }
      },
      { rootMargin: '-12% 0px -22% 0px', threshold: [0.08, 0.52, 0.78] },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [root, selector, setActive]);
}
