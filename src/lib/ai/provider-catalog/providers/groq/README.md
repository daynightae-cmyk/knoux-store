# Groq

Vendor API that serves models on Groq's inference endpoint, addressed through an OpenAI-compatible adapter.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `groq` |
| Slug | `groq` |
| Directory | `providers/groq` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://console.groq.com/docs/models` |
| API key console | `https://console.groq.com/keys` |
| API endpoint | `https://api.groq.com/openai/v1` |

## Environment variables

- `GROQ_API_KEY` — required; adapter `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `groq` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/groq.ts`.
- Transport: `Groq`.
- Credential names (`requiredEnv`): `GROQ_API_KEY`.
- Credential probe: inherited probe: `GET {baseUrl}/models`.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`); transcription and speech identities are marked non-text.
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: comment in `src/lib/ai/adapters/groq.ts`.
- `keysUrl`: `DOCS_URLS.groq` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/groq.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
