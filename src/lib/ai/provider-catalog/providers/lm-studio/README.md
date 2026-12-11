# LM Studio

Local OpenAI-compatible model server addressed at a configurable local base URL.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `lm-studio` |
| Slug | `lm-studio` |
| Directory | `providers/lm-studio` |
| Category | `LOCAL_RUNTIME` |
| Provider type | Local runtime |
| Hosting | `LOCAL` |
| Authentication | `LOCAL_ENDPOINT` |
| Local runtime | yes |

## Official links

| Field | Value |
| --- | --- |
| Official site | `https://lmstudio.ai/` |
| Documentation | `https://lmstudio.ai/` |
| API key console | none documented in this repository |
| API endpoint | `http://localhost:1234/v1` |

## Environment variables

- `LM_STUDIO_BASE_URL` — optional; optional base URL override; the adapter declares an empty `requiredEnv`.
- `LM_API_TOKEN` — optional; optional; read by the adapter but not declared in `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `lm-studio` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/lm-studio.ts`.
- Transport: `LM Studio`.
- Credential names (`requiredEnv`): none declared.
- Credential probe: inherited probe: `GET {baseUrl}/models`; the adapter sends no Authorization header unless `LM_API_TOKEN` is set.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`).
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: `DOCS_URLS.lm-studio` in `src/lib/ai/provider-os/definitions.ts`.
- `docsUrl`: `DOCS_URLS.lm-studio` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: none documented in this repository.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/lm-studio.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
