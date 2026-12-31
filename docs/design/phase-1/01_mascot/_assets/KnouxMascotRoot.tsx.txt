'use client';

/**
 * KNOUX — the one mascot of the platform (owner directive, 2026-12-31).
 *
 * One golden robot, mounted once in the root layout, present on every public
 * route (on the Build workspace the same character family is mounted by
 * R3Shell as MascotRuntime with the real generation facts — the corner there
 * is owned by the build, and this root steps aside).
 *
 * Everything the previous guide character did still works, from the same
 * engines: the page companion (`useCompanionContext` + `/api/sentinel/*` via
 * `useCompanionReply`), the sources panel (`SentinelGuidePanel`), the
 * spotlight, the hint policy, speech, mute and the per-page attention map.
 * What changed is the body and the voice:
 *
 *  - the body is the canonical KnouxMascot drawing (one character everywhere);
 *  - the idle voice is the owner-authored persona (`mascot-persona.ts`):
 *    Egyptian-Arabic lines that react to what the visitor is actually doing,
 *    under the persona's own rules — never a joke in an error, never covering
 *    content, at most four automatic bubbles per page, twenty seconds apart.
 *
 * The contracts the platform already relies on are kept on the same nodes:
 * `[data-knoux-sentinel]` (one instance), `[data-sentinel-launcher]`,
 * `.ks-trigger`, `#sentinel-guide-panel` and the `knoux:sentinel-guide` and
 * `knoux:sentinel-preferences` events.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import Panel from '@/components/identity/SentinelGuidePanel';
import { SentinelSpotlight } from '@/components/identity/SentinelSpotlight';
import { KnouxThoughtBubble } from '@/components/identity/KnouxThoughtBubble';
import { useCompanionContext } from '@/components/identity/useCompanionContext';
import { useCompanionReply } from '@/components/identity/useCompanionReply';
import {
  subscribeSentinelQuiet,
  sentinelPreferenceSnapshot,
  sentinelServerSnapshot,
  SENTINEL_GUIDE_EVENT,
} from '@/components/identity/sentinel-preferences';
import { entryForPage, type GuideEntry, type GuideLanguage } from '@/lib/sentinel/guide';
import type { CompanionContext } from '@/lib/sentinel/companion-contract';
import { HintPolicy } from '@/lib/sentinel/context';
import { guideDirection, guideLanguageTag, type GuideLanguage as LanguageId } from '@/lib/sentinel/languages';
import { KnouxMascot, type Pose } from './KnouxMascot';
import { PERSONA_RULES, pageVoice, pick } from './mascot-persona';
import styles from './mascot.module.css';
import guideStyles from '@/components/identity/SentinelGuide.module.css';

/** Accessible label on the trigger, per language, as the guide had. */
const triggerLabel: Record<LanguageId, { open: string; collapse: string }> = {
  en: { open: 'Open the KNOUX guide', collapse: 'Minimize the KNOUX guide' },
  ar: { open: 'افتح دليل KNOUX', collapse: 'تصغير دليل KNOUX' },
  ur: { open: 'KNOUX رہنما کھولیں', collapse: 'KNOUX رہنما سمیٹیں' },
};

/** The published catalog is identical per deployment: fetch once per session. */
const catalogCacheKey = 'knoux-sentinel-catalog-v1';
function loadCatalog(): Promise<GuideEntry[]> {
  try {
    const cached = sessionStorage.getItem(catalogCacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as { expires: number; entries: GuideEntry[] };
      if (parsed.expires > Date.now()) return Promise.resolve(parsed.entries);
    }
  } catch {}
  return fetch('/api/sentinel/catalog', { credentials: 'omit' }).then(async (result) => {
    if (!result.ok) throw new Error(`catalog ${result.status}`);
    const entries = (await result.json()).entries as GuideEntry[];
    try {
      sessionStorage.setItem(catalogCacheKey, JSON.stringify({ expires: Date.now() + 300000, entries }));
    } catch {}
    return entries;
  });
}

