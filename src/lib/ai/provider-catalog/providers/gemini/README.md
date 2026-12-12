# Google Gemini

Google Generative Language API; KNOUX calls its generateContent and models endpoints.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `gemini` |
| Slug | `gemini` |
| Directory | `providers/gemini` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://makersuite.google.com/app/apikey` |
| API key console | `https://makersuite.google.com/app/apikey` |
| API endpoint | `https://generativelanguage.googleapis.com/v1beta` |

## Environment variables

- `GEMINI_API_KEY` — required; adapter `requiredEnv`; either name is accepted.
- `GOOGLE_GENERATIVE_AI_API_KEY` — required; adapter `requiredEnv`; either name is accepted.

## How KNOUX integrates this provider

- Adapter id: `gemini` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/gemini.ts`.
- Transport: `Google Gemini`.
- Credential names (`requiredEnv`): `GEMINI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`.
- Credential probe: overridden `probePath`: `GET {baseUrl}/models?pageSize=1`.
- Model discovery: overridden `discoverModels()`: `GET {baseUrl}/models?pageSize=100`, keeping only identities whose `supportedGenerationMethods` include `generateContent` or `streamGenerateContent`.
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.gemini` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.gemini` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/gemini.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
