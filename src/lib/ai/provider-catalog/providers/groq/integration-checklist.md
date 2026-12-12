# Groq — integration checklist

Recorded from this repository on 2026-12-12. Every line states the current status; nothing here is aspirational.

## Requirements

- [x] Adapter registered — `groq` is constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- [x] Credential names declared — `GROQ_API_KEY` (adapter `requiredEnv`).
- [ ] Credential present in this environment — not checked. The catalog records variable names only; presence is a runtime fact read by `adapter.isConfigured(env)`.
- [x] Credential probe — inherited probe: `GET {baseUrl}/models`.
- [x] Model discovery — `GET {baseUrl}/models` (inherited `discoveryPath`); transcription and speech identities are marked non-text.
- [ ] Published static model identities — none; `models.json` records an empty list.
- [x] Tests — files in `tests/` that reference the id `groq` as a string literal: `ai-runtime.test.mjs`, `build-generator.test.mjs`, `engineering-plan.test.mjs`, `generation-lifecycle.test.mjs`, `provider-os-runtime.test.mjs`, `provider-os-security.test.mjs`, `server-generation-cancel.test.mjs`.

## Current status

`groq` has a canonical adapter. The catalog reports `adapterStatus: REGISTERED`; `integrationState` is `REGISTERED` when `providerEnabled('groq')` is true and `DISABLED` when a runtime context disables it. Connection status, health and live model counts are measured at runtime and are not claimed here.

## Blockers

No blocker is recorded in this repository for this provider. Whether the endpoint answers, and whether a credential is accepted, is measured at runtime.