/** The persona speaking policy state lives outside React: it never re-renders. */
function createVoice() {
  let counter = 0;
  let recent: string[] = [];
  let shown = 0;
  let lastAt = 0;
  let dismissed = '';
  return {
    /** A line for an event key under the owner's rules, or undefined. */
    speak(key: string, routeKey: string): string | undefined {
      const now = Date.now();
      if (now - lastAt < PERSONA_RULES.minSecondsBetweenBubbles * 1000) return undefined;
      if (shown >= PERSONA_RULES.maxAutoBubblesPerPage) return undefined;
      if (dismissed === routeKey) return undefined;
      const line = pick(key, counter, recent);
      if (!line) return undefined;
      counter += 1;
      recent = [line, ...recent].slice(0, PERSONA_RULES.noRepeatLast);
      shown += 1;
      lastAt = now;
      return line;
    },
    greet(routeKey: string): string | undefined {
      const page = pageVoice(routeKey === '/' ? '/' : routeKey);
      const now = Date.now();
      if (now - lastAt < PERSONA_RULES.minSecondsBetweenBubbles * 1000) return undefined;
      if (dismissed === routeKey) return undefined;
      const line = page.enter[Math.abs(counter) % page.enter.length] as string | undefined;
      if (!line) return undefined;
      counter += 1;
      recent = [line, ...recent].slice(0, PERSONA_RULES.noRepeatLast);
      shown += 1;
      lastAt = now;
      return line;
    },
    act(routeKey: string): string | undefined {
      const page = pageVoice(routeKey === '/' ? '/' : routeKey);
      const now = Date.now();
      if (now - lastAt < PERSONA_RULES.minSecondsBetweenBubbles * 1000) return undefined;
      if (shown >= PERSONA_RULES.maxAutoBubblesPerPage) return undefined;
      if (dismissed === routeKey) return undefined;
      const line = page.act[Math.abs(counter) % page.act.length] as string | undefined;
      if (!line) return undefined;
      counter += 1;
      recent = [line, ...recent].slice(0, PERSONA_RULES.noRepeatLast);
      shown += 1;
      lastAt = now;
      return line;
    },
    dismiss(routeKey: string) {
      dismissed = routeKey;
      lastAt = Date.now();
    },
  };
}

