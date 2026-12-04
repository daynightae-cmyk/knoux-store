import 'server-only';
import { createHash } from 'node:crypto';
import { OpenAICompatibleAdapter } from './base';
import { cancelledGenerationResponse, generationSignal } from '../contract';
import { abortedError, normalizeError, timeoutError } from '../errors';
import type {
  DiscoveryResult,
  GenerationRequest,
  GenerationResponse,
  NormalizedError,
  ProbeResult,
  StreamChunk,
} from '../contract';

export const OPENCODE_CONSOLE_ID = 'opencode-console-v2';
export const OPENCODE_CONSOLE_ENV = 'OPENCODE_CONSOLE_TOKEN';

/**
 * The live Console catalogue. This is the endpoint the Console itself renders
 * its model picker from, and it is the only one that publishes the full
 * identity of a model: display name, description, modalities, capabilities,
 * context limits and price.
 *
 * It also authenticates: a fabricated or malformed token is answered with
 * HTTP 401 "Invalid credential" (measured 2026-12-04), so a probe against it
 * proves the credential instead of assuming it.
 */
const CATALOG_URL = 'https://opencode.ai/inference/openai/v1/models';
const CHAT_BASE = 'https://opencode.ai/inference/openai/v1';
/**
 * The workspace configuration. It carries the organisation binding and the
 * per-model access map. It is an ACCESS overlay, not a model list: measured
 * on 2026-12-04, the workspace map lists 72 identities of which all 72 are
 * `disabled: true`, while the catalogue publishes 72 (and 78 for a second
 * workspace) models of which only a third are disabled. A model that is
 * absent from the map is reachable; a model present with `disabled: true` is
 * refused by the Console with HTTP 403 and the console URL.
 */
const CONFIG_URL = 'https://opencode.ai/console/api/v2/config';
const CONSOLE_HOME = 'https://opencode.ai/console';
/** How long a catalogue and workspace overlay stay fresh. */
const CACHE_TTL_MS = 10 * 60 * 1000;

type ConsoleCatalogEntry = {
  id: string;
  name?: string;
  description?: string;
  family?: string;
  canonical_id?: string;
  /** chat | decision | image | realtime | embedding | video | transcription */
  type?: string;
  open_weights?: boolean;
  release_date?: string;
  modalities?: { input?: string[]; output?: string[] };
  capabilities?: {
    tools?: { supported?: boolean };
    reasoning?: { supported?: boolean; effort?: string[]; toggle?: boolean };
    structured_output?: boolean;
    temperature?: boolean;
    top_p?: boolean;
    top_k?: boolean;
  };
  limit?: { context?: number; input?: number; output?: number };
  cost?: {
    text?: {
      input?: { price?: number; cache?: { read?: number; write?: number } };
      output?: { price?: number };
    };
  };
};

type ConsoleConfig = {
  providers?: {
    opencode?: {
      package?: string;
      settings?: { baseURL?: string };
      headers?: Record<string, unknown>;
      models?: Record<string, { name?: unknown; disabled?: boolean }>;
    };
  };
};

type WorkspaceOverlay = {
  org: string | null;
  disabled: Set<string>;
  consoleUrl: string;
};

type Cached<T> = { value: T; at: number };

/**
 * Process-local caches for the two Console reads. They exist so a generation
 * does not pay for two extra Console round trips.
 *
 * They are keyed by a fingerprint of the credential. The Console token is
 * workspace-bound — the organisation binding is read from the configuration
 * that this token authorises — so the fingerprint identifies the workspace as
 * well: two workspaces in one process hold two different tokens and never
 * share an overlay, and a rotated credential never inherits the previous
 * one's models.
 */
const catalogueCache = new Map<string, Cached<ConsoleCatalogEntry[]>>();
const workspaceCache = new Map<string, Cached<WorkspaceOverlay>>();

function fingerprint(token: string): string {
  return createHash('sha256').update(token).digest('hex').slice(0, 16);
}

function refused(
  message: string,
  category: NormalizedError['category'] = 'UNSUPPORTED_CAPABILITY',
  status: number | null = null,
  retryable = false,
): NormalizedError {
  return {
    category,
    message: message,
    safeMessage: message,
    httpStatus: status,
    providerErrorId: null,
    retryable,
  };
}

/**
 * The Console's own failures, read as what they mean rather than as a bare
 * status code.
 *
 * - 403 "Model access is disabled" is an access decision the operator can
 *   change, and the message carries the exact console page to change it on.
 * - 429 "Free usage limit reached" is an exhausted free allowance, not a
 *   throttle: the same request will fail identically until the account is
 *   subscribed, so it is not retryable.
 */
