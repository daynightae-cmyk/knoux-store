import 'server-only';
import { createHash } from 'node:crypto';
import { OpenAICompatibleAdapter } from './base';
import { normalizeError } from '../errors';
import type {
  DiscoveryResult,
  GenerationResponse,
  NormalizedError,
  ProbeResult,
} from '../contract';
import type { NormalizedModel } from '../types';

export const NVIDIA_ID = 'nvidia';
export const NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1';
export const NVIDIA_ENV = ['NVIDIA_API_KEY', 'NVIDIA_NIM_API_KEY'] as const;

/**
 * The model NVIDIA NIM publishes, measured against the live catalogue on
 * 2026-12-04. The listing endpoint answers HTTP 200 to ANY bearer token —
 * a fabricated key received the same 31 identities — so the listing proves
 * nothing about the credential, and the adapter pairs it with a real
 * one-token completion before it publishes anything.
 */
export const NVIDIA_PUBLISHED_MODELS = [
  'bigcode/starcoder2-15b',
  'fastino/gliner2-pii',
  'google/gemma-3-12b-it',
  'google/gemma-3-4b-it',
  'minimaxai/minimax-m3.1-flash',
  'mistralai/mistral-large-4-1t-a52b',
  'moonshotai/kimi-k3.1-pro',
  'nvidia/ai-synthetic-video-detector',
  'nvidia/cosmos-reason2-8b',
  'nvidia/embed-qa-4',
  'nvidia/ising-calibration-1.5-31b',
  'nvidia/llama-3.1-nemoguard-8b-topic-control',
  'nvidia/llama-3.1-nemotron-safety-guard-8b-v3',
  'nvidia/llama-3.2-nemoretriever-1b-vlm-embed-v1',
  'nvidia/llama-3.2-nv-embedqa-1b-v1',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
  'nvidia/nemotron-3-ultra-550b-a55b',
  'nvidia/nemotron-3.5-bolt-e4b',
  'nvidia/nemotron-3.5-content-safety',
  'nvidia/nemotron-3.5-embed-1b',
  'nvidia/nemotron-3.5-embed-8b',
  'nvidia/nemotron-3.5-lightning-30b-a3b',
  'nvidia/nemotron-3.5-super-vl-120b-a12b',
  'nvidia/nv-embedqa-mistral-7b-v2',
  'nvidia/nvclip',
  'nvidia/riva-translate-4b-instruct-v2',
  'poolside/laguna-xs-2.1',
  'snowflake/arctic-embed-l',
  'stepfun-ai/step-5-preview',
  'thinkingmachines/inkling-2-small',
  'z-ai/glm-5.3-flash',
] as const;

/**
 * The identities that answer NVIDIA's chat-completions endpoint as a chat
 * model. Measured one by one on 2026-12-04: the embedding families, the
 * detectors, the safety classifiers, the calibration model and the
 * translation model are served by other endpoints (404 "404 page not found",
 * 422 or a non-chat answer shape), so they are published in the catalogue
 * but never offered as a build model.
 *
 * `starcoder` is in this list for the same reason and was measured the same
 * way: `bigcode/starcoder2-15b` answers HTTP 404 "404 page not found" on the
 * chat endpoint, because it is served by the completions endpoint instead.
 * Publishing it as a build model would offer the workspace a model that can
 * only fail.
 *
 * A model that NVIDIA publishes but that this account may not run -- the two
 * Gemma identities and `nvidia/cosmos-reason2-8b`, which answer 404 "Not
 * found for account" -- stays a chat model. The account can enable it, and
 * the refusal says exactly that when it is refused.
 */
const NON_CHAT_FAMILIES = [
  'embed',
  'nvclip',
  'arctic-embed',
  'gliner2-pii',
  'detector',
  'content-safety',
  'safety-guard',
  'topic-control',
  'ising-calibration',
  'riva-translate',
  'starcoder',
];

/**
 * The models whose image input was proven with a real request on
 * 2026-12-04: a 2x2 PNG was attached to the message and both answered HTTP
 * 200. `nvidia/nemotron-3-ultra-550b-a55b` answered HTTP 400 "Received
 * multimodal data but multimodal processing is not enabled", so it is not
 * listed here.
 */
const VISION_MODELS = new Set([
  'nvidia/nemotron-3.5-super-vl-120b-a12b',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
]);

const CACHE_TTL_MS = 10 * 60 * 1000;

type Cached<T> = { value: T; at: number };
const catalogueCache = new Map<string, Cached<string[]>>();
const verifiedCache = new Map<string, Cached<boolean>>();

function fingerprint(token: string): string {
  return createHash('sha256').update(token).digest('hex').slice(0, 16);
}

