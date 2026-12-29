'use client';

import { KnouxLivingSignature, type KnouxLivingSignatureState } from './KnouxLivingSignature';
import { KnouxMascot, type Pose } from '@/components/mascot/KnouxMascot';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { deriveLivingSigilState, type LivingSigilContext, type LivingSigilState } from './living-sigil-state';
import styles from './living-sigil.module.css';

function renderedState(state: LivingSigilState, context: LivingSigilContext): KnouxLivingSignatureState {
  if (state === 'awakening' || state === 'initializing') return 'forming';
  if (state === 'processing') return 'living';
  if (state === 'waiting') return 'held';
  if (state === 'success' && context === 'full-page') return 'gate';
  return 'still';
}

/** The Sentinel pose for the same state machine. One derivation, no timers. */
function sentinelPose(state: LivingSigilState): Pose {
  if (state === 'awakening') return 'flying';
  if (state === 'initializing' || state === 'processing') return 'writing';
  if (state === 'success') return 'success';
  if (state === 'error') return 'error';
  if (state === 'cancelled') return 'cancelled';
  if (state === 'waiting') return 'waiting';
  return 'dormant';
}

/** Contexts where the character is large enough to read as the emblem. */
const SENTINEL_SIZE: Partial<Record<LivingSigilContext, number>> = {
  'full-page': 104,
  'section-transition': 40,
  preview: 58,
};

export function LivingSigil({
  context,
  state: requestedState,
  label,
  onGateEnd,
  className,
}: Readonly<{
  context: LivingSigilContext;
  state?: LivingSigilState;
  label?: string;
  onGateEnd?: () => void;
  className?: string;
}>) {
  const { state: workspace } = useBuildWorkspace();
  const derived = deriveLivingSigilState({
    status: workspace.status,
    stage: workspace.engineering.stage,
    error: workspace.engineering.error ?? workspace.error,
    previewReadiness: workspace.preview.readiness,
    terminalActive: workspace.terminal.sessions.some((session) => session.status === 'running'),
  });
  const state = requestedState ?? derived;
  const variant = context === 'full-page' || context === 'preview' ? 'boot' : 'inline';
  const accessibleLabel = label ?? `KNOuX ${context}: ${state}`;

  return (
    <span
      className={className ? `${styles.sigil} ${className}` : styles.sigil}
      data-living-sigil
      data-context={context}
      data-state={state}
      role="status"
      aria-live="polite"
      aria-label={accessibleLabel}
    >
      <span className={styles.architecture} aria-hidden="true"><i /><i /><i /></span>
      <KnouxLivingSignature
        variant={variant}
        state={renderedState(state, context)}
        onGateEnd={state === 'success' && context === 'full-page' ? onGateEnd : undefined}
      />
      {SENTINEL_SIZE[context] ? (
        <KnouxMascot
          className={styles.sentinel}
          pose={sentinelPose(state)}
          size={SENTINEL_SIZE[context]}
        />
      ) : null}
      <span className={styles.crystal} aria-hidden="true" />
      <span className={styles.milestone} aria-hidden="true" />
    </span>
  );
}
