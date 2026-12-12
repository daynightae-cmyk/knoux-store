# OpenCode Console V2 — integration checklist

Recorded from this repository on 2026-12-12. Every line states the current status; nothing here is aspirational.

## Requirements

- [x] Adapter registered — `opencode-console-v2` is constructed in `getRegisteredAdapters()` (`src/lib/ai/registry.ts`).
- [x] Credential names declared — `OPENCODE_CONSOLE_TOKEN` (adapter `requiredEnv`).
- [ ] Credential present in this environment — not checked. The catalog records variable names only; presence is a runtime fact read by `adapter.isConfigured(env)`.
- [x] Credential probe — overridden `probe()`: reads the Console catalogue `https://opencode.ai/inference/openai/v1/models`, which answers 401 to a token it does not accept.
- [x] Model discovery — overridden `discoverModels()`: reads the live Console catalogue and the workspace access map `https://opencode.ai/console/api/v2/config`; a model is build-eligible only when it is published as chat and not disabled by the workspace.
- [ ] Published static model identities — none; `models.json` records an empty list.
- [x] Tests — files in `tests/` that reference the id `opencode-console-v2` as a string literal: `ai-runtime.test.mjs`, `opencode-console-v2.test.mjs`, `provider-credential-validation.test.mjs`, `runtime-readiness.test.mjs`, `server-generation-cancel.test.mjs`.

## Current status

`opencode-console-v2` has a canonical adapter. The catalog reports `adapterStatus: REGISTERED`; `integrationState` is `REGISTERED` when `providerEnabled('opencode-console-v2')` is true and `DISABLED` when a runtime context disables it. Connection status, health and live model counts are measured at runtime and are not claimed here.

## Blockers

No blocker is recorded in this repository for this provider. Whether the endpoint answers, and whether a credential is accepted, is measured at runtime.
