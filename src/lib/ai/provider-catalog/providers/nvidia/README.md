# NVIDIA NIM

NVIDIA NIM inference endpoint whose model listing does not authenticate, so KNOUX proves the credential with a real completion.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `nvidia` |
| Slug | `nvidia` |
| Directory | `providers/nvidia` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | `https://integrate.api.nvidia.com/` |
| Documentation | `https://integrate.api.nvidia.com/` |
| API key console | none documented in this repository |
| API endpoint | `https://integrate.api.nvidia.com/v1` |

## Environment variables

- `NVIDIA_API_KEY` — required; adapter `requiredEnv` with `envMode: any`; either name is accepted.
- `NVIDIA_NIM_API_KEY` — required; adapter `requiredEnv` with `envMode: any`; either name is accepted.

## How KNOUX integrates this provider

- Adapter id: `nvidia` — constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- Adapter source: `src/lib/ai/adapters/nvidia.ts`.
- Transport: `NVIDIA NIM`.
- Credential names (`requiredEnv`): `NVIDIA_API_KEY`, `NVIDIA_NIM_API_KEY`.
- Credential probe: overridden `probe()`: one bounded one-token completion over a rotating probe-model list, because the listing endpoint answers HTTP 200 to any bearer token.
- Model discovery: overridden `discoverModels()`: the credential is proven with a completion first, then `GET {baseUrl}/models` is read.
- Static model identities published by the adapter: 31 (recorded in `models.json`).
- Runtime enablement is decided per request by `providerEnabled(id)` in `src/lib/ai/provider-os/runtime-context.ts`.

## URL provenance

- `officialUrl`: `DOCS_URLS.nvidia` in `src/lib/ai/provider-os/definitions.ts`.
- `docsUrl`: `DOCS_URLS.nvidia` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: none documented in this repository.
- `apiEndpoint`: `NVIDIA_BASE_URL` in `src/lib/ai/adapters/nvidia.ts`.

## Verification

- `verifiedAt`: `2026-12-12`
- Checked on that date against the values already present in this repository (`DOCS_URLS`, the adapter's `baseUrl` and `requiredEnv`). No live provider call was made and no credential was used.
