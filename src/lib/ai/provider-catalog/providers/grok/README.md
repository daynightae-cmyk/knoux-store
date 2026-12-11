# Grok

Grok models addressed through OpenRouter with a dedicated OpenRouter credential; this is not direct xAI access.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `grok` |
| Slug | `grok` |
| Directory | `providers/grok` |
| Category | `GATEWAY` |
| Provider type | Gateway |
| Hosting | `GATEWAY` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | `https://console.x.ai/` |
| Documentation | `https://console.x.ai/` |
| API key console | `https://openrouter.ai/keys` |
| API endpoint | `https://openrouter.ai/api/v1` |

## Environment variables

- `GROK_OPENROUTER_API_KEY` — required; adapter `requiredEnv`; an OpenRouter credential, not an xAI key.

## How KNOUX integrates this provider

- Adapter id: `grok` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/grok.ts`.
- Transport: `OpenRouter`.
- Credential names (`requiredEnv`): `GROK_OPENROUTER_API_KEY`.
- Credential probe: overridden `probePath`: `GET {baseUrl}/key`.
- Model discovery: `GET {baseUrl}/models`, filtered to the `x-ai/`, `xai/` and `grok` id prefixes.
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: `DOCS_URLS.grok` in `src/lib/ai/provider-os/definitions.ts`.
- `docsUrl`: `DOCS_URLS.grok` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.openrouter` in `src/lib/ai/provider-os/definitions.ts` — the credential this adapter requires is an OpenRouter key.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/grok.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
