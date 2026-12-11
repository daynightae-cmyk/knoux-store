# OpenCode Console V2

OpenCode Console V2 inference endpoint whose live catalogue and workspace access map gate every request.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `opencode-console-v2` |
| Slug | `opencode-console-v2` |
| Directory | `providers/opencode-console-v2` |
| Category | `GATEWAY` |
| Provider type | Gateway |
| Hosting | `GATEWAY` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | `https://opencode.ai/console` |
| Documentation | `https://dev.opencode.ai/v2/docs/console/api` |
| API key console | none documented in this repository |
| API endpoint | `https://opencode.ai/inference/openai/v1` |

## Environment variables

- `OPENCODE_CONSOLE_TOKEN` — required; adapter `requiredEnv`; the adapter only accepts a token that starts with `oc_sk_`.

## How KNOUX integrates this provider

- Adapter id: `opencode-console-v2` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/opencode-console-v2.ts`.
- Transport: `OpenCode Console V2`.
- Credential names (`requiredEnv`): `OPENCODE_CONSOLE_TOKEN`.
- Credential probe: overridden `probe()`: reads the Console catalogue `https://opencode.ai/inference/openai/v1/models`, which answers 401 to a token it does not accept.
- Model discovery: overridden `discoverModels()`: reads the live Console catalogue and the workspace access map `https://opencode.ai/console/api/v2/config`; a model is build-eligible only when it is published as chat and not disabled by the workspace.
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: `DOCS_URLS.opencode-console-v2` in `src/lib/ai/provider-os/definitions.ts`.
- `docsUrl`: comment in `src/lib/ai/adapters/opencode-console-v2.ts`.
- `keysUrl`: none documented in this repository.
- `apiEndpoint`: `CHAT_BASE` in `src/lib/ai/adapters/opencode-console-v2.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
