# KNOUX GitHub Actions runner policy

**Required runner:** `namespace-profile-knoux-`

All executable jobs in `.github/workflows/*.yml` and `.github/workflows/*.yaml` must target this Namespace profile.

## Create a workflow

Start from [`namespace-workflow-template.yml`](./namespace-workflow-template.yml), or use this in every job:

```yaml
jobs:
  example:
    runs-on: namespace-profile-knoux-
    steps:
      - uses: actions/checkout@v4
      - run: echo "Runs on Namespace"
```

## Enforcement

The existing `Verification` workflow runs `node scripts/ci/check-namespace-runners.mjs` as part of its required `verify` job. On pull requests, the guard scans every workflow file and fails the required verification check if a job declares another runner.

Jobs that call a reusable workflow with `uses:` do not select a runner in the caller; the reusable workflow that contains the executable jobs must obey this policy.

## Platform limitation

GitHub selects a runner separately for each job through `jobs.<job_id>.runs-on`. There is no repository-wide GitHub Actions setting that silently rewrites this field for every future workflow. This repository therefore provides a copy-ready template and a required CI policy check. A workflow authored with another runner is blocked from passing verification until corrected; the guard does not silently rewrite a contributor's workflow.
