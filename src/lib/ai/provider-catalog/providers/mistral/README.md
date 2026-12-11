# Mistral

Vendor API that serves Mistral models and publishes per-model capabilities in its models listing.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `mistral` |
| Slug | `mistral` |
| Directory | `providers/mistral` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://console.mistral.ai/api-keys` |
| API key console | `https://console.mistral.ai/api-keys` |
| API endpoint | `https://api.mistral.ai/v1` |

## Environment variables

- `MISTRAL_API_KEY` — required; adapter `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `mistral` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/mistral.ts`.
- Transport: `Mistral`.
- Credential names (`requiredEnv`): `MISTRAL_API_KEY`.
- Credential probe: inherited probe: `GET {baseUrl}/models`.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`); per-model capabilities are read from the listing.
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.mistral` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.mistral` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/mistral.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
