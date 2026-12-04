import 'server-only';
import { createHash } from 'node:crypto';
import { OpenAICompatibleAdapter } from './base';
import { normalizeError, networkError, timeoutError } from '../errors';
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

/**
 * How long a verdict is remembered.
 *
 * A refusal of the credential itself is a verdict: the key will not become
 * valid by waiting, so it is remembered for ten minutes. A provider that did
 * not answer -- a timeout, a dropped connection, a rate limit -- is not a
 * verdict about the key, so it is remembered for a minute and then asked
 * again. What is remembered is the answer itself, error included, so the
 * interface keeps saying what actually happened.
 */
const CACHE_TTL_MS = 10 * 60 * 1000;
const TRANSIENT_TTL_MS = 60 * 1000;

/**
 * The models the credential is proven with, in the order they are tried.
 *
 * A single probe model is a single point of failure. On 2026-12-05
 * `nvidia/nemotron-3.5-lightning-30b-a3b` -- the model this adapter was
 * built around -- stopped answering altogether: the request hung for more
 * than five minutes while the endpoint itself answered normally. The other
 * identities answered in between 579 ms and 1242 ms in the same minute.
 *
 * So the probe asks more than one model, and a model that cannot answer for
 * this account -- 404 "not found for account", 410 retired, 422 refused --
 * is not a verdict about the credential: the next model is asked. A refusal
 * of the credential itself (401, 403) is the answer, and the probe stops
 * there.
 */
const PROBE_MODELS = [
  'nvidia/nemotron-3.5-bolt-e4b',
  'nvidia/nemotron-3-ultra-550b-a55b',
  'thinkingmachines/inkling-2-small',
  'z-ai/glm-5.3-flash',
  'minimaxai/minimax-m3.1-flash',
  'nvidia/nemotron-3.5-lightning-30b-a3b',
] as const;

/** One model may take this long before it counts as silent. */
const PROBE_MODEL_TIMEOUT_MS = 10_000;
/** The whole probe may take this long before it gives up on the provider. */
const PROBE_BUDGET_MS = 25_000;

type Cached<T> = { value: T; at: number };
type Verdict = { ok: boolean; error: NormalizedError | null };
const catalogueCache = new Map<string, Cached<string[]>>();
const verifiedCache = new Map<string, Cached<Verdict>>();
/**
 * The models this credential has actually run.
 *
 * NVIDIA publishes one catalogue for every account, and an account may not
 * run every identity in it: `google/gemma-3-12b-it` answers 404 "not found
 * for account" here while `nvidia/nemotron-3.5-bolt-e4b` answers in under a
 * second. The catalogue cannot say which is which -- only a real request
 * can -- so the models that answered are remembered per credential and
 * published first. The router breaks its ties by the order it was given,
 * and a tie broken towards a model the account cannot run is a tie broken
 * towards a refusal.
 */
const workingCache = new Map<string, Set<string>>();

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
 * A verdict that may be remembered.
 *
 * Only a refusal of the credential itself is a verdict. A timeout, a dropped
 * connection, a rate limit or a provider error say nothing about the key:
 * remembering them would turn a slow provider into "the credential was never
 * proven" for ten minutes, and the interface would report an authentication
 * failure that never happened. Those are asked again next time.
 */
function isCredentialVerdict(error: NormalizedError | null): boolean {
  if (!error) return true;
  return error.category === 'AUTHENTICATION';
}

/**
 * Clears the process-local NIM caches. A test that measures a different
 * response for the same credential calls this first.
 */
