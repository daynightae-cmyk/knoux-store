# OpenAI — integration checklist

Recorded from this repository on 2026-12-12. Every line states the current status; nothing here is aspirational.

## Requirements

- [x] Adapter registered — `openai` is constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- [x] Credential names declared — `OPENAI_API_KEY` (adapter `requiredEnv`).
- [ ] Credential present in this environment — not checked. The catalog records variable names only; presence is a runtime fact read by `adapter.isConfigured(env)`.
- [x] Credential probe — inherited probe: `GET {baseUrl}/models`.
- [x] Model discovery — `GET {baseUrl}/models` (inherited `discoveryPath`); the adapter classifies each identity by its id.
- [ ] Published static model identities — none; `models.json` records an empty list.
- [x] Tests — files in `tests/` that reference the id `openai` as a string literal: `ai-runtime.test.mjs`, `ambient-director.test.mjs`, `build-generator.test.mjs`, `build-os.test.mjs`, `build-workspace-state.test.mjs`, `engineering-plan.test.mjs`, `provider-connection-label.test.mjs`, `provider-credential-validation.test.mjs`, `provider-os-runtime.test.mjs`, `router-orbit.test.mjs`, `server-generation-cancel.test.mjs`.

## Current status

`openai` has a canonical adapter. The catalog reports `adapterStatus: REGISTERED`; `integrationState` is `REGISTERED` when `providerEnabled('openai')` is true and `DISABLED` when a runtime context disables it. Connection status, health and live model counts are measured at runtime and are not claimed here.

## Blockers

No blocker is recorded in this repository for this provider. Whether the endpoint answers, and whether a credential is accepted, is measured at runtime.
