# Local runtimes

Two catalog entries are local model servers rather than hosted vendor APIs: `ollama` and `lm-studio`. Both are registered adapters in `src/lib/ai/registry.ts`, both speak the OpenAI chat-completions dialect through `src/lib/ai/adapters/base.ts`, and both declare an empty `requiredEnv`, so no credential is required to address them.

## Ollama

- Adapter: `src/lib/ai/adapters/ollama.ts` (`OllamaAdapter`, id `ollama`, transport `Ollama`).
- Declared base URL: `http://localhost:11434/v1` (OpenAI-compatible mode).
- Base URL override: `OLLAMA_BASE_URL`. The adapter reads it at construction time and strips a trailing slash; `baseUrl(env)` in the base adapter also reads `OLLAMA_BASE_URL` from the request environment for id `ollama`.
- Optional credential: `OLLAMA_API_KEY`. `getApiKey` returns it when set and otherwise returns the sentinel `ollama`, which `buildHeaders` refuses to send as a bearer token.
- `isConfigured(env)` always returns `true`; the real test is whether the endpoint answers.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`).
- Requests go through `safeEndpointFetch` (base adapter `transportFetch` includes `ollama`), not plain `fetch`.

## LM Studio

- Adapter: `src/lib/ai/adapters/lm-studio.ts` (`LMStudioAdapter`, id `lm-studio`, transport `LM Studio`).
- Declared base URL: `http://localhost:1234/v1`.
- Base URL override: `LM_STUDIO_BASE_URL`, read at construction time with a trailing slash stripped; the base adapter's `baseUrl(env)` reads the same variable from the request environment for id `lm-studio`.
- Optional credential: `LM_API_TOKEN`. `getApiKey` returns it when set and otherwise returns the sentinel `lm-studio`, which `buildHeaders` refuses to send.
- `isConfigured(env)` always returns `true`.
- Model discovery: `GET {baseUrl}/models` (inherited `discoveryPath`).
- Requests go through `safeEndpointFetch`.

## How the base URLs are configured

`OpenAICompatibleAdapter.baseUrl(env)` in `src/lib/ai/adapters/base.ts` resolves the endpoint per request:

```ts
const variable = this.id === "custom-openai" ? "KNOUX_BUILD_LLM_ENDPOINT"
  : this.id === "ollama" ? "OLLAMA_BASE_URL"
  : this.id === "lm-studio" ? "LM_STUDIO_BASE_URL"
  : null;
return (variable ? env[variable]?.trim().replace(/\/$/, "") : null) || this.config.baseUrl;
```

`src/lib/ai/provider-os/definitions.ts` exposes the same mapping through `endpointVariable(providerId)`, which returns `OLLAMA_BASE_URL` for `ollama` and `LM_STUDIO_BASE_URL` for `lm-studio`.

The catalog records the declared default (`apiEndpoint` in `manifest.json`); `index.ts` prefers the base URL the registered adapter actually carries in its config, so an override present in `process.env` at adapter construction is reflected there. A per-request override supplied through the runtime context environment is not visible to the catalog, because the base adapter's `baseUrl(env)` is protected and requires an env object.

## Declared capabilities

Both adapters declare `supportsStreaming: true`, `supportsTools: true`, `supportsStructuredOutput: true` and `supportsVision: false` in their config. These are adapter declarations, not measurements: per-model behaviour on a local server depends on the model that is loaded.
