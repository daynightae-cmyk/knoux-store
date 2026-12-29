'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import { KNOUX_INTRO_STATE_EVENT, readKnouxIntro } from './knoux-intro';
import './replay-film-button.css';

/**
 * Shell affordance for the returning visitor: replays the V3 film on demand.
 *
 * Visible only when the intro runtime is mounted and resting in `home` (the
 * film finished, or `knoux_seen` was already present). It calls the runtime's
 * own `replay({ quiet: false })` — the same film, not a second mount. When
 * `?splash=off` or the runtime failed, the button is never shown.
 */
export function ReplayFilmButton() {
  const language = useSiteLanguage();
  const t = (text: string) => translatedSiteCopy(text, language);
  const [state, setState] = useState('');

  useEffect(() => {
    const sync = () => {
      const runtime = readKnouxIntro();
      let next = '';
      try {
        next = runtime?.getState?.().state ?? '';
      } catch {
        next = '';
      }
      setState((current) => (current === next ? current : next));
    };
    sync();
    window.addEventListener(KNOUX_INTRO_STATE_EVENT, sync);
    return () => window.removeEventListener(KNOUX_INTRO_STATE_EVENT, sync);
  }, []);

  const replay = useCallback(() => {
    const runtime = readKnouxIntro();
    if (!runtime || typeof runtime.replay !== 'function') return;
    runtime.replay({ quiet: false });
  }, []);

  if (state !== 'home') return null;

  return (
    <button
      type="button"
      className="header-replay"
      onClick={replay}
      aria-label={t('Replay film')}
      title={t('Replay film')}
    >
      <span className="header-replay__icon" aria-hidden="true">
        ↻
      </span>
      <span className="header-replay__label" aria-hidden="true">
        {t('Replay film')}
      </span>
    </button>
  );
}
