import type {
  CatalogProvider,
  EvidenceRecord,
  EvidenceSourceType,
  Confidence,
  FreeOffer,
  FreeOfferClass,
  ProviderGeoFact,
  VerificationState,
} from './types';

const CHECKED_AT = '2026-12-13';

function evidence(
  id: string,
  claim: string,
  sourceUrl: string,
  sourceType: EvidenceSourceType,
  confidence: Confidence,
  status: VerificationState = 'CURATED_REVIEW_REQUIRED',
): EvidenceRecord {
  return { id, claim, sourceUrl, sourceType, checkedAt: CHECKED_AT, sourceVersion: null, capturedBy: 'KNOUX_CURATION', confidence, status };
}

function hq(providerId: string, label: string, countryCode: string | null, region: string, latitude: number | null, longitude: number | null, sourceUrl: string): ProviderGeoFact {
  return {
    id: `${providerId}-hq`,
    providerId,
    type: 'HEADQUARTERS',
    label,
    countryCode,
    region,
    latitude,
    longitude,
    sourceUrl,
    checkedAt: CHECKED_AT,
    verification: latitude == null ? 'UNVERIFIED' : 'CURATED_REVIEW_REQUIRED',
  };
}

/**
 * An offer defaults to the honest "not substantiated" shape: no quota, no
 * card claim, model access and unknown trial terms. Each call states only the
 * fields its source actually supports, so a missing fact stays null instead of
 * being copied from a neighbouring provider.
 */
function offer(
  id: string,
  providerId: string,
  classification: FreeOfferClass,
  summary: string,
  evidenceRecords: EvidenceRecord[],
  overrides: Partial<Omit<FreeOffer, 'id' | 'providerId' | 'classification' | 'summary' | 'evidence'>> = {},
): FreeOffer {
  const record: FreeOffer = {
    id,
    providerId,
    classification,
    summary,
    evidence: evidenceRecords,
    modelId: null,
    accessScope: 'MODEL_ACCESS',
    // Facts stay null unless the cited source states them. A default of "API
    // included / no card" is a claim the catalogue did not substantiate (WP-C7).
    apiIncluded: null,
    cardRequired: null,
    billingActivationRequired: null,
    requestsPerMinute: null,
    requestsPerDay: null,
    requestsPerMonth: null,
    tokenQuota: null,
    quotaResetWindow: null,
    creditsGranted: null,
    creditsCurrency: null,
    maxContextTokens: null,
    maxOutputTokens: null,
    trialDurationDays: null,
    trialStartSemantics: null,
    eligibility: { regions: [], accountTypes: [] },
  };
  return Object.assign(record, overrides);
}

/**
 * The curated catalogue.
 *
 * Every positive free claim carries at least one official-source evidence
 * record and is marked CURATED_REVIEW_REQUIRED unless it was independently
 * re-verified in this run. Quota numbers are `null` wherever the exact value
 * could not be substantiated from the cited page.
 */
