# QwenCloud

Alibaba Model Studio (DashScope) OpenAI-compatible endpoint used to address Qwen models.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `qwen` |
| Slug | `qwen` |
| Directory | `providers/qwen` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | `https://dashscope.aliyun.com/` |
| Documentation | `https://dashscope.aliyun.com/` |
| API key console | none documented in this repository |
| API endpoint | `https://dashscope.aliyuncs.com/compatible-mode/v1` |

## Environment variables

- `DASHSCOPE_API_KEY` — required; adapter `requiredEnv`.
- `DASHSCOPE_BASE_URL` — optional; optional override read at adapter construction; not part of `requiredEnv`.

## How KNOUX integrates this provider

- Adapter id: `qwen` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/qwen.ts`.
- Transport: `Alibaba Model Studio`.
- Credential names (`requiredEnv`): `DASHSCOPE_API_KEY`.
- Credential probe: inherited probe: `GET {baseUrl}/models`.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`).
- Static model identities published by the adapter: 0 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: `DOCS_URLS.qwen` in `src/lib/ai/provider-os/definitions.ts`.
- `docsUrl`: `DOCS_URLS.qwen` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: none documented in this repository.
- `apiEndpoint`: `baseUrl` in `src/lib/ai/adapters/qwen.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
