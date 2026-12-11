# DeepSeek

Vendor API that serves DeepSeek models through an OpenAI-compatible endpoint.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `deepseek` |
| Slug | `deepseek` |
| Directory | `providers/deepseek` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://platform.deepseek.com/api_keys` |
| API key console | `https://platform.deepseek.com/api_keys` |
| API endpoint | `https://api.deepseek.com/v1` |

## Environment variables

- `DEEPSEEK_API_KEY` — required; adapter `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `deepseek` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/deepseek.ts`.
- Transport: `DeepSeek`.
- Credential names (`requiredEnv`): `DEEPSEEK_API_KEY`.
- Credential probe: inherited probe: `GET {baseUrl}/models`.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`).
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.deepseek` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.deepseek` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/deepseek.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