function consoleError(status: number, bodyText: string | null, consoleUrl: string): NormalizedError {
  const base = normalizeError(status, bodyText);
  const text = (bodyText ?? '').toLowerCase();
  if (status === 403 && text.includes('model access is disabled')) {
    return {
      ...base,
      category: 'AUTHENTICATION',
      message: 'Model access is disabled for this Console workspace.',
      safeMessage: `Model access is disabled in this Console workspace. Change model access at ${consoleUrl}.`,
      httpStatus: 403,
      retryable: false,
    };
  }
  if (status === 429 && text.includes('free usage limit')) {
    return {
      ...base,
      category: 'RATE_LIMIT',
      message: 'The Console free allowance for this workspace is exhausted.',
      safeMessage:
        base.safeMessage ||
        'Free usage limit reached for this Console workspace. Subscribe to OpenCode Go to keep generating.',
      httpStatus: 429,
      retryable: false,
    };
  }
  if (status === 404 && text.includes('model')) {
    return {
      ...base,
      category: 'MODEL_NOT_FOUND',
      message: 'The requested model is not in this Console catalogue.',
      httpStatus: 404,
      retryable: false,
    };
  }
  return base;
}

/** Workspace-bound service accounts only. The private config/MCP inventory and
 * arbitrary supplied endpoints are never published or executed.
 * https://dev.opencode.ai/v2/docs/console/api
 */
/**
 * Clears the process-local Console caches. The caches exist so a generation
 * does not pay for two extra Console round trips; they are keyed by a
 * credential fingerprint, so they never mix workspaces. A test that measures
 * a different response for the same token calls this first.
 */
export function resetOpenCodeConsoleCaches(): void {
  catalogueCache.clear();
  workspaceCache.clear();
}

export class OpenCodeConsoleV2Adapter extends OpenAICompatibleAdapter {
  /** The console page where this workspace's model access is changed. */
  private readonly consoleUrl: string;

  constructor(orgId?: string, consoleUrl: string = CONSOLE_HOME) {
    super({
      id: OPENCODE_CONSOLE_ID,
      displayName: 'OpenCode Console V2',
      transport: 'OpenCode Console V2',
      baseUrl: CHAT_BASE,
      authHeader: 'bearer',
      requiredEnv: [OPENCODE_CONSOLE_ENV],
      extraHeaders: orgId ? { 'x-opencode-org-id': orgId } : undefined,
      supportsVision: true,
      supportsTools: true,
      supportsStructuredOutput: true,
      supportsStreaming: true,
      controls: {
        temperature: true,
        topP: true,
        maxTokens: true,
        reasoningEffort: false,
        seed: false,
        stop: true,
        toolChoice: true,
      },
    });
    this.consoleUrl = consoleUrl;
  }

  /** The Console's own failures, read as what they mean. */
  override normalizeError(status: number | null, bodyText: string | null): NormalizedError {
    if (status === null) return normalizeError(status, bodyText);
    return consoleError(status, bodyText, this.consoleUrl);
  }

  /**
   * The Console catalogue documents `reasoning_field: "reasoning_content"`,
   * so a reasoning model answers in that field. Reading only `content` would
   * hand the build an empty answer.
   */
  override extractText(
    message: { content?: unknown; reasoning_content?: unknown } | null | undefined,
  ): string {
    const content = message?.content;
    if (typeof content === 'string' && content.length > 0) return content;
    const reasoning = message?.reasoning_content;
    return typeof reasoning === 'string' ? reasoning : '';
  }

  /** The credential itself, never logged, never returned. */
  private credential(env: Record<string, string | undefined>): string | null {
    const token = env[OPENCODE_CONSOLE_ENV]?.trim();
    return token?.startsWith('oc_sk_') ? token : null;
  }

  private cacheKey(token: string): string {
    return fingerprint(token);
  }

