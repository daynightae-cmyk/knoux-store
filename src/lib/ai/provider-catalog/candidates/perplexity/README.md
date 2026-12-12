# Perplexity

Perplexity API declared in the repository as an OpenAI-compatible vendor config with published model identities; no adapter is registered.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `perplexity` |
| Slug | `perplexity` |
| Directory | `candidates/perplexity` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://www.perplexity.ai/settings/api` |
| API key console | `https://www.perplexity.ai/settings/api` |
| API endpoint | `https://api.perplexity.ai` |

## Environment variables

- `PERPLEXITY_API_KEY` — required; vendor config `requiredEnv` with `envMode: any`.

## How KNOUX integrates this provider

- No adapter is registered. `perplexity` is declared in `VENDOR_CONFIGS` (`src/lib/ai/adapters/vendors.ts`) and is not constructed by `getRegisteredAdapters()`; `vendorAdapters()` is not called anywhere in `src/`.
- Declared transport: `Perplexity`.
- Credential names declared by the vendor config: `PERPLEXITY_API_KEY`.
- Declared vendor flags: supportsStreaming `true`, supportsTools `false`, supportsStructuredOutput `false`, supportsVision `false`, envMode `any`.
- Declared probe model: `sonar`. The base adapter only uses it when `probeStrategy` is `completion`; this vendor config does not set `probeStrategy`.
- Published model identities in the vendor config: 3 (recorded in `models.json`).
- Model discovery: the vendor config publishes a static identity set; an adapter built from it would still call `GET {baseUrl}/models` through the inherited `discoveryPath`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.perplexity` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.perplexity` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in the `VENDOR_CONFIGS` entry in `src/lib/ai/adapters/vendors.ts`.

## Verification

- `verifiedAt`: `null`
- The URLs above are recorded from this repository (`DOCS_URLS`, `VENDOR_CONFIGS`). They have not been checked against the vendor's official documentation, so this entry is not verified.
