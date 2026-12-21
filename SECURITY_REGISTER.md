# SECURITY_REGISTER — findings/notes (no secrets printed)

- No secrets committed; token values never printed (only masked scopes from `gh auth status`).
- `gh` token scopes: admin:enterprise, admin:gpg_key, admin:org, admin:org_hook, admin:public_key, admin:repo_hook, admin:ssh_signing_key, audit_log, codespace, copilot, delete_repo, gist, project, repo, user, workflow, write:discussion, write:network_configurations, write:packages — broad admin scopes exist on the operator machine; no action taken (owner-owned credential; rotation is owner's call).
- GitHub protection: ruleset `protect-main` left untouched (read-only API calls). No admin bypass used. No force push.
- PR #224 non-required check `CodeQL` (6s) still fails on 673cbab — NOT in required contexts; `CodeQL static analysis` required check passed. To review in PR reconciliation (CodeQL init/analyze version alignment #212/#213).
- SonarCloud PR #224 gate passed on 673cbab (quality gate pass ≠ zero new issues). Re-verify on candidate SHA.
- Dependency PRs #219/#212/#213/#215 untouched (open) — to reconcile after main merge.
- No auth/RLS/API policy changes made in this pass.