export const curatedProviders: CatalogProvider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'Frontier models via the OpenAI platform API.',
    websiteUrl: 'https://openai.com',
    docsUrl: 'https://platform.openai.com/docs',
    keysUrl: 'https://platform.openai.com/api-keys',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('openai-api', 'openai', 'PAID_ONLY', 'Platform API usage is billed; free web chat is a separate consumer product, not an API free plan.', [evidence('openai-pricing', 'API usage is paid; no API free tier published.', 'https://openai.com/api/pricing/', 'OFFICIAL_PRICING_PAGE', 'MEDIUM', 'CURATED_REVIEW_REQUIRED')], { cardRequired: true, billingActivationRequired: true }),
    ],
    geo: [hq('openai', 'San Francisco, United States', 'US', 'North America', 37.7749, -122.4194, 'https://openai.com/about/')],
  },
  {
    id: 'gemini',
    name: 'Google AI Studio (Gemini)',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'Gemini models through Google AI Studio with a published free tier.',
    websiteUrl: 'https://ai.google.dev',
    docsUrl: 'https://ai.google.dev/gemini-api/docs',
    keysUrl: 'https://aistudio.google.com/app/apikey',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('gemini-free', 'gemini', 'FREE_TIER', 'The Gemini API publishes a free tier with daily request limits shared across Flash and Flash-Lite; exact limits change and are shown on the pricing page.', [evidence('gemini-pricing', 'Free tier exists with daily (RPD) limits on Flash/Flash-Lite.', 'https://ai.google.dev/gemini-api/docs/pricing', 'OFFICIAL_PRICING_PAGE', 'HIGH')], { quotaResetWindow: 'DAY' }),
    ],
    geo: [hq('gemini', 'Mountain View, United States', 'US', 'North America', 37.4220, -122.0841, 'https://about.google/')],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    providerType: 'GATEWAY',
    hosting: 'GATEWAY',
    tagline: 'One API across many vendors, including models offered free.',
    websiteUrl: 'https://openrouter.ai',
    docsUrl: 'https://openrouter.ai/docs',
    keysUrl: 'https://openrouter.ai/keys',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('openrouter-free', 'openrouter', 'FREE_TIER', 'Free models are gated by a daily request ceiling that changes with the account tier; the exact ceiling is reported per key at runtime.', [evidence('openrouter-limits', 'Free-model requests are gated by a daily ceiling reported by the key endpoint.', 'https://openrouter.ai/docs/api-reference/limits', 'OFFICIAL_DOCS', 'HIGH')], { quotaResetWindow: 'DAY' }),
    ],
    geo: [hq('openrouter', 'San Francisco, United States', 'US', 'North America', 37.7749, -122.4194, 'https://openrouter.ai/')],
  },
  {
    id: 'groq',
    name: 'Groq',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'Very fast inference with a free developer tier.',
    websiteUrl: 'https://groq.com',
    docsUrl: 'https://console.groq.com/docs',
    keysUrl: 'https://console.groq.com/keys',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('groq-free', 'groq', 'FREE_TIER', 'Groq documents base rate limits for its free developer tier; exact per-model limits are shown per organisation in the console.', [evidence('groq-limits', 'Base free/developer rate limits are published; exact values per model.', 'https://console.groq.com/docs/rate-limits', 'OFFICIAL_DOCS', 'HIGH')]),
    ],
    geo: [hq('groq', 'Mountain View, United States', 'US', 'North America', 37.3861, -122.0839, 'https://groq.com/')],
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'European model provider with open weights and an API.',
    websiteUrl: 'https://mistral.ai',
    docsUrl: 'https://docs.mistral.ai',
    keysUrl: 'https://console.mistral.ai/api-keys',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('mistral-tier', 'mistral', 'FREE_TIER', 'Mistral publishes an included-usage tier, but current docs describe pay-as-you-go gating for API usage; the free scope must be re-verified before it is shown as confirmed.', [evidence('mistral-tier', 'Included monthly usage exists; API gating terms are documented.', 'https://docs.mistral.ai/deployment/laplateforme/tier/', 'OFFICIAL_DOCS', 'LOW', 'CURATED_REVIEW_REQUIRED')], { cardRequired: null, billingActivationRequired: null }),
    ],
    geo: [hq('mistral', 'Paris, France', 'FR', 'Europe', 48.8566, 2.3522, 'https://mistral.ai/')],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'Low-cost API and open-weight models.',
    websiteUrl: 'https://www.deepseek.com',
    docsUrl: 'https://api-docs.deepseek.com',
    keysUrl: 'https://platform.deepseek.com/api_keys',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('deepseek-api', 'deepseek', 'PAID_ONLY', 'The DeepSeek API is billed per token. Its open weights may be self-hosted separately; that is not a free API plan.', [evidence('deepseek-pricing', 'API is billed per token with peak/off-peak rates.', 'https://api-docs.deepseek.com/quick_start/pricing', 'OFFICIAL_PRICING_PAGE', 'HIGH')], { cardRequired: true, billingActivationRequired: true }),
      offer('deepseek-open', 'deepseek', 'OPEN_SOURCE_SELF_HOSTED', 'Open-weight releases can be self-hosted. Downloadable weights are distinct from free hosted inference.', [evidence('deepseek-open', 'Open-weight model releases are published for self-hosting.', 'https://github.com/deepseek-ai', 'OFFICIAL_REPOSITORY', 'MEDIUM')], { accessScope: 'SELF_HOSTED', apiIncluded: false }),
    ],
    geo: [hq('deepseek', 'Hangzhou, China', 'CN', 'Asia', 30.2741, 120.1551, 'https://www.deepseek.com/')],
  },
  {
    id: 'qwen',
    name: 'Qwen (Alibaba Model Studio)',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'Qwen models with open weights and a managed API.',
    websiteUrl: 'https://qwen.ai',
    docsUrl: 'https://www.alibabacloud.com/help/en/model-studio',
    keysUrl: 'https://dashscope.aliyuncs.com/',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('qwen-open', 'qwen', 'OPEN_SOURCE_SELF_HOSTED', 'Qwen publishes open-weight models for self-hosting; managed API access is a separate paid service.', [evidence('qwen-open', 'Open-weight Qwen releases are published for self-hosting.', 'https://github.com/QwenLM', 'OFFICIAL_REPOSITORY', 'MEDIUM')], { accessScope: 'SELF_HOSTED', apiIncluded: false }),
    ],
    geo: [hq('qwen', 'Hangzhou, China', 'CN', 'Asia', 30.2741, 120.1551, 'https://www.alibabacloud.com/')],
  },
  {
    id: 'github-models',
    name: 'GitHub Models',
    providerType: 'GATEWAY',
    hosting: 'GATEWAY',
    tagline: 'Models from multiple vendors behind a GitHub-authenticated API.',
    websiteUrl: 'https://github.com/marketplace/models',
    docsUrl: 'https://docs.github.com/en/github-models',
    keysUrl: 'https://github.com/settings/tokens',
    authMethods: ['API_KEY', 'OAUTH'],
    registeredAdapter: false,
    offers: [
      offer('github-models-free', 'github-models', 'FREE_TIER', 'GitHub Models offers rate-limited free usage authenticated with a GitHub account; per-tier limits are documented.', [evidence('github-models-docs', 'Free, rate-limited usage via GitHub account is documented.', 'https://docs.github.com/en/github-models/about-github-models', 'OFFICIAL_DOCS', 'MEDIUM')], { eligibility: { regions: [], accountTypes: ['GITHUB_ACCOUNT'] } }),
    ],
    geo: [hq('github-models', 'San Francisco, United States', 'US', 'North America', 37.7749, -122.4194, 'https://github.com/about')],
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers AI',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'Serverless inference on Cloudflare’s edge with a daily free allocation.',
    websiteUrl: 'https://developers.cloudflare.com/workers-ai/',
    docsUrl: 'https://developers.cloudflare.com/workers-ai/',
    keysUrl: 'https://dash.cloudflare.com/profile/api-tokens',
    authMethods: ['API_KEY'],
    registeredAdapter: false,
    offers: [
      offer('cloudflare-free', 'cloudflare', 'FREE_TIER', 'Workers AI includes a daily free neuron allocation before paid usage begins; the exact allocation is published in the docs.', [evidence('cloudflare-free', 'A daily free allocation before billing is documented.', 'https://developers.cloudflare.com/workers-ai/platform/pricing/', 'OFFICIAL_PRICING_PAGE', 'MEDIUM')], { quotaResetWindow: 'DAY' }),
    ],
    geo: [hq('cloudflare', 'San Francisco, United States', 'US', 'North America', 37.7749, -122.4194, 'https://www.cloudflare.com/')],
  },
  {
    id: 'huggingface',
    name: 'Hugging Face Inference',
    providerType: 'GATEWAY',
    hosting: 'GATEWAY',
    tagline: 'Routing across inference partners with a monthly free credit.',
    websiteUrl: 'https://huggingface.co',
    docsUrl: 'https://huggingface.co/docs/inference-providers',
    keysUrl: 'https://huggingface.co/settings/tokens',
    authMethods: ['API_KEY'],
    registeredAdapter: false,
    offers: [
      offer('hf-credits', 'huggingface', 'PROMOTIONAL_CREDITS', 'A recurring monthly credit is granted for inference providers; the exact credit value is published and can change.', [evidence('hf-credits', 'Monthly inference credits for signed-in users are documented.', 'https://huggingface.co/docs/inference-providers/pricing', 'OFFICIAL_PRICING_PAGE', 'MEDIUM')], { accessScope: 'CREDITS', quotaResetWindow: 'MONTH', creditsCurrency: 'USD', trialStartSemantics: 'FIXED_DATE' }),
    ],
    geo: [hq('huggingface', 'New York, United States', 'US', 'North America', 40.7128, -74.0060, 'https://huggingface.co/')],
  },
  {
    id: 'cerebras',
    name: 'Cerebras Inference',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'Wafer-scale inference with a free developer tier.',
    websiteUrl: 'https://www.cerebras.ai',
    docsUrl: 'https://inference-docs.cerebras.ai',
    keysUrl: 'https://cloud.cerebras.ai',
    authMethods: ['API_KEY'],
    registeredAdapter: false,
    offers: [
      offer('cerebras-free', 'cerebras', 'FREE_TIER', 'Cerebras advertises a free tier with documented rate limits; exact limits require console confirmation.', [evidence('cerebras-free', 'Free tier with rate limits is advertised in the docs.', 'https://inference-docs.cerebras.ai/support/rate-limits', 'OFFICIAL_DOCS', 'LOW')]),
    ],
    geo: [hq('cerebras', 'Sunnyvale, United States', 'US', 'North America', 37.3688, -122.0363, 'https://www.cerebras.ai/')],
  },
  {
    id: 'together',
    name: 'Together AI',
    providerType: 'GATEWAY',
    hosting: 'GATEWAY',
    tagline: 'Hosted open models with a sign-up credit.',
    websiteUrl: 'https://www.together.ai',
    docsUrl: 'https://docs.together.ai',
    keysUrl: 'https://api.together.xyz/settings/api-keys',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('together-credits', 'together', 'PROMOTIONAL_CREDITS', 'New accounts receive a promotional credit; the exact amount is shown at sign-up and is not a permanent free tier.', [evidence('together-credits', 'Sign-up promotional credit is offered.', 'https://www.together.ai/pricing', 'OFFICIAL_PRICING_PAGE', 'LOW')], { accessScope: 'CREDITS', creditsCurrency: 'USD', trialStartSemantics: 'REGISTRATION' }),
    ],
    geo: [hq('together', 'San Francisco, United States', 'US', 'North America', 37.7749, -122.4194, 'https://www.together.ai/')],
  },
  {
    id: 'cohere',
    name: 'Cohere',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'Enterprise NLP models with a trial key.',
    websiteUrl: 'https://cohere.com',
    docsUrl: 'https://docs.cohere.com',
    keysUrl: 'https://dashboard.cohere.com/api-keys',
    authMethods: ['API_KEY'],
    registeredAdapter: false,
    offers: [
      offer('cohere-trial', 'cohere', 'TIME_LIMITED_TRIAL', 'Trial keys are rate-limited, with production keys available on paid plans; trial duration terms must be confirmed on the pricing page.', [evidence('cohere-trial', 'Trial keys with rate limits are documented.', 'https://docs.cohere.com/docs/rate-limits', 'OFFICIAL_DOCS', 'LOW')], { quotaResetWindow: 'MONTH', trialStartSemantics: 'REGISTRATION' }),
    ],
    geo: [hq('cohere', 'Toronto, Canada', 'CA', 'North America', 43.6532, -79.3832, 'https://cohere.com/')],
  },
  {
    id: 'nvidia',
    name: 'NVIDIA NIM',
    providerType: 'DIRECT_INFERENCE',
    hosting: 'CLOUD',
    tagline: 'NVIDIA-hosted model endpoints with developer credits.',
    websiteUrl: 'https://build.nvidia.com',
    docsUrl: 'https://docs.nvidia.com/nim/',
    keysUrl: 'https://build.nvidia.com',
    authMethods: ['API_KEY'],
    registeredAdapter: true,
    offers: [
      offer('nvidia-credits', 'nvidia', 'PROMOTIONAL_CREDITS', 'Developer credits are granted for hosted NIM endpoints; the exact credit balance is shown in the account.', [evidence('nvidia-credits', 'Developer credit grant for hosted endpoints is documented.', 'https://docs.nvidia.com/nim/large-language-models/latest/introduction.html', 'OFFICIAL_DOCS', 'LOW')], { accessScope: 'CREDITS', trialStartSemantics: 'REGISTRATION' }),
    ],
    geo: [hq('nvidia', 'Santa Clara, United States', 'US', 'North America', 37.3541, -121.9552, 'https://www.nvidia.com/')],
  },
  {
    id: 'ollama',
    name: 'Ollama',
    providerType: 'LOCAL_RUNTIME',
    hosting: 'LOCAL',
    tagline: 'Run open-weight models locally on your own machine.',
    websiteUrl: 'https://ollama.com',
    docsUrl: 'https://docs.ollama.com',
    keysUrl: null,
    authMethods: ['LOCAL_ENDPOINT'],
    registeredAdapter: true,
    offers: [
      offer('ollama-local', 'ollama', 'OPEN_SOURCE_SELF_HOSTED', 'Runs locally with no API billing. Cost is your own hardware; there is no hosted free tier.', [evidence('ollama-local', 'Local runtime that runs open-weight models without an API fee.', 'https://docs.ollama.com', 'OFFICIAL_DOCS', 'HIGH')], { accessScope: 'SELF_HOSTED', apiIncluded: false }),
    ],
    geo: [hq('ollama', 'Local runtime (no hosted region)', null, 'Other', null, null, 'https://ollama.com/')],
  },
  {
    id: 'lm-studio',
    name: 'LM Studio',
    providerType: 'LOCAL_RUNTIME',
    hosting: 'LOCAL',
    tagline: 'Local desktop runtime serving an OpenAI-compatible endpoint.',
    websiteUrl: 'https://lmstudio.ai',
    docsUrl: 'https://lmstudio.ai/docs',
    keysUrl: null,
    authMethods: ['LOCAL_ENDPOINT'],
    registeredAdapter: true,
    offers: [
      offer('lmstudio-local', 'lm-studio', 'OPEN_SOURCE_SELF_HOSTED', 'Local desktop runtime; no hosted billing and no provider-side free tier.', [evidence('lmstudio-local', 'Local OpenAI-compatible runtime without provider billing.', 'https://lmstudio.ai/docs', 'OFFICIAL_DOCS', 'HIGH')], { accessScope: 'SELF_HOSTED', apiIncluded: false }),
    ],
    geo: [hq('lm-studio', 'Local runtime (no hosted region)', null, 'Other', null, null, 'https://lmstudio.ai/')],
  },
];

/**
 * Look up a curated provider by id.
 *
 * The API routes need "does this provider exist in the catalogue" without
 * importing the whole array into a view, and returning the same object the
 * snapshot is built from keeps a route from serving a provider the interface
 * does not show.
 */
export function curateProviderById(providerId: string): CatalogProvider | null {
  return curatedProviders.find((provider) => provider.id === providerId) ?? null;
}

/** Look up a curated offer by id, or null when no provider declares it. */
export function offerById(offerId: string): FreeOffer | null {
  for (const provider of curatedProviders) {
    const offer = provider.offers.find((entry) => entry.id === offerId);
    if (offer) return offer;
  }
  return null;
}