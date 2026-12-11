# GitHub Models — integration checklist

Recorded from this repository on 2026-12-12. Every line states the current status; nothing here is aspirational.

## Requirements

- [ ] Adapter registered — `github-models` is declared in `VENDOR_CONFIGS` (`src/lib/ai/adapters/vendors.ts`) and is not part of `getRegisteredAdapters()`.
- [x] Credential names declared — `GITHUB_MODELS_TOKEN`, `GITHUB_TOKEN` (vendor config `requiredEnv`).
- [ ] Credential present in this environment — not checked. The catalog records variable names only; presence is a runtime fact read by `adapter.isConfigured(env)`.
- [ ] Credential probe — no adapter is registered, so nothing probes this credential at runtime.
- [ ] Model discovery — no adapter is registered, so no discovery runs.
- [x] Published static model identities — 3 (recorded in `models.json`).
- [ ] Tests — no file in `tests/` references the id `github-models` as a string literal.

## Current status

`github-models` is prepared but not integrated. The catalog reports `adapterStatus: NOT_REGISTERED`, `integrationState: PREPARED` and `verifiedAt: null`. No capability, model count or connection claim is made.

## Blockers

No adapter is registered in `src/lib/ai/registry.ts`, so this vendor cannot be probed, discovered or used. Integration requires an adapter, and the endpoint and credential must be verified against official documentation; `verifiedAt` stays `null` until then.
