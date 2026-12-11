# AI21 Labs

AI21 Labs endpoint declared in the repository as an OpenAI-compatible vendor config with published model identities; no adapter is registered.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `ai21` |
| Slug | `ai21` |
| Directory | `candidates/ai21` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | `https://studio.ai21.com/` |
| Documentation | `https://studio.ai21.com/` |
| API key console | none documented in this repository |
| API endpoint | `https://api.ai21.com/studio/v1` |

## Environment variables

- `AI21_API_KEY` — required; vendor config `requiredEnv` with `envMode: any`.

## How KNOUX integrates this provider

- No adapter is registered. `ai21` is declared in `VENDOR_CONFIGS` (`src/lib/ai/adapters/vendors.ts`) and is not constructed by `getRegisteredAdapters()`; `vendorAdapters()` is not called anywhere in `src/`.
- Declared transport: `AI21`.
- Credential names declared by the vendor config: `AI21_API_KEY`.
- Declared vendor flags: supportsStreaming `true`, supportsTools `true`, supportsStructuredOutput `true`, supportsVision `false`, envMode `any`.
- Declared probe model: `jamba-mini-1.7`. The base adapter only uses it when `probeStrategy` is `completion`; this vendor config does not set `probeStrategy`.
- Published model identities in the vendor config: 2 (recorded in `models.json`).
- Model discovery: the vendor config publishes a static identity set; an adapter built from it would still call `GET {baseUrl}/models` through the inherited `discoveryPath`.

## URL provenance

- `officialUrl`: `DOCS_URLS.ai21` in `src/lib/ai/provider-os/definitions.ts`.
- `docsUrl`: `DOCS_URLS.ai21` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: none documented in this repository.
- `apiEndpoint`: `baseUrl` in the `VENDOR_CONFIGS` entry in `src/lib/ai/adapters/vendors.ts`.

## Verification

- `verifiedAt`: `null`
- The URLs above are recorded from this repository (`DOCS_URLS`, `VENDOR_CONFIGS`). They have not been checked against the vendor's official documentation, so this entry is not verified.
