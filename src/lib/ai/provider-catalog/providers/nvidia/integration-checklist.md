# NVIDIA NIM — integration checklist

Recorded from this repository on 2026-12-12. Every line states the current status; nothing here is aspirational.

## Requirements

- [x] Adapter registered — `nvidia` is constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- [x] Credential names declared — `NVIDIA_API_KEY`, `NVIDIA_NIM_API_KEY` (adapter `requiredEnv`).
- [ ] Credential present in this environment — not checked. The catalog records variable names only; presence is a runtime fact read by `adapter.isConfigured(env)`.
- [x] Credential probe — overridden `probe()`: one bounded one-token completion over a rotating probe-model list, because the listing endpoint answers HTTP 200 to any bearer token.
- [x] Model discovery — overridden `discoverModels()`: the credential is proven with a completion first, then `GET {baseUrl}/models` is read.
- [x] Published static model identities — 31 (recorded in `models.json`).
- [x] Tests — files in `tests/` that reference the id `nvidia` as a string literal: `ai-runtime.test.mjs`, `nvidia-nim.test.mjs`, `router-orbit.test.mjs`.

## Current status

`nvidia` has a canonical adapter. The catalog reports `adapterStatus: REGISTERED`; `integrationState` is `REGISTERED` when `providerEnabled('nvidia')` is true and `DISABLED` when a runtime context disables it. Connection status, health and live model counts are measured at runtime and are not claimed here.

## Blockers

No blocker is recorded in this repository for this provider. Whether the endpoint answers, and whether a credential is accepted, is measured at runtime.
