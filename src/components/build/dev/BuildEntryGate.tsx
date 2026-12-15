'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { QUICK_INTENTS } from './quick-intents';

/**
 * Entry gate.
 *
 * Mechanics only — a full-screen overlay, a staged reveal, an input that
 * appears after the opening beat, Enter to confirm, and a graceful transition
 * out. The subject matter is KNOuX: no globe, no climate, no narrative.
 *
 * The gate never calls a provider. It trims the sentence and hands it to the
 * deterministic intent compiler, which is the same function the workspace
 * composer uses.
 */

const STORAGE_KEY = 'knoux-dev-entry-intent';
// Replaying the gate is its own switch (`?gate=1`). `?intro=1` selects the
// cinematic HeroBuild hub and must stay interactive, so it cannot also open a
// modal that makes the hub inert.
const REPLAY_PARAM = 'gate';

export function BuildEntryGate({ onEnter }: { onEnter: () => void }) {
  const { dispatch } = useBuildWorkspace();
  const [phase, setPhase] = useState<'closed' | 'open' | 'leaving'>('closed');
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const gateClosed = phase === 'closed';

  const openGate = useCallback(() => {
    setValue('');
    setPhase('open');
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const replay = params.get(REPLAY_PARAM) === '1';

    if (replay) {
      window.setTimeout(openGate, 0);
      return;
    }

    let stored: string | null = null;
    try {
      stored = window.sessionStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }

    if (stored && stored.trim()) {
      // A prior session in this tab already answered the gate. Rehydrate the
      // compiled intent rather than asking again. The compiler reads the
      // KNOuX registries, so it is fetched here -- when an intent actually
      // exists -- rather than with the page.
      let cancelled = false;
      void import('@/lib/build/intent').then(({ compileBuildIntent }) => {
        if (!cancelled) dispatch({ type: 'intent/compiled', intent: compileBuildIntent(stored as string) });
      });
      return () => { cancelled = true; };
    }

    // The landing composer collects intent directly; the staged gate remains
    // reachable through ?gate=1 / replayEntryGate().
  }, [dispatch, openGate]);

  // The field only accepts pointer and keyboard input once the reveal has run.
  useEffect(() => {
    if (phase !== 'open') return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1500);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (gateClosed) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    const siblings: { element: HTMLElement; inert: boolean }[] = [];
    let child: HTMLElement = dialog;
    while (child.parentElement) {
      for (const sibling of Array.from(child.parentElement.children)) {
        if (sibling !== child && sibling instanceof HTMLElement) {
          siblings.push({ element: sibling, inert: sibling.inert });
          sibling.inert = true;
        }
      }
      child = child.parentElement;
      if (child === document.body) break;
    }
    return () => {
      for (const sibling of siblings) sibling.element.inert = sibling.inert;
      if (previous?.isConnected && previous !== document.body) previous.focus();
      else document.getElementById('dev-intent-input')?.focus();
    };
  }, [gateClosed]);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const timer = window.setTimeout(() => setPhase('closed'), 420);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const confirm = useCallback(
    async (raw: string) => {
      const intent = raw.trim();
      if (!intent) {
        inputRef.current?.focus();
        return;
      }
      try {
        window.sessionStorage.setItem(STORAGE_KEY, intent);
      } catch {
        // A blocked storage API must not block entry; the intent still compiles.
      }
      // The compiler reads the KNOuX registries and is fetched on demand, so
      // opening Build never pays for the catalogue before it is needed.
      const { compileBuildIntent } = await import('@/lib/build/intent');
      dispatch({ type: 'intent/compiled', intent: compileBuildIntent(intent) });
      onEnter();
      setPhase('leaving');
    },
    [dispatch, onEnter]
  );

  const onSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      confirm(value);
    },
    [confirm, value]
  );

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    // Escape must never dismiss a required intent. Only the pointer or Enter
    // can leave the gate.
    if (event.key === 'Escape') event.preventDefault();
    if (event.key === 'Tab') {
      const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('input:not(:disabled), button:not(:disabled)') ?? []);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { last?.focus(); event.preventDefault(); }
      else if (!event.shiftKey && document.activeElement === last) { first?.focus(); event.preventDefault(); }
    }
  }, []);

  if (phase === 'closed') return null;

  const settled = phase === 'leaving';

  return (
    <div
      className="dev-entry"
      ref={dialogRef}
      data-leaving={settled}
      onKeyDown={onKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dev-entry-title"
      aria-describedby="dev-entry-lede"
    >
      <div className="dev-entry__beat" aria-hidden="true" />

      <div className="dev-entry__centre">
        <p className="dev-entry__eyebrow">KNOuX DEV / DIGITAL HEADQUARTERS</p>
        <h2 id="dev-entry-title">What are you here to build?</h2>
        <p className="dev-entry__lede" id="dev-entry-lede">
          Describe the product, system, automation, service, or experience you want to create.
        </p>

        <div className="dev-entry__body">
          <form onSubmit={onSubmit} noValidate>
            <label htmlFor="dev-entry-input">Your intent</label>
            <div className="dev-entry__field">
              <input
                id="dev-entry-input"
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Describe your intent…"
                autoComplete="off"
                spellCheck={false}
                tabIndex={settled ? -1 : 0}
                disabled={settled}
              />
              <button type="submit" className="dev-btn dev-btn--primary" disabled={settled} aria-disabled={settled || !value.trim()}>
                Enter workspace
              </button>
            </div>
            <p className="dev-entry__starter-label">Or start from one of these</p>
            <div className="dev-entry__starters" role="group" aria-label="Starter intents">
              {QUICK_INTENTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={settled}
                  onClick={() => {
                    setValue(item.prompt);
                    inputRef.current?.focus();
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </form>

          <dl className="dev-entry__facts">
            <div>
              <dt>What happens to your sentence</dt>
              <dd>
                It is tokenised and matched against the KNOuX product, service and capability registries. It is not
                sent anywhere, and no provider is called to answer it.
              </dd>
            </div>
            <div>
              <dt>What comes back</dt>
              <dd>
                The real divisions, products and services that match, each with the reason it matched. Anything that
                cannot be resolved is left out rather than invented.
              </dd>
            </div>
            <div>
              <dt>What it will not do</dt>
              <dd>
                Estimate price, duration or outcome. Planning is proposal only: execution needs a trusted executor,
                and provider generation needs an authorized account.
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <p className="dev-entry__foot">
        <span>KN / DEV — 001</span>
        <span>CREATE. RUN. PREVIEW. DEPLOY.</span>
      </p>
    </div>
  );
}

/** Clears the remembered intent and reopens the gate. */
export function replayEntryGate() {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
  const url = new URL(window.location.href);
  url.searchParams.set(REPLAY_PARAM, '1');
  window.location.assign(url.toString());
}