function isChatModel(modelId: string): boolean {
  const leaf = modelId.slice(modelId.lastIndexOf('/') + 1).toLowerCase();
  return !NON_CHAT_FAMILIES.some((family) => leaf.includes(family));
}

/**
 * NVIDIA's failures, read as what they mean.
 *
 * - 404 "Not found for account" means NVIDIA publishes the model and this
 *   account may not run it. That is a model problem, never a credential
 *   problem.
 * - 404 "404 page not found" means the identity is served by another
 *   endpoint entirely (an embedding, a classifier, a retired model).
 * - 410 carries the exact end-of-life date of a retired model.
 * - 400 "multimodal processing is not enabled" is a capability refusal.
 */
function nvidiaError(status: number, bodyText: string | null): NormalizedError {
  const base = normalizeError(status, bodyText);
  const text = (bodyText ?? '').toLowerCase();
  if (status === 404 && text.includes('not found for account')) {
    return {
      ...base,
      category: 'MODEL_NOT_FOUND',
      message: 'NVIDIA publishes this model but it is not enabled for this account.',
      safeMessage:
        'NVIDIA publishes this model, but it is not enabled for this account. Enable it in the NVIDIA API catalog.',
      httpStatus: 404,
      retryable: false,
    };
  }
  if (status === 404) {
    return {
      ...base,
      category: 'MODEL_NOT_FOUND',
      message: 'This identity is not served by the NVIDIA chat-completions endpoint.',
      safeMessage:
        'NVIDIA does not serve this identity from its chat-completions endpoint. It may be an embedding model, a classifier, or retired.',
      httpStatus: 404,
      retryable: false,
    };
  }
  if (status === 410) {
    return {
      ...base,
      category: 'MODEL_NOT_FOUND',
      message: 'This model has reached its end of life.',
      safeMessage: base.safeMessage || 'This model has reached its end of life at NVIDIA.',
      httpStatus: 410,
      retryable: false,
    };
  }
  if (status === 400 && text.includes('multimodal')) {
    return {
      ...base,
      category: 'UNSUPPORTED_CAPABILITY',
      message: 'This NVIDIA model does not accept image input.',
      safeMessage:
        base.safeMessage || 'This NVIDIA model does not accept image input; multimodal processing is not enabled for it.',
      httpStatus: 400,
      retryable: false,
    };
  }
  if (status === 422) {
    return {
      ...base,
      category: 'INVALID_REQUEST',
      message: 'NVIDIA rejected the request for this model.',
      safeMessage: base.safeMessage || 'NVIDIA rejected the request for this model.',
      httpStatus: 422,
      retryable: false,
    };
  }
  return base;
}

/**
 * Clears the process-local NIM caches. A test that measures a different
 * response for the same credential calls this first.
 */
export function resetNvidiaCaches(): void {
  catalogueCache.clear();
  verifiedCache.clear();
}

/**
 * NVIDIA NIM, specialised.
 *
 * The generic vendor adapter treated NVIDIA as "any OpenAI-compatible host".
 * NIM is not: its listing endpoint does not authenticate, its failures are
 * structured and say precise things, and its reasoning models answer in the
 * reasoning field with an empty content field. Each of those is handled
 * here against measured behaviour.
 */
export class NvidiaNimAdapter extends OpenAICompatibleAdapter {
  constructor() {
    super({
      id: NVIDIA_ID,
      displayName: 'NVIDIA NIM',
      transport: 'NVIDIA NIM',
      baseUrl: NVIDIA_BASE_URL,
      authHeader: 'bearer',
      requiredEnv: [...NVIDIA_ENV],
      envMode: 'any',
      supportsVision: true,
      supportsTools: true,
      supportsStructuredOutput: true,
      supportsStreaming: true,
      // The listing answers 200 to any bearer token, so the credential is
      // proven with one bounded real completion instead.
      probeStrategy: 'completion',
      probeCompletionModel: 'nvidia/nemotron-3.5-lightning-30b-a3b',
      streamUsage: true,
      staticModels: [...NVIDIA_PUBLISHED_MODELS],
      controls: {
        temperature: true,
        topP: true,
        maxTokens: true,
        reasoningEffort: false,
        seed: false,
        stop: true,
        toolChoice: false,
      },
    });
  }

  override normalizeError(status: number | null, bodyText: string | null): NormalizedError {
    if (status === null) return normalizeError(status, bodyText);
    return nvidiaError(status, bodyText);
  }

  /**
   * Every reasoning model measured on NIM answered with `content: null` and
   * the real answer in `reasoning_content`. Reading only `content` handed
   * the build an empty response.
   */
  override extractText(
    message: { content?: unknown; reasoning_content?: unknown } | null | undefined,
  ): string {
    const content = message?.content;
    if (typeof content === 'string' && content.length > 0) return content;
    const reasoning = message?.reasoning_content;
    return typeof reasoning === 'string' ? reasoning : '';
  }

