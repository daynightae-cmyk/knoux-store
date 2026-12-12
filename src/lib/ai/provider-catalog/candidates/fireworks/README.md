# Fireworks AI

Fireworks AI endpoint declared in the repository as an OpenAI-compatible vendor config; no adapter is registered.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `fireworks` |
| Slug | `fireworks` |
| Directory | `candidates/fireworks` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://fireworks.ai/account/api-keys` |
| API key console | `https://fireworks.ai/account/api-keys` |
| API endpoint | `https://api.fireworks.ai/inference/v1` |

## Environment variables

- `FIREWORKS_API_KEY` — required; vendor config `requiredEnv` with `envMode: any`.

## How KNOUX integrates this provider

- No adapter is registered. `fireworks` is declared in `VENDOR_CONFIGS` (`src/lib/ai/adapters/vendors.ts`) and is not constructed by `getRegisteredAdapters()`; `vendorAdapters()` is not called anywhere in `src/`.
- Declared transport: `Fireworks AI`.
- Credential names declared by the vendor config: `FIREWORKS_API_KEY`.
- Declared vendor flags: supportsStreaming `true`, supportsTools `true`, supportsStructuredOutput `true`, supportsVision `false`, envMode `any`.
- Declared probe model: none.
- Published model identities in the vendor config: none.
- Model discovery: an adapter built from this config would call `GET {baseUrl}/models` through the inherited `discoveryPath`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.fireworks` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.fireworks` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in the `VENDOR_CONFIGS` entry in `src/lib/ai/adapters/vendors.ts`.

## Verification

- `verifiedAt`: `null`
- The URLs above are recorded from this repository (`DOCS_URLS`, `VENDOR_CONFIGS`). They have not been checked against the vendor's official documentation, so this entry is not verified.