export function KnouxMascotRoot() {
  const pathname = usePathname();
  const buildWorkspace = pathname === '/build' || pathname.startsWith('/build/');
  const preferences = JSON.parse(useSyncExternalStore(subscribeSentinelQuiet, sentinelPreferenceSnapshot, sentinelServerSnapshot)) as {
    language: GuideLanguage; quiet: boolean; tips: boolean; reduced: boolean; visible: boolean; sound: boolean;
  };
  const language = preferences.language;
  const key = `${pathname}:${language}`;

  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [composerKey, setComposerKey] = useState('');
  const [catalog, setCatalog] = useState<GuideEntry[]>([]);
  const [questionValue, setQuestionValue] = useState({ key: '', text: '' });
  const [speechActive, setSpeechActive] = useState(false);
  const [dismissed, setDismissed] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [voiceLine, setVoiceLine] = useState('');
  const [attention, setAttention] = useState<{ key: string; target: HTMLElement | null }>({ key, target: null });
  const onAttention = useCallback((target: HTMLElement | null) => setAttention({ key, target }), [key]);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const policy = useRef(new HintPolicy(12000));
  const priorOpen = useRef(false);
  const voice = useRef(createVoice());
  const { reply, send, stop, unavailable } = useCompanionReply(pathname, language, preferences.quiet);
  const composing = composerKey === key;
  const question = questionValue.key === key ? questionValue.text : '';

  const onIntent = useCallback((context: CompanionContext) => {
    if (
      buildWorkspace || window.frameElement?.closest('.bo-preview') || menuOpen ||
      preferences.quiet || !preferences.tips ||
      document.activeElement?.closest('form,input,textarea,select,[contenteditable]') ||
      !policy.current.allow(pathname, `${context.target}:${context.section ?? ''}:${context.topic ?? ''}`, Date.now())
    ) return;
    setDismissed('');
    send(context, '', false);
  }, [pathname, preferences.quiet, preferences.tips, send, menuOpen, buildWorkspace]);

  const context = useCompanionContext(
    pathname,
    catalog,
    onIntent,
    !menuOpen && !open && !composing && preferences.tips && !preferences.quiet && preferences.visible,
    open || composing || menuOpen,
    onAttention,
  );

  /* The persona greets the visitor on arrival, once per page, under the rules. */
  useEffect(() => {
    if (buildWorkspace || menuOpen || open || preferences.quiet || !preferences.visible) return;
    setVoiceLine(voice.current.greet(key) ?? '');
    const timer = window.setTimeout(() => setVoiceLine(''), 9000);
    return () => window.clearTimeout(timer);
  }, [key, buildWorkspace, menuOpen, open, preferences.quiet, preferences.visible]);

  /* A real visitor action earns the persona's act line — same rules. */
  useEffect(() => {
    if (buildWorkspace || preferences.quiet || !preferences.visible) return;
    const onAct = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('main') || target.closest('[data-kx-mascot],[aria-modal="true"]')) return;
      setVoiceLine(voice.current.act(key) ?? '');
      window.setTimeout(() => setVoiceLine(''), 7000);
    };
    document.addEventListener('click', onAct, { passive: true, capture: true });
    return () => document.removeEventListener('click', onAct, { capture: true });
  }, [key, buildWorkspace, preferences.quiet, preferences.visible]);

  useEffect(() => {
    const toggle = document.querySelector('.mobile-toggle');
    if (!toggle) return;
    const observer = new MutationObserver(() => {
      const active = toggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(active);
      if (active) {
        stop();
        setComposerKey('');
      }
    });
    observer.observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
    return () => observer.disconnect();
  }, [stop]);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      if (detail?.open !== false) setOpen(true);
    };
    window.addEventListener('knoux:sentinel-guide', onOpen);
    return () => window.removeEventListener('knoux:sentinel-guide', onOpen);
  }, []);

  useEffect(() => {
    let alive = true;
    loadCatalog().then((entries) => { if (alive) setCatalog(entries); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (priorOpen.current && !open) document.querySelector<HTMLButtonElement>('.ks-trigger,[data-sentinel-fallback]')?.focus();
    priorOpen.current = open;
    document.documentElement.dataset.sentinelGuideOpen = String(open);
    window.dispatchEvent(new CustomEvent(SENTINEL_GUIDE_EVENT, { detail: { open } }));
    return () => { if (closeTimer.current) clearTimeout(closeTimer.current); };
  }, [open]);

  const reduced = preferences.reduced || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const close = () => {
    if (closing) return;
    window.speechSynthesis?.cancel();
    stop();
    setComposerKey('');
    setSpeechActive(false);
    setClosing(true);
    closeTimer.current = setTimeout(() => { setOpen(false); setClosing(false); }, reduced ? 0 : 180);
  };
  const dismiss = () => {
    stop();
    policy.current.dismiss();
    setDismissed(key);
    voice.current.dismiss(key);
    setComposerKey('');
    document.querySelector<HTMLButtonElement>('.ks-trigger')?.focus();
  };
  const activate = () => {
    if (open) {
      close();
      return;
    }
    setDismissed('');
    setComposerKey(key);
  };
  const ask = () => {
    const page = entryForPage(catalog, pathname);
    if (!page) {
      unavailable();
      return;
    }
    setDismissed('');
    send(context ?? { route: pathname, target: page.id }, question);
  };

  if (buildWorkspace || pathname === '/wordpress') return null;

  const visible = !menuOpen && !open && dismissed !== key && (composing || reply.state !== 'idle');
  const guidePhase = preferences.quiet
    ? 'quiet'
    : open
      ? (speechActive ? 'speaking' : 'expanded')
      : reply.state === 'thinking' ? 'thinking' : reply.state === 'streaming' ? 'speaking' : visible ? 'guiding' : 'idle';
  const pose: Pose = open
    ? 'waiting'
    : reply.state === 'thinking' || reply.state === 'streaming'
      ? 'writing'
      : visible ? 'idle' : 'dormant';

  const trigger = (
    <span
      className="knoux-sentinel"
      data-knoux-sentinel
      data-state={guidePhase}
      data-expanded={open}
      data-menu-paused={menuOpen}
      data-phase={guidePhase}
      data-sentinel-launcher
      lang={guideLanguageTag(language)}
    >
      <button
        disabled={menuOpen}
        className="ks-trigger"
        type="button"
        onClick={activate}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? 'sentinel-guide-panel' : undefined}
        aria-label={open ? triggerLabel[language].collapse : triggerLabel[language].open}
      >
        <KnouxMascot pose={pose} size={64} />
      </button>
{visible && (
        <KnouxThoughtBubble
          language={language}
          reply={reply}
          question={question}
          setQuestion={(text) => setQuestionValue({ key, text })}
          onAsk={ask}
          onStop={stop}
          onDismiss={dismiss}
          onSources={() => { stop(); setOpen(true); }}
          onClear={() => { stop(); setQuestionValue({ key, text: '' }); }}
          catalog={catalog}
          composing={composing}
        />
      )}
      {!visible && voiceLine ? (
        <div className={styles.bubble} data-knoux-voice dir={guideDirection(language)} lang={guideLanguageTag(language)}>
          <span className={styles.bubbleTag}>KNOUX</span>
          <span className={styles.bubbleText}>{voiceLine}</span>
        </div>
      ) : null}
    </span>
  );

  return (
    <>
      <SentinelSpotlight
        target={!open && !composing && !menuOpen && !preferences.quiet && preferences.visible && attention.key === key ? attention.target : null}
      />
      {!open && (
        preferences.visible ? (
          trigger
        ) : (
          <button
            data-sentinel-fallback
            aria-haspopup="dialog"
            className={guideStyles.fallback}
            type="button"
            onClick={activate}
            lang={guideLanguageTag(language)}
            dir={guideDirection(language)}
          >
            {triggerLabel[language].open}
          </button>
        )
      )}
      {!preferences.visible && visible && <div className={guideStyles.hiddenCompanion}>{trigger}</div>}
      {open && (
        <Panel
          onClose={close}
          closing={closing}
          character={trigger}
          contextEntry={catalog.find((entry) => entry.id === context?.target)}
          onSpeaking={setSpeechActive}
        />
      )}
    </>
  );
}
