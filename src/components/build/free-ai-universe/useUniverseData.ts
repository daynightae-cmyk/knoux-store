'use client';

import { useCallback, useEffect, useState } from 'react';
import { useBuildSession } from '../workspace/BuildSession';
import type { AgentsSnapshot } from './views/AgentsView';
import type { UniverseSnapshot } from '@/lib/free-ai-universe/types';

export type ModelRow = {
  providerId: string;
  models: Array<{
    providerId: string;
    modelId: string;
    displayName: string;
    contextWindow: number | null;
    lifecycle: string;
    catalog?: { free: boolean | null };
  }>;
  source: string;
  error: string | null;
};

export type TrialActivationRow = { offerId: string; activatedAt: string };

export type NotificationRow = {
  id: string;
  event: string;
  subject: string;
  body: string;
  sourceEventAt: string | null;
  readAt: string | null;
  createdAt: string;
};

type UniverseState = {
  snapshot: UniverseSnapshot | null;
  models: ModelRow[];
  providerOs: AgentsSnapshot;
  loading: boolean;
  error: string | null;
};

const INITIAL: UniverseState = { snapshot: null, models: [], providerOs: null, loading: true, error: null };

/**
 * Every read the universe shell performs, and the reload that re-runs them.
 *
 * The three endpoints answer different questions and are allowed to fail
 * independently: the catalogue is the page, the model rows and the Provider OS
 * snapshot are enrichment. A failed enrichment must not blank a catalogue that
 * loaded, so each one is settled separately.
 */
export function useUniverseCatalogue(reloadKey: number): UniverseState {
  const session = useBuildSession();
  const [state, setState] = useState<UniverseState>(INITIAL);

  useEffect(() => {
    let cancelled = false;

    async function readCatalogue() {
      try {
        const response = await fetch('/api/build/free-ai-universe', { cache: 'no-store' });
        const body = await response.json();
        if (cancelled) return;
        if (!response.ok) {
          setState((current) => ({ ...current, loading: false, error: body.message ?? 'Universe catalogue unavailable' }));
          return;
        }
        setState((current) => ({ ...current, snapshot: body as UniverseSnapshot, loading: false, error: null }));
      } catch (cause) {
        if (cancelled) return;
        setState((current) => ({ ...current, loading: false, error: cause instanceof Error ? cause.message : 'Universe catalogue could not be loaded' }));
        return;
      }

      /* The catalogue read is public; the model rows and Provider OS snapshot
         are guarded enrichment. On a hosted deployment an anonymous reader is
         refused by the guard (401), so both enrichments wait for a session
         that can read them — the server-proven session says so up front and
         the catalogue stays complete without them. */
      const canEnrich = session.authenticated || session.canRead;
      const [modelsResult, osResult] = await Promise.allSettled([
        canEnrich
          ? fetch('/api/build/ai/models', { cache: 'no-store' }).then((response) => (response.ok ? response.json() : null))
          : Promise.resolve(null),
        session.authenticated
          ? fetch('/api/build/provider-os', { cache: 'no-store' }).then((response) => (response.ok ? response.json() : null))
          : Promise.resolve(null),
      ]);
      if (cancelled) return;
      const catalogueModels = modelsResult.status === 'fulfilled' && Array.isArray(modelsResult.value?.providers)
        ? (modelsResult.value.providers as ModelRow[])
        : null;
      const providerOs = osResult.status === 'fulfilled' && osResult.value ? (osResult.value as AgentsSnapshot) : null;
      setState((current) => ({
        ...current,
        models: catalogueModels ?? current.models,
        providerOs: providerOs ?? current.providerOs,
      }));
    }

    void readCatalogue();
    return () => { cancelled = true; };
  }, [reloadKey, session.authenticated, session.canRead]);

  return state;
}

export type OwnerStateStatus = 'loading' | 'ready' | 'signed-out' | 'unavailable';

type OwnerRead<T> = { status: Exclude<OwnerStateStatus, 'loading'>; rows: T[] };

async function readOwnerRows<T>(url: string, key: string): Promise<OwnerRead<T>> {
  const response = await fetch(url, { cache: 'no-store' });
  // 401 is an answer: this browser has no session. Any other failure is not —
  // collapsing 409/503 into "empty" is how an outage looks like an empty inbox.
  if (response.status === 401) return { status: 'signed-out', rows: [] };
  if (!response.ok) return { status: 'unavailable', rows: [] };
  const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  const rows = Array.isArray(body?.[key]) ? (body[key] as T[]) : [];
  return { status: 'ready', rows };
}

/**
 * Trials the visitor started and the notifications the server recorded for
 * them.
 *
 * The status is returned alongside the rows so a view can say "signed out" or
 * "unavailable" instead of presenting an outage as an empty account.
 */
export function useOwnerState(reloadKey: number) {
  const [trialActivations, setTrialActivations] = useState<TrialActivationRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [ownerStatus, setOwnerStatus] = useState<OwnerStateStatus>('loading');

  useEffect(() => {
    let cancelled = false;

    async function readOwnerState() {
      const [trials, notes] = await Promise.allSettled([
        readOwnerRows<TrialActivationRow>('/api/build/free-ai-universe/trials', 'activations'),
        readOwnerRows<NotificationRow>('/api/build/free-ai-universe/notifications', 'notifications'),
      ]);
      if (cancelled) return;

      const trialRead: OwnerRead<TrialActivationRow> =
        trials.status === 'fulfilled' ? trials.value : { status: 'unavailable', rows: [] };
      const noteRead: OwnerRead<NotificationRow> =
        notes.status === 'fulfilled' ? notes.value : { status: 'unavailable', rows: [] };

      const status: OwnerStateStatus =
        trialRead.status === 'unavailable' || noteRead.status === 'unavailable'
          ? 'unavailable'
          : trialRead.status === 'signed-out' && noteRead.status === 'signed-out'
            ? 'signed-out'
            : 'ready';

      if (trialRead.status === 'ready') setTrialActivations(trialRead.rows);
      if (noteRead.status === 'ready') setNotifications(noteRead.rows);
      setOwnerStatus(status);
    }

    void readOwnerState();
    return () => { cancelled = true; };
  }, [reloadKey]);

  /**
   * Mark the recorded notifications read.
   *
   * Returns false when the server did not accept the receipt; the caller must
   * not show a read badge on the strength of a request that failed.
   */
  const markRead = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/build/free-ai-universe/notifications', { method: 'POST', cache: 'no-store' });
      if (!response.ok) return false;
      setNotifications((current) => current.map((row) => (row.readAt === null ? { ...row, readAt: new Date().toISOString() } : row)));
      return true;
    } catch {
      return false;
    }
  }, []);

  return { trialActivations, setTrialActivations, notifications, ownerStatus, markRead };
}
