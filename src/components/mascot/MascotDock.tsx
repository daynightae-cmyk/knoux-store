'use client';

/**
 * The mascot dock: the fixed anchor at the inline-end above the footer.
 *
 * While a real generation is writing, the dock follows the active editor line
 * with ONE requestAnimationFrame loop that is cancelled whenever the tab is
 * hidden. It never sits on top of a visible code line: it is placed beside the
 * editor's inline-end edge, clamped to the viewport.
 *
 * The editor in this checkout is the CodeSurface textarea (`textarea.bo-code__body`)
 * — there is no Monaco or CodeMirror. `[data-active-line]` is honoured when a
 * surface marks its active line, which is the documented fallback.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './mascot.module.css';
import { KnouxMascot } from './KnouxMascot';
import { Bubble } from './MascotBubble';
import type { Model } from './mascot-state';

const SIZE = 160;

type LineBox = { right: number; top: number; height: number };

export type MascotLogEntry = { at: string; label: string; detail: string };

function locateActiveLine(): LineBox | null {
  const marked = document.querySelector<HTMLElement>('[data-active-line]');
  if (marked) {
    const rect = marked.getBoundingClientRect();
    if (rect.width && rect.height) return { right: rect.right, top: rect.top, height: rect.height };
  }
  const area = document.querySelector<HTMLTextAreaElement>('textarea.bo-code__body');
  if (!area) return null;
  const rect = area.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const cs = window.getComputedStyle(area);
  const lineHeight = Number.parseFloat(cs.lineHeight) || Number.parseFloat(cs.fontSize) * 1.5 || 18;
  const before = area.value.slice(0, area.selectionStart ?? 0);
  const row = before.split('\n').length - 1;
  const padTop = Number.parseFloat(cs.paddingTop) || 0;
  const top = rect.top + padTop + row * lineHeight - area.scrollTop;
  return { right: rect.right, top, height: lineHeight };
}

export function MascotDock({ model, log }: Readonly<{ model: Model; log: readonly MascotLogEntry[] }>) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const curRef = useRef({ x: 0, y: 0 });
  const [details, setDetails] = useState(false);

  const moveTo = useCallback((next: { x: number; y: number }) => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const node = nodeRef.current;
      if (!node) return;
      const target = `translate3d(${next.x}px,${next.y}px,0)`;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        node.style.transform = target;
        curRef.current = next;
        return;
      }
      const from = `translate3d(${curRef.current.x}px,${curRef.current.y}px,0)`;
      const anim = node.animate([{ transform: from }, { transform: target }], {
        duration: 280,
        easing: 'cubic-bezier(.2,.8,.2,1)',
      });
      anim.onfinish = () => {
        node.style.transform = target;
        anim.cancel();
      };
      curRef.current = next;
    });
  }, []);

  const reset = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    const node = nodeRef.current;
    if (node) {
      for (const anim of node.getAnimations()) anim.cancel();
      node.style.transform = '';
    }
    curRef.current = { x: 0, y: 0 };
  }, []);

  /* One rAF loop. Only while writing, and it stops the moment the tab hides. */
  useEffect(() => {
    if (model.pose !== 'writing') {
      reset();
      return;
    }
    let last = '';
    const tick = () => {
      rafRef.current = 0;
      if (document.visibilityState !== 'visible') return;
      const box = locateActiveLine();
      if (box) {
        const maxX = window.innerWidth - SIZE - 8;
        const x = Math.min(Math.max(8, box.right + 12), Math.max(8, maxX));
        const y = Math.max(8, box.top + box.height / 2 - SIZE * 0.35);
        const key = `${Math.round(x)}:${Math.round(y)}`;
        if (key !== last) {
          last = key;
          moveTo({ x, y });
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [model.pose, moveTo, reset]);

  return (
    <div className={styles.dock} data-kx-mascot data-pose={model.pose} ref={nodeRef}>
      <div className={styles.dockRow}>
        <Bubble c={model.caption} />
        <div className={styles.dockMascot}>
          <KnouxMascot pose={model.pose} anger={model.anger} size={SIZE} lineLengths={model.lineLengths} />
        </div>
        <div className={styles.dockActions}>
          <button
            type="button"
            className={styles.dockButton}
            aria-expanded={details}
            aria-controls="kx-mascot-details"
            onClick={() => setDetails((open) => !open)}
          >
            {details ? 'إخفاء' : 'التفاصيل'}
          </button>
        </div>
        {details ? (
          <div className={styles.details} id="kx-mascot-details" role="log" aria-label="سجل أحداث التميمة">
            {log.length === 0 ? (
              <div className={styles.detailsRow}>لا أحداث بعد</div>
            ) : (
              log.map((entry, index) => (
                <div className={styles.detailsRow} key={`${entry.at}-${index}`}>
                  <span className={styles.detailsKey}>{entry.label}</span>
                  <span className={styles.detailsValue} dir="ltr">{entry.detail}</span>
                  <span className={styles.detailsValue} dir="ltr">{entry.at}</span>
                </div>
              ))
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
