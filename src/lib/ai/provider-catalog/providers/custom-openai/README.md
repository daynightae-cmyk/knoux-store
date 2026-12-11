# Custom Endpoint

Operator-supplied OpenAI-compatible endpoint configured entirely through environment variables.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `custom-openai` |
| Slug | `custom-openai` |
| Directory | `providers/custom-openai` |
| Category | `CUSTOM` |
| Provider type | Custom endpoint |
| Hosting | `SELF_HOSTED` |
| Authentication | `CUSTOM_ENDPOINT` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | none documented in this repository |
| API key console | none documented in this repository |
| API endpoint | `http://localhost:8080/v1` |

## Environment variables

- `KNOUX_BUILD_LLM_ENDPOINT` — required; adapter `requiredEnv`; `isConfigured` requires it.
- `KNOUX_BUILD_LLM_API_KEY` — required; adapter `requiredEnv`; the adapter falls back to a sentinel that is never sent.

## How KNOUX integrates this provider

- Adapter id: `custom-openai` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/custom-openai.ts`.
- Transport: `OpenAI-compatible`.
- Credential names (`requiredEnv`): `KNOUX_BUILD_LLM_ENDPOINT`, `KNOUX_BUILD_LLM_API_KEY`.
- Credential probe: inherited probe: `GET {baseUrl}/models`; no Authorization header is sent when `KNOUX_BUILD_LLM_API_KEY` is unset.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`).
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: none documented in this repository.
- `keysUrl`: none documented in this repository.
- `apiEndpoint`: fallback `baseUrl` in `src/lib/ai/adapters/custom-openai.ts`; the endpoint is operator-supplied through `KNOUX_BUILD_LLM_ENDPOINT`.

## Verification

- `verifiedAt`: `null`
- This entry carries no vendor URL in this repository, so there was nothing to check against official documentation.
