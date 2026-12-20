'use client';

/**
 * The Sentinel companion that sits in the Build sidebar brand.
 *
 * One real signal drives it: the same Living Sigil state derivation every
 * other Build surface reads (`deriveLivingSigilState`). No invented moods, no
 * timers that fake activity — the mascot is calm when the workspace is calm,
 * narrowed while a plan/run/preview is in flight, smiling only when the
 * preview document actually reported ready, angry only on a real error, and
 * asleep when the run was cancelled or nothing has happened yet.
 *
 * The mascot itself is pure SVG + CSS (see KnouxMascot), so the sidebar pays
 * for one small vector, never an image request.
 */

import { KnouxMascot, type MascotMood } from '@/components/identity/KnouxMascot';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { deriveLivingSigilState, type LivingSigilState } from '../dev/living-sigil-state';

/** The single lifecycle-to-mood mapping. */
export function deriveSentinelMood(state: LivingSigilState): MascotMood {
  switch (state) {
    case 'success':
      return 'happy';
    case 'error':
      return 'angry';
    case 'cancelled':
    case 'dormant':
      return 'sleep';
    case 'processing':
    case 'initializing':
    case 'awakening':
      return 'focus';
    case 'waiting':
    default:
      return 'idle';
  }
}

export function SentinelCompanion({ size = 34 }: Readonly<{ size?: number }>) {
  const { state } = useBuildWorkspace();
  const sigil = deriveLivingSigilState({
    status: state.status,
    stage: state.engineering.stage,
    error: state.engineering.error ?? state.error,
    previewReadiness: state.preview.readiness,
    terminalActive: state.terminal.sessions.some((session) => session.status === 'running'),
  });
  const mood = deriveSentinelMood(sigil);

  return (
    <span className="r3-sentinel" data-region="sentinel" data-sentinel-state={sigil}>
      <KnouxMascot mood={mood} size={size} interactive title={`KNOuX Sentinel · ${sigil}`} />
    </span>
  );
}
