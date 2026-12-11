# Ollama

Local model server that KNOUX addresses through its OpenAI-compatible endpoint.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `ollama` |
| Slug | `ollama` |
| Directory | `providers/ollama` |
| Category | `LOCAL_RUNTIME` |
| Provider type | Local runtime |
| Hosting | `LOCAL` |
| Authentication | `LOCAL_ENDPOINT` |
| Local runtime | yes |

## Official links

| Field | Value |
| --- | --- |
| Official site | `https://ollama.com/` |
| Documentation | `https://ollama.com/` |
| API key console | none documented in this repository |
| API endpoint | `http://localhost:11434/v1` |

## Environment variables

- `OLLAMA_BASE_URL` — optional; optional base URL override; the adapter declares an empty `requiredEnv`.
- `OLLAMA_API_KEY` — optional; optional; read by the adapter but not declared in `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `ollama` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/ollama.ts`.
- Transport: `Ollama`.
- Credential names (`requiredEnv`): none declared.
- Credential probe: inherited probe: `GET {baseUrl}/models`; the adapter sends no Authorization header unless `OLLAMA_API_KEY` is set.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`).
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: `DOCS_URLS.ollama` in `src/lib/ai/provider-os/definitions.ts`.
- `docsUrl`: `DOCS_URLS.ollama` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: none documented in this repository.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/ollama.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
