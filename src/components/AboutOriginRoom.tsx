'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { qualityEvent, type QualityTier } from '@/components/QualityControl';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import {
  anchors,
  readOriginRoomColors,
  type AnchorId,
  type OriginRoomColors,
  type Phase,
} from './about-origin-room-scene';
import styles from './AboutOriginRoom.module.css';

/**
 * The WebGL room is a bounded content element, not a page background, so it
 * loads on demand: `three` and React Three Fiber stay out of this route's
 * initial chunks and out of the server render.
 */
const AboutOriginRoomCanvas = dynamic(
  () => import('./AboutOriginRoomCanvas').then((module) => module.AboutOriginRoomCanvas),
  { ssr: false, loading: () => null },
);

export function AboutOriginRoom() {
  const host = useRef<HTMLElement>(null);
  const anchorButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const [phase, setPhase] = useState<Phase>('closed');
  const [selected, setSelected] = useState<AnchorId | null>(null);
  const [cameraFocus, setCameraFocus] = useState<AnchorId | null>(null);
  const [reduced, setReduced] = useState(false);
  const [quality, setQuality] = useState<QualityTier>('auto');
  const [supported, setSupported] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(true);
  const [mobile, setMobile] = useState(false);
  const [colors, setColors] = useState<OriginRoomColors | null>(null);
  const selectedIndex = anchors.findIndex((anchor) => anchor.id === selected);
  const selectedAnchor = anchors[selectedIndex];

  const inspect = (id: AnchorId) => {
    setSelected(id);
    setCameraFocus(id);
  };
  const returnToRoom = useCallback(() => {
    setSelected(null);
    setCameraFocus(null);
    anchorButtons.current[selectedIndex]?.focus({ preventScroll: true });
  }, [selectedIndex]);

  useEffect(() => {
    const sync = () => setColors(readOriginRoomColors());
    const observer = new MutationObserver(sync);
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    sync();
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    scheme.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      scheme.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compact = window.matchMedia('(max-width: 760px)');
    const sync = () => {
      setReduced(motion.matches);
      setMobile(compact.matches);
    };
    const probe = window.setTimeout(() => {
      sync();
      try {
        const canvas = document.createElement('canvas');
        setSupported(Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl')));
      } catch {
        setSupported(false);
      }
      const saved = localStorage.getItem('knoux-quality');
      if (saved && ['auto', 'high', 'balanced', 'low'].includes(saved)) setQuality(saved as QualityTier);
    }, 0);
    const onQuality = (event: Event) => setQuality((event as CustomEvent<QualityTier>).detail);
    const onVisibility = () => setVisible(!document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting) && !document.hidden),
      { threshold: 0.01 },
    );
    if (host.current) observer.observe(host.current);
    motion.addEventListener('change', sync);
    compact.addEventListener('change', sync);
    window.addEventListener(qualityEvent, onQuality);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(probe);
      observer.disconnect();
      motion.removeEventListener('change', sync);
      compact.removeEventListener('change', sync);
      window.removeEventListener(qualityEvent, onQuality);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (document.activeElement === document.body || host.current?.contains(document.activeElement)) returnToRoom();
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [selected, returnToRoom]);

  useEffect(() => {
    if (phase !== 'waking') return;
    const timer = window.setTimeout(() => setPhase('ready'), reduced ? 0 : supported === false ? 650 : 1800);
    return () => window.clearTimeout(timer);
  }, [supported, phase, reduced]);

  const enter = () => {
    setSelected(null);
    setCameraFocus(null);
    setPhase('waking');
  };

  useEffect(() => {
    if (phase === 'ready' && document.activeElement === document.body) anchorButtons.current[0]?.focus({ preventScroll: true });
  }, [phase]);

  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8;
  const tier = quality === 'auto' ? (cores <= 4 ? 'low' : 'balanced') : quality;
  const budget = reduced
    ? 5000
    : mobile
      ? Math.min(tier === 'low' ? 6500 : 9000, 9000)
      : tier === 'high'
        ? 26000
        : tier === 'balanced'
          ? 15000
          : 6500;

  const classes = [
    'origin-room',
    styles.room,
    'origin-room--' + phase,
    selected ? 'origin-room--inspecting' : '',
    selected === 'work' || selected === 'founder' ? 'origin-room--focus-right' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section ref={host} className={classes} aria-labelledby="origin-title">
      <div className="origin-room__scene" aria-hidden="true">
        {supported && colors && (
          <AboutOriginRoomCanvas
            phase={phase}
            reduced={reduced}
            selected={selected}
            cameraFocus={cameraFocus}
            onSelect={inspect}
            onReady={() => setPhase('ready')}
            budget={budget}
            mobile={mobile}
            colors={colors}
            tier={tier}
            visible={visible}
          />
        )}
        {supported === false && (
          <svg
            className="origin-room__fallback-mark"
            viewBox={'0 0 ' + MARK_VIEW_BOX.width + ' ' + MARK_VIEW_BOX.height}
            focusable="false"
          >
            {MARK_PATHS.map((path) => (
              <path key={path.id} d={path.d} />
            ))}
          </svg>
        )}
      </div>

      <div className="origin-room__hud">
        <span>INSTITUTION / 001</span>
        <span>LIGHT / EVIDENCE / PRACTICE</span>
      </div>

      {phase === 'closed' ? (
        <div className="origin-room__entry">
          <span className="origin-room__signal" aria-hidden="true" />
          <p className="origin-room__kicker">KNOuX / INSTITUTION</p>
          <h1 id="origin-title">
            The Origin Room<span>.</span>
          </h1>
          <p className="origin-room__statement">
            Enter the room. The lamp wakes first. The institution follows.
          </p>
          <div className="origin-room__entry-actions">
            <button type="button" onClick={enter}>
              ENTER KNOuX <span aria-hidden="true">↗</span>
            </button>
            <a href="#about-point-of-view">CONTINUE TO ABOUT ↓</a>
          </div>
        </div>
      ) : (
        <>
          <div className="origin-room__heading">
            <span>ABOUT / KNOuX</span>
            <h1 id="origin-title">
              The Origin Room<span>.</span>
            </h1>
            <p>Five records. One institution. Select an object to inspect the evidence behind it.</p>
          </div>

          {phase === 'ready' && (
            <>
              <div className="origin-room__anchors" role="group" aria-label="Inspect the institution">
                {anchors.map((anchor, index) => (
                  <button
                    key={anchor.id}
                    type="button"
                    aria-pressed={selected === anchor.id}
                    ref={(element) => { anchorButtons.current[index] = element; }}
                    onClick={() => inspect(anchor.id)}
                  >
                    <span>
                      {anchor.index} / {anchor.label}
                    </span>
                    <strong>{anchor.title}</strong>
                  </button>
                ))}
              </div>

              {selectedAnchor && (
                <aside className="origin-room__panel" aria-label={selectedAnchor.title + ' details'}>
                  <div className="origin-room__panel-meta">
                    <span>
                      {selectedAnchor.index} / {selectedAnchor.label}
                    </span>
                    <button type="button" onClick={returnToRoom} aria-label="Close record">
                      ×
                    </button>
                  </div>
                  <div aria-live="polite" aria-atomic="true">
                    <h2>{selectedAnchor.title}</h2>
                    <p>{selectedAnchor.body}</p>
                  </div>
                  {selectedAnchor.href && (
                    <Link href={selectedAnchor.href}>
                      {selectedAnchor.action} <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                  <div className={styles.controls}>
                    <button type="button" onClick={() => inspect(anchors[(selectedIndex + anchors.length - 1) % anchors.length].id)}>Previous record</button>
                    <button type="button" onClick={() => inspect(anchors[(selectedIndex + 1) % anchors.length].id)}>Next record</button>
                    {supported && <button type="button" onClick={() => setCameraFocus(null)}>Reset camera</button>}
                    <button type="button" onClick={returnToRoom}>Return to room</button>
                  </div>
                </aside>
              )}
            </>
          )}
        </>
      )}

      <div className="origin-room__bottom">
        <span>
          {phase === 'ready'
            ? 'SELECT A RECORD TO INSPECT'
            : phase === 'waking'
              ? 'LIGHTING THE ROOM'
              : 'A KNOuX INSTITUTIONAL SPACE'}
        </span>
        <a href="#about-point-of-view">EXPLORE THE INSTITUTION ↓</a>
      </div>
    </section>
  );
}
