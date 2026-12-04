'use client';
import { useCallback, useEffect, useState } from 'react';
import type { NormalizedError, NormalizedModel, ProviderHealth } from '@/lib/ai/types';

/**
 * A provider that answered — and refused.
 *
 * "No models" and "the provider said no" are different facts. A discovery
 * call that comes back 401, 403 or 429 is a refusal with a reason, and the
 * interface has to say so; reporting it as an empty catalogue tells the
 * operator to do the wrong thing.
 */
export type CanonicalRefusal = {
  providerId: string;
  category: NormalizedError['category'];
  message: string;
  retryable: boolean;
  httpStatus: number | null;
};

export type CanonicalIntelligence = {
  models: NormalizedModel[];
  providers: ProviderHealth[];
  refusals: CanonicalRefusal[];
  loading: boolean;
  error: string | null;
};

const EMPTY: CanonicalIntelligence = {
  models: [],
  providers: [],
  refusals: [],
  loading: true,
  error: null,
};

/** One cancellable pass over existing server projections; no client catalog fallback. */
export function useCanonicalModels() {
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const [data, setData] = useState<CanonicalIntelligence>(EMPTY);
  useEffect(()=>{window.addEventListener('knoux-provider-profiles-changed',refresh);return()=>window.removeEventListener('knoux-provider-profiles-changed',refresh);},[refresh]);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const results = await Promise.allSettled(['/api/build/ai/models', '/api/build/ai/providers'].map(async (url) => {
        const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? 'AUTH REQUIRED · Sign in to inspect server intelligence.' : 'UNAVAILABLE · Canonical model metadata could not be read.');
        return response.json();
      }));
      if (controller.signal.aborted) return;
      const catalog = results[0].status === 'fulfilled'
        ? (results[0].value.providers ?? [])
        : [];
      const models = catalog.flatMap((provider: { providerId: string; models: NormalizedModel[] }) =>
        (provider.models ?? []).map((model) => ({ ...model, providerId: provider.providerId })));
      const refusals = catalog.flatMap((provider: { providerId: string; error?: NormalizedError | null }) => {
        const failure = provider.error;
        if (!failure) return [];
        return [{
          providerId: provider.providerId,
          category: failure.category,
          message: failure.safeMessage || failure.message,
          retryable: failure.retryable,
          httpStatus: failure.httpStatus,
        }];
      });
      const providers = results[1].status === 'fulfilled' ? results[1].value.providers : [];
      const rejected = results.find((result) => result.status === 'rejected');
      setData({ models, providers, refusals, loading: false, error: rejected?.status === 'rejected' ? rejected.reason.message : null });
    }
    void load();
    return () => controller.abort();
  }, [revision]);
  return { ...data, refresh };
}
