# OpenRouter — integration checklist

Recorded from this repository on 2026-12-12. Every line states the current status; nothing here is aspirational.

## Requirements

- [x] Adapter registered — `openrouter` is constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- [x] Credential names declared — `OPENROUTER_API_KEY` (adapter `requiredEnv`).
- [ ] Credential present in this environment — not checked. The catalog records variable names only; presence is a runtime fact read by `adapter.isConfigured(env)`.
- [x] Credential probe — overridden `probePath`: `GET {baseUrl}/key`, because the public model catalogue is not an authentication proof.
- [x] Model discovery — `GET {baseUrl}/models` (inherited `discoveryPath`), which publishes context length, pricing and supported parameters per model.
- [ ] Published static model identities — none; `models.json` records an empty list.
- [x] Tests — files in `tests/` that reference the id `openrouter` as a string literal: `ai-runtime.test.mjs`, `provider-os-runtime.test.mjs`.

## Current status

`openrouter` has a canonical adapter. The catalog reports `adapterStatus: REGISTERED`; `integrationState` is `REGISTERED` when `providerEnabled('openrouter')` is true and `DISABLED` when a runtime context disables it. Connection status, health and live model counts are measured at runtime and are not claimed here.

## Blockers

No blocker is recorded in this repository for this provider. Whether the endpoint answers, and whether a credential is accepted, is measured at runtime.
