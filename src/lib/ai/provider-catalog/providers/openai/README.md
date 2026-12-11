# OpenAI

Vendor API that serves OpenAI models; KNOUX calls its chat completions and models endpoints.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `openai` |
| Slug | `openai` |
| Directory | `providers/openai` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://platform.openai.com/api-keys` |
| API key console | `https://platform.openai.com/api-keys` |
| API endpoint | `https://api.openai.com/v1` |

## Environment variables

- `OPENAI_API_KEY` — required; adapter `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `openai` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/openai.ts`.
- Transport: `OpenAI`.
- Credential names (`requiredEnv`): `OPENAI_API_KEY`.
- Credential probe: inherited probe: `GET {baseUrl}/models`.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`); the adapter classifies each identity by its id.
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.openai` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.openai` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/openai.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