export function resetNvidiaCaches(): void {
  catalogueCache.clear();
  verifiedCache.clear();
  workingCache.clear();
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
      // proven with one bounded real completion instead. The adapter
      // overrides the probe with a rotating set of models, because a single
      // silent model must not be able to lock the provider out.
      probeStrategy: 'completion',
      probeCompletionModel: PROBE_MODELS[0],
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

  /** Remembers that this credential really ran this model. */
  private markWorking(token: string, modelId: string): void {
    const key = fingerprint(token);
    const models = workingCache.get(key) ?? new Set<string>();
    models.add(modelId);
    workingCache.set(key, models);
  }

  /** The models this credential has run, in the order they were proven. */
  private workingModels(token: string | null): Set<string> {
    if (!token) return new Set<string>();
    return workingCache.get(fingerprint(token)) ?? new Set<string>();
  }

  /** One bounded completion that proves the credential. Cached per key. */
  private async verify(env: Record<string, string | undefined>): Promise<Verdict> {
    const token = this.credential(env);
    if (!token) {
      return { ok: false, error: normalizeError(401, null) };
    }
    const key = fingerprint(token);
    const cached = verifiedCache.get(key);
    if (cached) {
      const ttl = isCredentialVerdict(cached.value.error) ? CACHE_TTL_MS : TRANSIENT_TTL_MS;
      if (Date.now() - cached.at < ttl) return cached.value;
    }
    const probe = await this.probe(env);
    const verdict: Verdict = { ok: probe.authenticated, error: probe.error };
    verifiedCache.set(key, { value: verdict, at: Date.now() });
    return verdict;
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

  /**
   * Proves the credential with one real, tiny completion.
   *
   * The listing endpoint answers HTTP 200 to any bearer token, so the only
   * honest proof is an inference call. More than one model is asked, because
   * a model that is silent today is not a verdict about the key, and a
   * provider that is silent today is not a provider without models: the
   * refusal is reported as the refusal it is.
   */
  override async probe(env: Record<string, string | undefined>): Promise<ProbeResult> {
    const started = Date.now();
    const token = this.credential(env);
    if (!token) {
      return {
        providerId: this.id,
        authenticated: false,
        detail: `No credential present. Set ${NVIDIA_ENV.join(' and ')} on the server.`,
        error: normalizeError(401, null),
        latencyMs: 0,
      };
    }
    let lastError: NormalizedError | null = null;
    let lastModel: string = PROBE_MODELS[0];
    for (const model of PROBE_MODELS) {
      const spent = Date.now() - started;
      if (spent >= PROBE_BUDGET_MS) break;
      lastModel = model;
      const timeout = Math.max(1000, Math.min(PROBE_MODEL_TIMEOUT_MS, PROBE_BUDGET_MS - spent));
      try {
        const response = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: 'Reply with the single word: ok' }],
            max_tokens: 8,
            temperature: 0,
            stream: false,
          }),
          redirect: 'error',
          signal: AbortSignal.timeout(timeout),
          cache: 'no-store',
        });
        const latencyMs = Date.now() - started;
        if (response.ok) {
          await response.text().catch(() => null);
          verifiedCache.set(fingerprint(token), { value: { ok: true, error: null }, at: Date.now() });
          this.markWorking(token, model);
          return {
            providerId: this.id,
            authenticated: true,
            detail: `Authenticated; one-token completion on ${model} answered HTTP ${response.status}.`,
            error: null,
            latencyMs,
          };
        }
        const bodyText = await response.text().catch(() => null);
        const error = this.normalizeError(response.status, bodyText);
        lastError = error;
        // A refusal of the credential is the answer. A model that cannot
        // serve this account is not, and the next model is asked.
        if (error.category === 'AUTHENTICATION') {
          return {
            providerId: this.id,
            authenticated: false,
            detail: `Authentication failed (HTTP ${response.status}).`,
            error,
            latencyMs,
          };
        }
      } catch (cause) {
        lastError =
          cause instanceof Error && cause.name === 'TimeoutError'
            ? timeoutError()
            : networkError(cause instanceof Error ? cause.message : 'Network error');
      }
    }
    return {
      providerId: this.id,
      authenticated: false,
      detail: `No probe model answered inside ${PROBE_BUDGET_MS} ms; ${lastModel} was the last one tried.`,
      error: lastError ?? timeoutError(),
      latencyMs: Date.now() - started,
    };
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
    const working = this.workingModels(this.credential(env));
    const catalogModels = catalogue.models
      .map((modelId) => this.project(modelId))
      // The models this credential has run are published first. The rest
      // keep the catalogue's own order.
      .sort((a, b) => Number(working.has(b.modelId)) - Number(working.has(a.modelId)));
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
    const response = await super.generate(request, env, signal);
    // A model that really answered is a model this account can run, and it
    // is published ahead of the ones nobody has tried yet.
    if (response.ok) {
      const token = this.credential(env);
      if (token) this.markWorking(token, request.modelId);
    }
    return response;
  }
}
