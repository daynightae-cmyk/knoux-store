# Zhipu GLM

Zhipu GLM endpoint declared in the repository as an OpenAI-compatible vendor config; no adapter is registered.

## Identity

| Field | Value |
| --- | --- |
| Provider id | `zhipu` |
| Slug | `zhipu` |
| Directory | `candidates/zhipu` |
| Category | `INTELLIGENCE` |
| Provider type | Intelligence provider |
| Hosting | `CLOUD` |
| Authentication | `API_KEY` |
| Local runtime | no |

## Official links

| Field | Value |
| --- | --- |
| Official site | `https://open.bigmodel.cn/` |
| Documentation | `https://open.bigmodel.cn/` |
| API key console | none documented in this repository |
| API endpoint | `https://open.bigmodel.cn/api/paas/v4` |

## Environment variables

- `ZHIPU_API_KEY` — required; vendor config `requiredEnv` with `envMode: any`; either name is accepted.
- `ZHIPUAI_API_KEY` — required; vendor config `requiredEnv` with `envMode: any`; either name is accepted.

## How KNOUX integrates this provider

- No adapter is registered. `zhipu` is declared in `VENDOR_CONFIGS` (`src/lib/ai/adapters/vendors.ts`) and is not constructed by `getRegisteredAdapters()`; `vendorAdapters()` is not called anywhere in `src/`.
- Declared transport: `Zhipu`.
- Credential names declared by the vendor config: `ZHIPU_API_KEY`, `ZHIPUAI_API_KEY`.
- Declared vendor flags: supportsStreaming `true`, supportsTools `true`, supportsStructuredOutput `true`, supportsVision `false`, envMode `any`.
- Declared probe model: none.
- Published model identities in the vendor config: none.
- Model discovery: an adapter built from this config would call `GET {baseUrl}/models` through the inherited `discoveryPath`.

## URL provenance

- `officialUrl`: `DOCS_URLS.zhipu` in `src/lib/ai/provider-os/definitions.ts`.
- `docsUrl`: `DOCS_URLS.zhipu` in `src/lib/ai/provider-os/definitions.ts`.
- `keysUrl`: none documented in this repository.
- `apiEndpoint`: `baseUrl` in the `VENDOR_CONFIGS` entry in `src/lib/ai/adapters/vendors.ts`.

## Verification

- `verifiedAt`: `null`
- The URLs above are recorded from this repository (`DOCS_URLS`, `VENDOR_CONFIGS`). They have not been checked against the vendor's official documentation, so this entry is not verified.
