# DeepInfra

DeepInfra endpoint declared in the repository as an OpenAI-compatible vendor config; no adapter is registered.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `deepinfra` |
| Slug | `deepinfra` |
| Directory | `candidates/deepinfra` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://deepinfra.com/dash/api_keys` |
| API key console | `https://deepinfra.com/dash/api_keys` |
| API endpoint | `https://api.deepinfra.com/v1/openai` |

## Environment variables

- `DEEPINFRA_API_KEY` — required; vendor config `requiredEnv` with `envMode: any`.

## How KNOUX integrates this provider

- No adapter is registered. `deepinfra` is declared in `VENDOR_CONFIGS` (`src/lib/ai/adapters/vendors.ts`) and is not constructed by `getRegisteredAdapters()`; `vendorAdapters()` is not called anywhere in `src/`.
- Declared transport: `DeepInfra`.
- Credential names declared by the vendor config: `DEEPINFRA_API_KEY`.
- Declared vendor flags: supportsStreaming `true`, supportsTools `true`, supportsStructuredOutput `true`, supportsVision `false`, envMode `any`.
- Declared probe model: none.
- Published model identities in the vendor config: none.
- Model discovery: an adapter built from this config would call `GET {baseUrl}/models` through the inherited `discoveryPath`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.deepinfra` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.deepinfra` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in the `VENDOR_CONFIGS` entry in `src/lib/ai/adapters/vendors.ts`.

## Verification

- `verifiedAt`: `null`
- The URLs above are recorded from this repository (`DOCS_URLS`, `VENDOR_CONFIGS`). They have not been checked against the vendor's official documentation, so this entry is not verified.
