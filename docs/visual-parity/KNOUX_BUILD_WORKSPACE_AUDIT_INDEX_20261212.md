# KNOUX Build Workspace â€” Current Audit Index

**Current owner directive:** 2026-12-12  
**Use this index before making any Build workspace, OAuth, model-picker, Preview, transition, or Market/Agents artwork changes.**

## Current source of truth

1. [Forensic audit](KNOUX_BUILD_WORKSPACE_FORENSIC_AUDIT_20261212.md) â€” live route results, confirmed OAuth return-path root cause, model-picker placement, responsive geometry, Git/PR/worktree preservation, and implementation acceptance gates.
2. [Visual generation brief](KNOUX_BUILD_WORKSPACE_VISUAL_GENERATION_BRIEF_20261212.md) â€” gold/violet visual language, primary/secondary references, exact artwork scope, and per-image rules.
3. [Asset intake manifest](KNOUX_BUILD_WORKSPACE_ASSET_INTAKE_20261212.json) â€” machine-readable registry IDs, existing assets, missing asset slots, target paths, and SHA-256 references.

## Evidence locations

- Base Preview screenshots: `K:\Knoux Projects\KNOuX Store\refwork\build-experience-audit-20261212\current\`
- Market + Agents Preview screenshots (port 3400): `K:\Knoux Projects\KNOuX Store\refwork\build-experience-audit-20261212\market-agents-3400\`
- Browser evidence manifest: `K:\Knoux Projects\KNOuX Store\refwork\build-experience-audit-20261212\evidence-manifest.json`
- New image intake: `K:\Knoux Projects\KNOuX Store\refwork\build-visual-assets-20261212\incoming\`
- Original Market + Agents screenshots (10 files, read-only): `K:\Knoux Projects\KNOuX Store\refwork\market-agents-shots\`

## Mandatory reading order

1. Read the forensic audit first; it contains the current Git baseline and the confirmed root causes.
2. Read the visual-generation brief before generating or selecting artwork.
3. Read the JSON asset manifest before assigning filenames or copying images.
4. Preserve all older audits and reference originals. Their historical SHA baselines are not current Git authority.
5. Do not write the final execution prompt until the owner-generated images have been received, inspected, hashed, mapped to registry IDs, and added to the authoritative manifest.

## Current implementation status

- OAuth return-path root cause: SOURCE-CONFIRMED; runtime OAuth round-trip test pending.
- Workspace entry and model-picker layout: SOURCE + BROWSER-CONFIRMED; not yet repaired.
- Gold visual direction: DOCUMENTED; not yet propagated to the main workspace.
- Market + Agents: separate Preview on port 3400 serves the routes; Base Preview on port 3000 does not. Registry has 18 templates and 20 agents, but cards still fall back to monograms because 43 artwork slots remain. PR #205 is open with failing browser/dead-code gates.
- Code changes, merges, deployment, and production verification: NOT PERFORMED in this audit.

## Fresh continuation addendum â€” 2026-12-12

Read [KNOUX_BUILD_WORKSPACE_AUDIT_ADDENDUM_20261212.md](KNOUX_BUILD_WORKSPACE_AUDIT_ADDENDUM_20261212.md) after the forensic audit. It records the fresh non-pruning fetch and exact current branch/SHAs, separates Build OAuth sign-in from GitHub project import and Growth Google OAuth, confirms the model picker is disabled during generation and expands in mobile flow, reconciles older protected-arrival decisions with the owner's latest reopened scope, and records live PR/CI status.

Latest verified Base HEAD: `3db6a33814fe95184cb6098e68e40f5f86df4085`  
Latest fetched `origin/main`: `8106aa4d161daaceb6c49d95ef4e87783c184bf4`  
Audit-only: no app source changes, no PR merge, no deployment.

