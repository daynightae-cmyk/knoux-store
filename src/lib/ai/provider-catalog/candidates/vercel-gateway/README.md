# Vercel AI Gateway

Vercel AI Gateway endpoint declared in the repository as an OpenAI-compatible vendor config; no adapter is registered.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `vercel-gateway` |
| Slug | `vercel-gateway` |
| Directory | `candidates/vercel-gateway` |
| Category | `GATEWAY` |
| Provider type | Gateway |
| Hosting | `GATEWAY` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | none documented in this repository |
| Documentation | `https://vercel.com/account/tokens` |
| API key console | `https://vercel.com/account/tokens` |
| API endpoint | `https://ai-gateway.vercel.sh/v1` |

## Environment variables

- `AI_GATEWAY_API_KEY` — required; vendor config `requiredEnv` with `envMode: any`.

## How KNOUX integrates this provider

- No adapter is registered. `vercel-gateway` is declared in `VENDOR_CONFIGS` (`src/lib/ai/adapters/vendors.ts`) and is not constructed by `getRegisteredAdapters()`; `vendorAdapters()` is not called anywhere in `src/`.
- Declared transport: `Vercel AI Gateway`.
- Credential names declared by the vendor config: `AI_GATEWAY_API_KEY`.
- Declared vendor flags: supportsStreaming `true`, supportsTools `true`, supportsStructuredOutput `true`, supportsVision `true`, envMode `any`.
- Declared probe model: none.
- Published model identities in the vendor config: none.
- Model discovery: an adapter built from this config would call `GET {baseUrl}/models` through the inherited `discoveryPath`.

## URL provenance

- `officialUrl`: none documented in this repository.
- `docsUrl`: `DOCS_URLS.vercel-gateway` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: `DOCS_URLS.vercel-gateway` in `src/lib/ai/provider-os/definitions.ts`.
- `apiEndpoint`: `baseUrl` in the `VENDOR_CONFIGS` entry in `src/lib/ai/adapters/vendors.ts`.

## Verification

- `verifiedAt`: `null`
- The URLs above are recorded from this repository (`DOCS_URLS`, `VENDOR_CONFIGS`). They have not been checked against the vendor's official documentation, so this entry is not verified.
