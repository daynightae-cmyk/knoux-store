'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { oauthSignInAction } from '@/lib/auth/actions';
import { IDLE_STATE } from '@/lib/auth/state';
import type { AuthCapabilities, AuthProviderName } from '@/lib/auth/capabilities';
import { GitHubMark, GoogleMark } from '@/components/proof-lab/icons';
import styles from './proof-gate.module.css';

function ProviderButton({
  provider,
  connected,
}: {
  provider: AuthProviderName;
  connected: boolean;
}) {
  const { pending } = useFormStatus();
  const label = provider === 'google' ? 'Google' : 'GitHub';

  return (
    <button
      className={styles.providerButton}
      type="submit"
      name="provider"
      value={provider}
      disabled={!connected || pending}
      aria-describedby={`proof-${provider}-state`}
      data-provider={provider}
    >
      <span className={styles.providerIcon} aria-hidden="true">
        {provider === 'google' ? <GoogleMark size={22} /> : <GitHubMark size={22} />}
      </span>
      <span className={styles.providerLabel}>
        {connected ? `Continue with ${label}` : `${label} is not connected`}
      </span>
      <span className={styles.providerState} id={`proof-${provider}-state`}>
        {pending ? 'Opening…' : connected ? 'Ready' : 'Unavailable'}
      </span>
      {pending ? <span className={styles.providerPulse} aria-hidden="true" /> : null}
    </button>
  );
}

function FormStatus() {
  const { pending } = useFormStatus();
  return (
    <p className={styles.status} role="status" aria-live="polite">
      {pending ? 'Opening a secure provider window…' : ''}
    </p>
  );
}

export function ProofGateSignIn({
  capabilities,
  next,
}: {
  capabilities: AuthCapabilities;
  next: string;
}) {
  const [state, formAction] = useActionState(oauthSignInAction, IDLE_STATE);
  const connected = [capabilities.google && 'Google', capabilities.github && 'GitHub'].filter(Boolean);

  return (
    <div className={styles.signIn}>
      <form className={styles.providerForm} action={formAction}>
        <input type="hidden" name="next" value={next} />
        <ProviderButton provider="google" connected={capabilities.google} />
        <ProviderButton provider="github" connected={capabilities.github} />
        <FormStatus />
      </form>

      <p className={styles.providerNote}>
        {connected.length > 0
          ? `${connected.join(' and ')} sign-in ${connected.length > 1 ? 'are' : 'is'} connected through Supabase.`
          : capabilities.configured
            ? 'No external identity provider is connected on this deployment.'
            : 'Authentication is not configured on this deployment.'}
      </p>

      {state.status === 'error' || state.status === 'not-configured' ? (
        <p className={styles.error} role="alert">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
