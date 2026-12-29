# P7 — `/v1/plans` and `/v1/workspace/artifacts` 404: by design, not broken — VERIFIED

The audit probe (`api/api-probe.json`) reported 404 for two endpoints of the
separate `knoux-api` backend service (`E:\KNOUX\06_ASSISTANT\Backend`, Express
+ tsx, was live during the audit and now — `service: knoux-api version 0.1.0`,
health 200). The service is **not part of this repository's source tree**.

Re-verified live on 2026-12-25 with the same dev API key the audit used:

| Probe | Result |
|---|---|
| `GET /v1/marketplace/items` (control) | 200 |
| `GET /v1/plans` | 404 |
| `GET /v1/workspace/artifacts` | 404 |

### Source inspection (the actual product contract)

`Backend/src/index.ts:52,138` mounts the plans router: `apiRouter.use('/plans', plansRouter)`.

`Backend/src/routes/plans.ts` documents and defines:

- `POST /v1/plans` — generate a plan (real LLM) or store explicit nodes
- `GET /v1/plans/:id` — plan + nodes
- `PUT /v1/plans/:id` — edit / reorder while draft
- `POST /v1/plans/:id/approve` — create real agent_tasks

There is **no `GET /v1/plans` list handler** — plans are per-user documents
addressed by id, never listed. The probe's bare `GET /v1/plans` therefore
falls through to Express's default 404. Correct behavior, not a defect.

`Backend/src/routes/workspace.ts` documents and defines:

- `GET /v1/workspace/artifacts/:id` — artifact + current version html/files
- `GET /v1/workspace/artifacts/:id/versions` — version history
- `POST /v1/workspace/artifacts/:id/restore` — restore an old version
- `POST /v1/workspace/artifacts/:id/export` — html/zip download

There is **no bare `GET /v1/workspace/artifacts` list handler** either —
artifacts are addressed by id. Same correct-by-design 404.

### Conclusion

Both 404s are the REST-correct answer for paths the product contract
deliberately does not define. The service is healthy (21/23 audit probes
passed; health/ready/diagnostics 200; auth probes correctly 401). **No code
change required and none made.** The audit script's endpoint list simply
included two collection paths that the API never promised.

Note: `knoux-api` source lives outside this repo (`E:\KNOUX\06_ASSISTANT\Backend`).
Any change to add list endpoints belongs to that project's owner.