  private credential(env: Record<string, string | undefined>): string | null {
    for (const name of NVIDIA_ENV) {
      const value = env[name]?.trim();
      if (value) return value;
    }
    return null;
  }

  /** One bounded completion that proves the credential. Cached per key. */
  private async verify(env: Record<string, string | undefined>): Promise<{ ok: boolean; error: NormalizedError | null }> {
    const token = this.credential(env);
    if (!token) {
      return { ok: false, error: normalizeError(401, null) };
    }
    const key = fingerprint(token);
    const cached = verifiedCache.get(key);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return { ok: cached.value, error: null };
    }
    const probe = await this.probe(env);
    verifiedCache.set(key, { value: probe.authenticated, at: Date.now() });
    return { ok: probe.authenticated, error: probe.error };
  }

  /** The live catalogue. It answers for any token, so it is read only after
   * the credential has been proven. */
  private async catalogue(
    env: Record<string, string | undefined>,
  ): Promise<{ models: string[]; error: NormalizedError | null }> {
    const token = this.credential(env);
    if (!token) return { models: [], error: normalizeError(401, null) };
    const key = fingerprint(token);
    const cached = catalogueCache.get(key);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return { models: cached.value, error: null };
    }
    try {
      const response = await fetch(`${NVIDIA_BASE_URL}/models`, {
        headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
        cache: 'no-store',
      });
      if (!response.ok) {
        const body = await response.text().catch(() => null);
        return { models: [], error: this.normalizeError(response.status, body) };
      }
      const payload = (await response.json()) as { data?: Array<{ id?: unknown }> };
      const data = Array.isArray(payload?.data) ? payload.data : [];
      const models = data
        .map((entry) => entry?.id)
        .filter((id): id is string => typeof id === 'string' && id.length > 0);
      catalogueCache.set(key, { value: models, at: Date.now() });
      return { models, error: null };
    } catch (cause) {
      return {
        models: [],
        error: normalizeError(
          null,
          cause instanceof Error ? cause.message : 'Network error',
        ),
      };
    }
  }

  private project(modelId: string): NormalizedModel {
    const model = this.normalizeModel(modelId);
    const leaf = modelId.slice(modelId.lastIndexOf('/') + 1);
    const namespace = modelId.includes('/') ? modelId.slice(0, modelId.indexOf('/')) : null;
    const chat = isChatModel(modelId);
    model.displayName = leaf;
    model.capabilities = {
      streaming: 'SUPPORTED',
      tools: 'UNKNOWN',
      structuredOutput: 'UNKNOWN',
      reasoning: 'UNKNOWN',
      vision: VISION_MODELS.has(modelId) ? 'SUPPORTED' : 'UNKNOWN',
    };
    model.controls = { ...this.config.controls };
    model.catalog = {
      categories: chat ? ['chat'] : ['specialised'],
      gateway: false,
      authorNamespace: namespace,
      supportedParameters: null,
      free: null,
      buildEligible: chat,
      metadataSource: 'IDENTITY_HINT',
    };
    model.source = 'LIVE';
    return model;
  }

  override async probe(env: Record<string, string | undefined>): Promise<ProbeResult> {
    const result = await super.probe(env);
    if (result.authenticated) {
      const token = this.credential(env);
      if (token) verifiedCache.set(fingerprint(token), { value: true, at: Date.now() });
    }
    return result;
  }

  override async discoverModels(env: Record<string, string | undefined>): Promise<DiscoveryResult> {
    const verified = await this.verify(env);
    if (!verified.ok) {
      return {
        providerId: this.id,
        models: [],
        source: 'UNKNOWN',
        discoveredAt: new Date().toISOString(),
        error:
          verified.error ??
          normalizeError(401, 'The NVIDIA credential has not been proven, so its catalogue is not published.'),
        fromCache: false,
      };
    }
    const catalogue = await this.catalogue(env);
    if (catalogue.error) {
      return {
        providerId: this.id,
        models: [],
        source: 'UNKNOWN',
        discoveredAt: new Date().toISOString(),
        error: catalogue.error,
        fromCache: false,
      };
    }
    const catalogModels = catalogue.models.map((modelId) => this.project(modelId));
    const models = catalogModels.filter((model) => model.catalog?.buildEligible === true);
    return {
      providerId: this.id,
      models,
      source: 'LIVE',
      discoveredAt: new Date().toISOString(),
      error: null,
      fromCache: false,
      catalogModels,
    };
  }

  override async generate(
    request: Parameters<OpenAICompatibleAdapter['generate']>[0],
    env: Record<string, string | undefined>,
    signal?: AbortSignal,
  ): Promise<GenerationResponse> {
    return super.generate(request, env, signal);
  }
}