  /**
   * The live catalogue. It is the model list, and it is also the credential
   * proof: the endpoint answers 401 to a token it does not accept.
   */
  private async catalogue(
    env: Record<string, string | undefined>,
    signal?: AbortSignal,
  ): Promise<{ entries: ConsoleCatalogEntry[]; error: NormalizedError | null }> {
    const token = this.credential(env);
    if (!token) {
      return {
        entries: [],
        error: refused(
          'A workspace-bound Console V2 service-account token is required. Legacy Zen keys are not accepted.',
          'AUTHENTICATION',
        ),
      };
    }
    const key = this.cacheKey(token);
    const cached = catalogueCache.get(key);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return { entries: cached.value, error: null };
    }
    if (signal?.aborted) return { entries: [], error: abortedError() };
    const transportSignal = generationSignal(signal, 10000);
    try {
      transportSignal.throwIfAborted();
      const response = await fetch(CATALOG_URL, {
        headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
        cache: 'no-store',
        redirect: 'error',
        signal: transportSignal,
      });
      transportSignal.throwIfAborted();
      if (!response.ok) {
        const body = await response.text().catch(() => null);
        return { entries: [], error: consoleError(response.status, body, CONSOLE_HOME) };
      }
      const payload = (await response.json()) as { data?: unknown };
      // An abort that arrives while the body is being read must not be
      // mistaken for a successful read.
      transportSignal.throwIfAborted();
      const data = payload?.data;
      if (!Array.isArray(data)) {
        return { entries: [], error: refused('The Console catalogue is not a model list.', 'INVALID_REQUEST') };
      }
      const entries = data.filter(
        (entry): entry is ConsoleCatalogEntry =>
          Boolean(entry) && typeof entry === 'object' && typeof (entry as ConsoleCatalogEntry).id === 'string',
      );
      catalogueCache.set(key, { value: entries, at: Date.now() });
      return { entries, error: null };
    } catch (cause) {
      if (signal?.aborted || (cause instanceof Error && cause.name === 'AbortError')) {
        return { entries: [], error: abortedError() };
      }
      if (cause instanceof Error && cause.name === 'TimeoutError') {
        return { entries: [], error: timeoutError() };
      }
      return { entries: [], error: refused('The Console catalogue is unreachable.', 'NETWORK') };
    }
  }

  /**
   * The workspace overlay: the organisation binding and the access map. A
   * failure here does not hide the catalogue — it withholds build eligibility,
   * because "this model exists" and "this model may be used" are different
   * facts and only the overlay answers the second one.
   */
  private async workspace(
    env: Record<string, string | undefined>,
    signal?: AbortSignal,
  ): Promise<{ overlay: WorkspaceOverlay | null; error: NormalizedError | null }> {
    const token = this.credential(env);
    if (!token) {
      return {
        overlay: null,
        error: refused(
          'A workspace-bound Console V2 service-account token is required. Legacy Zen keys are not accepted.',
          'AUTHENTICATION',
        ),
      };
    }
    const key = this.cacheKey(token);
    const cached = workspaceCache.get(key);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return { overlay: cached.value, error: null };
    }
    if (signal?.aborted) return { overlay: null, error: abortedError() };
    const transportSignal = generationSignal(signal, 10000);
    try {
      transportSignal.throwIfAborted();
      const response = await fetch(CONFIG_URL, {
        headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
        cache: 'no-store',
        redirect: 'error',
        signal: transportSignal,
      });
      transportSignal.throwIfAborted();
      if (!response.ok) {
        const body = await response.text().catch(() => null);
        return { overlay: null, error: consoleError(response.status, body, CONSOLE_HOME) };
      }
      const config = (await response.json()) as ConsoleConfig;
      // An abort that arrives while the body is being read must not be
      // mistaken for a successful read.
      transportSignal.throwIfAborted();
      const provider = config?.providers?.opencode;
      if (!provider || typeof provider !== 'object') {
        return { overlay: null, error: refused('Console configuration carries no OpenCode workspace.', 'INVALID_REQUEST') };
      }
      const orgHeader = provider.headers?.['x-opencode-org-id'];
      const org = typeof orgHeader === 'string' && /^org_[a-zA-Z0-9_-]{1,100}$/.test(orgHeader) ? orgHeader : null;
      const disabled = new Set<string>();
      const models = provider.models;
      if (models && typeof models === 'object' && !Array.isArray(models)) {
        for (const [id, metadata] of Object.entries(models)) {
          if (metadata?.disabled === true) disabled.add(id);
        }
      }
      const overlay: WorkspaceOverlay = {
        org,
        disabled,
        consoleUrl: org ? `${CONSOLE_HOME}/${org}/models` : CONSOLE_HOME,
      };
      workspaceCache.set(key, { value: overlay, at: Date.now() });
      return { overlay, error: null };
    } catch (cause) {
      if (signal?.aborted || (cause instanceof Error && cause.name === 'AbortError')) {
        return { overlay: null, error: abortedError() };
      }
      if (cause instanceof Error && cause.name === 'TimeoutError') {
        return { overlay: null, error: timeoutError() };
      }
      return { overlay: null, error: refused('Console configuration is unreachable.', 'NETWORK') };
    }
  }

  override async probe(env: Record<string, string | undefined>): Promise<ProbeResult> {
    const started = Date.now();
    const result = await this.catalogue(env);
    if (result.error) {
      return {
        providerId: this.id,
        authenticated: false,
        detail: result.error.safeMessage,
        error: result.error,
        latencyMs: Date.now() - started,
      };
    }
    return {
      providerId: this.id,
      authenticated: true,
      detail: `Authenticated; the Console catalogue answered with ${result.entries.length} models. Inference remains untested.`,
      error: null,
      latencyMs: Date.now() - started,
    };
  }

  /** One catalogue entry, projected onto the normalized model contract. */
  private project(
    entry: ConsoleCatalogEntry,
    disabled: boolean,
    overlayKnown: boolean,
  ): import('../types').NormalizedModel {
    const model = this.normalizeModel(entry.id);
    const input = entry.modalities?.input ?? [];
    const output = entry.modalities?.output ?? [];
    const imageInput = input.some((modality) => modality.startsWith('image/'));
    const audioInput = input.some((modality) => modality.startsWith('audio/'));
    const audioOutput = output.some((modality) => modality.startsWith('audio/'));
    const capabilities = entry.capabilities ?? {};

    model.displayName = typeof entry.name === 'string' && entry.name.trim() ? entry.name.trim().slice(0, 160) : entry.id;
    model.contextWindow = typeof entry.limit?.context === 'number' ? entry.limit.context : null;
    model.maxOutputTokens = typeof entry.limit?.output === 'number' ? entry.limit.output : null;
    model.modalities = {
      text: output.includes('text') || output.length === 0,
      imageInput,
      audioInput,
      audioOutput,
    };
    model.capabilities = {
      streaming: 'SUPPORTED',
      tools: capabilities.tools?.supported === true ? 'SUPPORTED' : 'UNSUPPORTED',
      structuredOutput: capabilities.structured_output === true ? 'SUPPORTED' : 'UNSUPPORTED',
      reasoning: capabilities.reasoning?.supported === true ? 'SUPPORTED' : 'UNSUPPORTED',
      vision: imageInput ? 'SUPPORTED' : 'UNSUPPORTED',
    };
    model.controls = {
      temperature: capabilities.temperature === true,
      topP: capabilities.top_p === true,
      maxTokens: true,
      // The effort levels are advertised by the catalogue, but the Console
      // documents no request field for them, so the control stays off until a
      // request can actually carry it.
      reasoningEffort: false,
      seed: false,
      stop: true,
      toolChoice: capabilities.tools?.supported === true,
    };
    const inputPrice = entry.cost?.text?.input?.price;
    const outputPrice = entry.cost?.text?.output?.price;
    const cachePrice = entry.cost?.text?.input?.cache?.read;
    model.pricing = {
      inputPerMillion: typeof inputPrice === 'number' ? inputPrice : null,
      outputPerMillion: typeof outputPrice === 'number' ? outputPrice : null,
      cachedInputPerMillion: typeof cachePrice === 'number' ? cachePrice : null,
      currency: 'USD',
    };
    model.lifecycle = this.lifecycleOf(entry.release_date);
    model.source = 'LIVE';
    const chat = entry.type === undefined || entry.type === 'chat';
    const eligible = chat && !disabled && overlayKnown;
    const free = inputPrice === 0 && outputPrice === 0;
    model.catalog = {
      categories: entry.type ? [entry.type] : ['chat'],
      gateway: false,
      authorNamespace: 'opencode',
      supportedParameters: this.supportedParameters(capabilities),
      free: typeof inputPrice === 'number' && typeof outputPrice === 'number' ? free : null,
      buildEligible: eligible,
      metadataSource: 'API_METADATA',
    };
    return model;
  }

  private lifecycleOf(releaseDate: string | undefined): import('../types').ModelLifecycle {
    if (!releaseDate) return 'unknown';
    const at = Date.parse(releaseDate);
    if (Number.isNaN(at)) return 'unknown';
    return at > Date.now() ? 'preview' : 'active';
  }

  private supportedParameters(capabilities: NonNullable<ConsoleCatalogEntry['capabilities']>): string[] {
    const list: string[] = ['max_tokens', 'stop'];
    if (capabilities.temperature === true) list.push('temperature');
    if (capabilities.top_p === true) list.push('top_p');
    if (capabilities.tools?.supported === true) list.push('tools', 'tool_choice');
    if (capabilities.structured_output === true) list.push('response_format');
    return list;
  }

  override async discoverModels(env: Record<string, string | undefined>): Promise<DiscoveryResult> {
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
    const workspace = await this.workspace(env);
    const overlayKnown = workspace.overlay !== null;
    const disabled = workspace.overlay?.disabled ?? new Set<string>();
    const catalogModels = catalogue.entries.map((entry) => this.project(entry, disabled.has(entry.id), overlayKnown));
    // The build list is the set that is BOTH published for chat AND not
    // blocked by this workspace. Everything else stays in the catalogue with
    // its reason attached, never silently dropped and never offered.
    const models = catalogModels.filter((model) => model.catalog?.buildEligible === true);
    return {
      providerId: this.id,
      models,
      source: 'LIVE',
      discoveredAt: new Date().toISOString(),
      error: workspace.error,
      fromCache: false,
      catalogModels,
    };
  }

  /**
   * The gate every generation passes: the model must be in the live
   * catalogue, must be a chat model, and must not be blocked by the
   * workspace. The organisation header is attached when the workspace
   * published one.
   *
   * The order of the two reads is deliberate.
   *
   * The workspace configuration comes first because it is the workspace's own
   * authority on access and it carries the organisation binding that the
   * inference request must carry. It is also the first transport event of a
   * generation, so an abort during it stops everything before a second
   * document is read.
   *
   * The catalogue comes second because it is the only authority on what the
   * Console publishes — the configuration is an access overlay, not a model
   * list — and a model that is not published must be reported as such even
   * when the workspace would have refused it anyway.
   */
  private async admission(
    request: GenerationRequest,
    env: Record<string, string | undefined>,
    signal?: AbortSignal,
  ): Promise<{ adapter: OpenCodeConsoleV2Adapter | null; error: NormalizedError | null }> {
    const workspace = await this.workspace(env, signal);
    const overlay = workspace.overlay;
    if (!overlay) {
      // The access map is unknown: refuse rather than offer a model this
      // workspace may not be allowed to use.
      return {
        adapter: null,
        error: workspace.error ?? refused('The Console workspace access map is unavailable.', 'INVALID_REQUEST'),
      };
    }
    const catalogue = await this.catalogue(env, signal);
    if (catalogue.error) return { adapter: null, error: catalogue.error };
    const entry = catalogue.entries.find((item) => item.id === request.modelId);
    if (!entry) {
      return {
        adapter: null,
        error: refused('This model is not published in the Console catalogue.', 'MODEL_NOT_FOUND'),
      };
    }
    if (entry.type !== undefined && entry.type !== 'chat') {
      return {
        adapter: null,
        error: refused(`The Console publishes ${entry.type} models, which the build cannot generate with.`, 'UNSUPPORTED_CAPABILITY'),
      };
    }
    if (overlay.disabled.has(request.modelId)) {
      return {
        adapter: null,
        error: refused(
          `Model access is disabled for ${request.modelId}. Enable it at ${overlay.consoleUrl}`,
          'AUTHENTICATION',
          403,
        ),
      };
    }
    return { adapter: new OpenCodeConsoleV2Adapter(overlay.org ?? undefined, overlay.consoleUrl), error: null };
  }

  override async generate(
    request: GenerationRequest,
    env: Record<string, string | undefined>,
    signal?: AbortSignal,
  ): Promise<GenerationResponse> {
    const started = Date.now();
    if (signal?.aborted) return cancelledGenerationResponse();
    const admitted = await this.admission(request, env, signal);
    if (signal?.aborted) return cancelledGenerationResponse(Date.now() - started);
    if (admitted.error) return this.errorResponse(admitted.error, Date.now() - started, request.modelId);
    const response = await admitted.adapter!.generateChat(request, env, signal);
    return signal?.aborted ? cancelledGenerationResponse(Date.now() - started, response) : response;
  }

  private generateChat(request: GenerationRequest, env: Record<string, string | undefined>, signal?: AbortSignal) {
    return super.generate(request, env, signal);
  }

  override async *stream(
    request: GenerationRequest,
    env: Record<string, string | undefined>,
    signal?: AbortSignal,
  ): AsyncGenerator<StreamChunk, void, void> {
    if (signal?.aborted) {
      yield this.streamError(abortedError(), 0);
      return;
    }
    const admitted = await this.admission(request, env, signal);
    if (signal?.aborted) {
      yield this.streamError(abortedError(), 0);
      return;
    }
    if (admitted.error) {
      yield this.streamError(admitted.error, 0);
      return;
    }
    yield* admitted.adapter!.streamChat(request, env, signal);
  }

  private streamChat(request: GenerationRequest, env: Record<string, string | undefined>, signal?: AbortSignal) {
    return super.stream(request, env, signal);
  }
}
