'use client';

/**
 * MascotRuntime — mounts the Living Sentinel on every Build surface and feeds
 * it from the real workspace state. No timers, no simulated progress: every
 * event published here is a diff of fields the workspace actually owns.
 *
 * The fields are read through the same contract the R3 surfaces already use
 * (`usePreviewBinding`) so the mascot and the Preview never disagree about what
 * is written, ready or failed.
 *
 * Playfulness (owner directive 2026-12-24): pointer interactions on the dock
 * publish mascot.pat / mascot.tease / mascot.hello through the same reducer.
 * A suggestion bubble appears only from real build facts (a live failure the
 * mascot watched). Reactions clear on the next pipeline event — never on a
 * timer — so the mascot never pretends a run changed.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useBuildWorkspace } from '@/components/build/workspace/KnouxBuildWorkspace';
import { usePreviewBinding } from '@/components/build/r3/usePreviewBinding';
import { bridge, createMascotSource, toFailure } from './mascot-bridge';
import { initial, reduce, suggestionFor, type MascotEvent, type Model } from './mascot-state';
import { MascotDock, type MascotLogEntry } from './MascotDock';
import { Announce } from './MascotBubble';

const PLAN_REASON: Record<string, string> = {
  PLANNED: 'الخطة جاهزة للمراجعة',
  REVIEWING: 'بانتظار مراجعتك',
  COMPLETE: 'اكتملت الخطة — بانتظار التنفيذ',
};

export function MascotRuntime() {
  const { state } = useBuildWorkspace();
  const binding = usePreviewBinding();
  const [model, setModel] = useState<Model>(initial);
  const [log, setLog] = useState<MascotLogEntry[]>([]);
  const [announced, setAnnounced] = useState('');
  const [source] = useState(createMascotSource);
  const attemptRef = useRef({ runId: '', count: 0 });
  const announceAt = useRef(0);
  const announceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingAnnounce = useRef('');

  const emit = useCallback((e: MascotEvent) => {
    setModel((m) => {
      const next = reduce(m, e);
      /* A suggestion rides on the model only while a real failure is live. */
      const suggestion = e.type === 'gen.failed' || e.type === 'gen.started' ? suggestionFor(next) : next.suggestion;
      return { ...next, suggestion };
    });
    if (e.type !== 'gen.chunk') {
      setLog((entries) =>
        [{ at: new Date().toISOString(), label: e.type, detail: JSON.stringify(e) }, ...entries].slice(0, 12),
      );
    }
  }, []);

  /* Playful interactions — direct reducer events from real pointer input. */
  const onPat = useCallback(() => emit({ type: 'mascot.pat' }), [emit]);
  const onTease = useCallback(() => emit({ type: 'mascot.tease' }), [emit]);
  const onHello = useCallback(() => emit({ type: 'mascot.hello' }), [emit]);

  useEffect(() => bridge(source, emit), [source, emit]);

  /* Owner rule: the mascot yields to real content. One delegated listener
     tracks the pointer: while it is over any interactive element the dock
     dims its non-interactive layers (shy), and only an interactive element
     that is NOT the mascot's own button makes the whole dock step aside.
     State changes only on flips, so ordinary pointer travel costs no
     re-render, and the mascot never toggles the state from its own hover —
     a moving target can never dodge a click. */
  const [shy, setShy] = useState(false);
  const [dodge, setDodge] = useState(false);
  useEffect(() => {
    const onOver = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const interactive = !!target?.closest?.('a, button, input, select, textarea, summary, [role="button"], [aria-haspopup]');
      const own = !!target?.closest?.('[data-kx-mascot]');
      setShy((current) => (current === interactive ? current : interactive));
      setDodge((current) => (current === (interactive && !own) ? current : interactive && !own));
    };
    document.addEventListener('pointerover', onOver, { passive: true });
    return () => document.removeEventListener('pointerover', onOver);
  }, []);

  /* Test-only injection. `KX_MASCOT_TEST_HOOKS` is an inlined literal from
     next.config.mjs ('0' in every normal production build), so this branch —
     and the `__kxMascot` identifier — is eliminated from the production
     bundle; only a build made with NEXT_PUBLIC_KX_TEST_HOOKS=1 keeps it. */
  useEffect(() => {
    if (process.env.KX_MASCOT_TEST_HOOKS === '1' && typeof window !== 'undefined') {
      (window as unknown as { __kxMascot?: { emit: (e: MascotEvent) => void } }).__kxMascot = { emit };
    }
  }, [emit]);

  const stage = state.engineering.stage;
  const runId = state.engineering.requestId ?? '';
  const characters = state.engineering.characters;
  const streamText = state.engineering.streamText;
  const error = binding.error;
  const writtenPaths = binding.writtenFiles.map((file) => file.path);
  const writtenKey = writtenPaths.join('\n');
  const previewReady = binding.previewReady;

  const prev = useRef({
    runId: '',
    stage: '',
    characters: 0,
    written: 0,
    error: null as string | null,
    previewReady: false,
  });

  useEffect(() => {
    const p = prev.current;
    const publish = source.publish;
    const freshRun = runId !== p.runId;

    if (freshRun) {
      if (runId) publish({ kind: 'run.started', runId });
      p.stage = '';
      p.characters = 0;
      p.written = 0;
      p.error = null;
      p.previewReady = false;
    }

    if (runId && characters > p.characters && streamText) {
      publish({ kind: 'plan.stream', runId, path: 'engineering.plan', text: streamText });
    }

    const written = writtenPaths.length;
    if (runId && written > p.written) {
      for (const path of writtenPaths.slice(p.written)) publish({ kind: 'file.written', runId, path });
    }

    if (runId && error && error !== p.error) {
      if (attemptRef.current.runId !== runId) attemptRef.current = { runId, count: 0 };
      attemptRef.current.count += 1;
      publish({ kind: 'run.failed', runId, failure: toFailure({ message: error, attempt: attemptRef.current.count }) });
    }

    if (runId && stage === 'CANCELLED' && p.stage !== 'CANCELLED') {
      publish({ kind: 'run.cancelled', runId });
    }

    if (runId && previewReady && !p.previewReady) publish({ kind: 'preview.ready', runId });

    if (runId && PLAN_REASON[stage] && stage !== p.stage) {
      publish({ kind: 'plan.ready', runId, reason: PLAN_REASON[stage] });
    }

    prev.current = {
      runId,
      stage,
      characters,
      written,
      error,
      previewReady,
    };
  }, [runId, stage, characters, streamText, writtenKey, writtenPaths, error, previewReady, source]);

  /* Announce state changes only, never every chunk, and never faster than 4/s.
     A change that arrives inside the 250ms window is held and spoken once the
     window closes, so a failure that follows "started" immediately is never
     dropped. */
  useEffect(() => {
    const caption = model.caption;
    if (!caption) return;
    if (model.pose === 'writing' && caption.tag === 'أكتب') return;
    const text = `${caption.tag}: ${caption.text}`;
    const now = Date.now();
    const wait = Math.max(0, 250 - (now - announceAt.current));
    if (wait === 0) {
      announceAt.current = now;
      pendingAnnounce.current = '';
      setAnnounced(text);
      return;
    }
    pendingAnnounce.current = text;
    if (announceTimer.current) return;
    announceTimer.current = setTimeout(() => {
      announceTimer.current = null;
      announceAt.current = Date.now();
      const next = pendingAnnounce.current;
      pendingAnnounce.current = '';
      if (next) setAnnounced(next);
    }, wait);
  }, [model.pose, model.caption]);

  useEffect(
    () => () => {
      if (announceTimer.current) clearTimeout(announceTimer.current);
    },
    [],
  );

  return (
    <>
      <MascotDock model={model} log={log} onPat={onPat} onTease={onTease} onHello={onHello} shy={shy} dodge={dodge} />
      <Announce text={announced} />
    </>
  );
}
