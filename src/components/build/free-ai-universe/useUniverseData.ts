'use client';

import { useCallback, useEffect, useState } from 'react';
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

      const [modelsResult, osResult] = await Promise.allSettled([
        fetch('/api/build/ai/models', { cache: 'no-store' }).then((response) => response.json()),
        fetch('/api/build/provider-os', { cache: 'no-store' }).then((response) => response.json()),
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
  }, [reloadKey]);

  return state;
}

/**
 * Trials the visitor started and the notifications the server recorded for
 * them. Both endpoints refuse anonymous callers, so a signed-out visitor sees
 * an empty state rather than an error banner.
 */
export function useOwnerState(reloadKey: number) {
  const [trialActivations, setTrialActivations] = useState<TrialActivationRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function readOwnerState() {
      const [trials, notes] = await Promise.allSettled([
        fetch('/api/build/free-ai-universe/trials', { cache: 'no-store' }).then((response) => (response.ok ? response.json() : { activations: [] })),
        fetch('/api/build/free-ai-universe/notifications', { cache: 'no-store' }).then((response) => (response.ok ? response.json() : { notifications: [] })),
      ]);
      if (cancelled) return;
      if (trials.status === 'fulfilled' && Array.isArray(trials.value?.activations)) setTrialActivations(trials.value.activations as TrialActivationRow[]);
      if (notes.status === 'fulfilled' && Array.isArray(notes.value?.notifications)) setNotifications(notes.value.notifications as NotificationRow[]);
    }

    void readOwnerState();
    return () => { cancelled = true; };
  }, [reloadKey]);

  const markRead = useCallback(async () => {
    await fetch('/api/build/free-ai-universe/notifications', { method: 'POST', cache: 'no-store' });
    setNotifications((current) => current.map((row) => (row.readAt === null ? { ...row, readAt: new Date().toISOString() } : row)));
  }, []);

  return { trialActivations, setTrialActivations, notifications, markRead };
}
