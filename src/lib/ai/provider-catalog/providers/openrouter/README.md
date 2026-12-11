# OpenRouter

Routing gateway that exposes models from many vendors behind one OpenAI-compatible API.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `openrouter` |
| Slug | `openrouter` |
| Directory | `providers/openrouter` |
| Category | `GATEWAY` |
| Provider type | Gateway |
| Hosting | `GATEWAY` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://openrouter.ai/keys` |
| API key console | `https://openrouter.ai/keys` |
| API endpoint | `https://openrouter.ai/api/v1` |

## Environment variables

- `OPENROUTER_API_KEY` — required; adapter `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `openrouter` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/openrouter.ts`.
- Transport: `OpenRouter`.
- Credential names (`requiredEnv`): `OPENROUTER_API_KEY`.
- Credential probe: overridden `probePath`: `GET {baseUrl}/key`, because the public model catalogue is not an authentication proof.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`), which publishes context length, pricing and supported parameters per model.
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.openrouter` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.openrouter` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/openrouter.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
