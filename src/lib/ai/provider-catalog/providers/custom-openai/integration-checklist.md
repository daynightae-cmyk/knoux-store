# Custom Endpoint — integration checklist

Recorded from this repository on 2026-12-12. Every line states the current status; nothing here is aspirational.

## Requirements

- [x] Adapter registered — `custom-openai` is constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- [x] Credential names declared — `KNOUX_BUILD_LLM_ENDPOINT`, `KNOUX_BUILD_LLM_API_KEY` (adapter `requiredEnv`).
- [ ] Credential present in this environment — not checked. The catalog records variable names only; presence is a runtime fact read by `adapter.isConfigured(env)`.
- [x] Credential probe — inherited probe: `GET {baseUrl}/models`; no Authorization header is sent when `KNOUX_BUILD_LLM_API_KEY` is unset.
- [x] Model discovery — `GET {baseUrl}/models` (inherited `discoveryPath`).
- [ ] Published static model identities — none; `models.json` records an empty list.
- [x] Tests — files in `tests/` that reference the id `custom-openai` as a string literal: `ai-runtime.test.mjs`.

## Current status

`custom-openai` has a canonical adapter. The catalog reports `adapterStatus: REGISTERED`; `integrationState` is `REGISTERED` when `providerEnabled('custom-openai')` is true and `DISABLED` when a runtime context disables it. Connection status, health and live model counts are measured at runtime and are not claimed here.

## Blockers

No blocker is recorded in this repository for this provider. Whether the endpoint answers, and whether a credential is accepted, is measured at runtime.
