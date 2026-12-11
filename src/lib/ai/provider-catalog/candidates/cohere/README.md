# Cohere

Cohere endpoint declared in the repository as an OpenAI-compatible vendor config with published model identities; no adapter is registered.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `cohere` |
| Slug | `cohere` |
| Directory | `candidates/cohere` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://dashboard.cohere.ai/api-keys` |
| API key console | `https://dashboard.cohere.ai/api-keys` |
| API endpoint | `https://api.cohere.ai/compatibility/v1` |

## Environment variables

- `COHERE_API_KEY` — required; vendor config `requiredEnv` with `envMode: any`.

## How KNOUX integrates this provider

- No adapter is registered. `cohere` is declared in `VENDOR_CONFIGS` (`src/lib/ai/adapters/vendors.ts`) and is not constructed by `getRegisteredAdapters()`; `vendorAdapters()` is not called anywhere in `src/`.
- Declared transport: `Cohere`.
- Credential names declared by the vendor config: `COHERE_API_KEY`.
- Declared vendor flags: supportsStreaming `true`, supportsTools `true`, supportsStructuredOutput `true`, supportsVision `false`, envMode `any`.
- Declared probe model: `command-a-03-2025`. The base adapter only uses it when `probeStrategy` is `completion`; this vendor config does not set `probeStrategy`.
- Published model identities in the vendor config: 3 (recorded in `models.json`).
- Model discovery: the vendor config publishes a static identity set; an adapter built from it would still call `GET {baseUrl}/models` through the inherited `discoveryPath`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.cohere` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.cohere` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in the `VENDOR_CONFIGS` entry in `src/lib/ai/adapters/vendors.ts`.

## Verification

- `verifiedAt`: `null`
- The URLs above are recorded from this repository (`DOCS_URLS`, `VENDOR_CONFIGS`). They have not been checked against the vendor's official documentation, so this entry is not verified.
