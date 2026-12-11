# Anthropic

Vendor API that serves Anthropic Claude models through the Messages API and a models listing endpoint.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `anthropic` |
| Slug | `anthropic` |
| Directory | `providers/anthropic` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://console.anthropic.com/settings/keys` |
| API key console | `https://console.anthropic.com/settings/keys` |
| API endpoint | `https://api.anthropic.com/v1` |

## Environment variables

- `ANTHROPIC_API_KEY` — required; adapter `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `anthropic` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/anthropic.ts`.
- Transport: `Anthropic`.
- Credential names (`requiredEnv`): `ANTHROPIC_API_KEY`.
- Credential probe: overridden `probePath`: `GET {baseUrl}/models?limit=1`.
- Model discovery: overridden `discoveryPath`: `GET {baseUrl}/models?limit=100`.
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.anthropic` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.anthropic` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/anthropic.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
