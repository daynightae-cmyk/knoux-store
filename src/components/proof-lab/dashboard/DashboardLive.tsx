'use client';

import { useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import styles from './proof-lab.module.css';

/**
 * Keeps a visible dashboard honest while a run is moving.
 *
 * It does not invent a progress percentage or stream tokens. It asks the
 * protected status endpoint whether the ledger signature it was rendered with
 * is still current; when it is not, the RSC page is refreshed and re-reads the
 * engine. A closed tab or a hidden document does no work at all.
 */
export function DashboardLive({ signature, engineOnline }: { signature: string; engineOnline: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let stopped = false;
    let busy = false;

    const tick = async () => {
      if (busy || document.visibilityState !== 'visible') return;
      busy = true;
      try {
        const response = await fetch('/api/build/proof-lab/state', {
          cache: 'no-store',
          headers: { accept: 'application/json' },
        });
        if (!response.ok || stopped) return;
        const body = (await response.json()) as { signature?: unknown };
        if (stopped) return;
        if (typeof body.signature === 'string' && body.signature !== signature) {
          startTransition(() => router.refresh());
        }
      } catch {
        /* The last known state stays on screen; the next tick retries. */
      } finally {
        busy = false;
      }
    };

    const timer = window.setInterval(tick, 30_000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [router, signature]);

  return (
    <div className={styles.liveRow}>
      <span className={styles.liveDot} data-on={engineOnline ? 'true' : 'false'} aria-hidden="true" />
      <span className={styles.liveLabel}>{engineOnline ? 'Live engine link' : 'Engine link down'}</span>
      <button
        type="button"
        className={styles.refresh}
        onClick={() => startTransition(() => router.refresh())}
        disabled={pending}
      >
        {pending ? 'Refreshing…' : 'Refresh'}
      </button>
    </div>
  );
}
