import { providerRequest } from '@/lib/ai/provider-os/request-runtime';
import { providerEnvironment } from '@/lib/ai/provider-os/runtime-context';
import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi } from '@/lib/build/api-guard';
import { allProviderHealth, resolveRuntime } from '@/lib/ai/registry';
import { routeV2, buildRouterInput } from '@/lib/ai/router-v2';
import type { RouterInput } from '@/lib/ai/types';

export const dynamic = 'force-dynamic';

/* The prompt cap mirrors the router workspace's own maxLength: a decision
   payload far beyond what the client can send is a malformed request, not
   a routing problem, and it is refused before any scoring runs. */
const PROMPT_MAX_CHARS = 16_000;
const ID_MAX_CHARS = 200;
const TASK_CLASS_MAX_CHARS = 64;

function refusal(message: string) {
  return NextResponse.json({ message }, { status: 400, headers: { 'cache-control': 'no-store' } });
}

function booleanField(body: Record<string, unknown>, name: string): boolean | NextResponse {
  const value = body[name];
  if (value === undefined) return false;
  if (typeof value !== 'boolean') return refusal(`Expected ${name} to be true or false.`);
  return value;
}

function stringField(body: Record<string, unknown>, name: string, fallback: string, maxChars: number): string | NextResponse {
  const value = body[name];
  if (value === undefined) return fallback;
  if (typeof value !== 'string') return refusal(`Expected ${name} to be text.`);
  const trimmed = value.trim();
  if (trimmed.length > maxChars) return refusal(`${name} is too long.`);
  return trimmed || fallback;
}

/** POST /api/build/ai/router — router v2 decision with scoring and fallback chain. */
async function handlePOST(request: NextRequest) {
  const denied = await guardBuildApi(request, { scope: 'ai-router' });
  if (denied) return denied;

  let raw: unknown;
  try { raw = await request.json(); } catch { return refusal('Expected router input.'); }
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return refusal('Expected router input object.');
  }
  const body = raw as Record<string, unknown>;

  const promptValue = stringField(body, 'prompt', '', PROMPT_MAX_CHARS);
  if (promptValue instanceof NextResponse) return promptValue;
  const prompt = promptValue;

  const taskClassValue = stringField(body, 'taskClass', 'general', TASK_CLASS_MAX_CHARS);
  if (taskClassValue instanceof NextResponse) return taskClassValue;
  const taskClass = taskClassValue.length > 0 ? taskClassValue : 'general';

  const modeValue = body.mode === undefined ? 'auto' : body.mode;
  if (modeValue !== 'auto' && modeValue !== 'manual') {
    return refusal('Expected mode to be auto or manual.');
  }
  const mode = modeValue;

  const visionRequired = booleanField(body, 'visionRequired');
  if (visionRequired instanceof NextResponse) return visionRequired;
  const toolsRequired = booleanField(body, 'toolsRequired');
  if (toolsRequired instanceof NextResponse) return toolsRequired;
  const structuredOutputRequired = booleanField(body, 'structuredOutputRequired');
  if (structuredOutputRequired instanceof NextResponse) return structuredOutputRequired;
  const noFallback = booleanField(body, 'noFallback');
  if (noFallback instanceof NextResponse) return noFallback;

  let contextRequirement = 0;
  if (body.contextRequirement !== undefined) {
    if (typeof body.contextRequirement !== 'number' || !Number.isFinite(body.contextRequirement) || body.contextRequirement < 0) {
      return refusal('Expected contextRequirement to be a non-negative number.');
    }
    contextRequirement = body.contextRequirement;
  }

  /* MANUAL is an exact instruction: it either names a provider and a model
     or it is refused. It is never silently replaced by an AUTO decision,
     and a selection sent with AUTO is dropped rather than half-applied. */
  let manualSelection: RouterInput['manualSelection'];
  if (body.manualSelection !== undefined && body.manualSelection !== null) {
    if (typeof body.manualSelection !== 'object' || Array.isArray(body.manualSelection)) {
      return refusal('Expected manualSelection to name providerId and modelId.');
    }
    const selection = body.manualSelection as Record<string, unknown>;
    const providerId = stringField(selection, 'providerId', '', ID_MAX_CHARS);
    if (providerId instanceof NextResponse) return providerId;
    const modelId = stringField(selection, 'modelId', '', ID_MAX_CHARS);
    if (modelId instanceof NextResponse) return modelId;
    if (!providerId || !modelId) {
      return refusal('MANUAL routing requires an exact providerId and modelId. No substitute will be chosen.');
    }
    if (mode === 'manual') manualSelection = { providerId, modelId };
  }
  if (mode === 'manual' && !manualSelection) {
    return refusal('MANUAL routing requires an exact providerId and modelId. No substitute will be chosen.');
  }

  const input: RouterInput = {
    taskClass,
    contextRequirement,
    visionRequired,
    toolsRequired,
    structuredOutputRequired,
    mode,
    manualSelection,
    noFallback,
  };

  // If prompt is provided, estimate context requirement
  if (prompt && input.contextRequirement === 0) {
    const built = buildRouterInput(input.taskClass, input.mode, prompt, {
      visionRequired: input.visionRequired,
      toolsRequired: input.toolsRequired,
      structuredOutputRequired: input.structuredOutputRequired,
      manualSelection: input.manualSelection,
      noFallback: input.noFallback,
    });
    input.contextRequirement = built.contextRequirement;
  }

  // The router decides against the catalogue and the health of the providers.
  // Both are process-local, so a server that has just started has neither --
  // and a router that reads an empty cache answers that no model exists.
  // The runtime is resolved first, and the answer is held for the life of
  // the process and the cache.
  await resolveRuntime(providerEnvironment());

  const healthMap = new Map(allProviderHealth(providerEnvironment()).map((h) => [h.providerId, h]));
  const decision = routeV2(input, healthMap);

  return NextResponse.json(decision, { headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: NextRequest) { return providerRequest(request, 'ai-router', handlePOST); }
