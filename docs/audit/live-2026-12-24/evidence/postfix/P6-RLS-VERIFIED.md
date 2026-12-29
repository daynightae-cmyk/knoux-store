# P6 — RLS scan: the 6 flagged names are scanner false positives — VERIFIED

Scanner: `docs/audit/live-2026-12-24/rls/rls_scan.mjs` (regex over
`supabase/migrations/*.sql`). It reported 6 "tables without RLS":
`delete`, `table`, `cannot`, `above`, `knoux_growth_private`, `storage`.

Verification method: re-ran the scanner's exact regexes and printed the
surrounding SQL context for every flagged capture
(`scripts/rls-verify.mjs`, untracked per repo ignore policy; context
quoted below). No migration was changed. **No RLS was created or
removed.**

| Flagged name | Actual source | Real table protected? |
|---|---|---|
| `delete` | The policy-name capture `[^"']+` spans across statements until an `on delete` (e.g. `references ... on delete cascade` / `for delete to ...`) inside the same policy block of `knoux_build_bridges`, `knoux_bridge_enrollments`, `knoux_bridge_sessions`, `knoux_bridge_jobs`, `knoux_growth_media_assets` | Yes — those real tables enable RLS and carry owner policies |
| `table` | Same cross-statement policy capture ending at an `on` inside `...knoux_growth_oauth_states` / `knoux_growth_ai_threads` policy blocks | Yes — both real tables have owner `create policy ... for all to authenticated` |
| `cannot` | SQL comment: `-- CHECK in CREATE TABLE cannot name a column that does not exist yet` (`20261005090000_knoux_growth_v1.sql:223`) and `-- CHECK in CREATE TABLE cannot reference a column ...` (`20261005091000_knoux_growth_v2.sql:84`) | n/a — comment text, not a table |
| `above` | SQL comment: `-- On a fresh apply the column is already present from the CREATE TABLE above.` (growth v1:251, v2:96) | n/a — comment text |
| `knoux_growth_private` | Schema-qualified table `knoux_growth_private.secret_owners` (`20261007110000_knoux_growth_durable_oauth.sql`). The scanner regex only understands the `public.` prefix, so it captures the SCHEMA name and then fails to match its RLS statement | **Yes — RLS IS enabled**: line 22 `alter table knoux_growth_private.secret_owners enable row level security;` plus line 23 `revoke all on table ... from public, anon, authenticated` and line 14 schema-wide revoke. Service-role-only by design; the regex cannot see schema-qualified `alter table` RLS |
| `storage` | `create policy growth_media_member_read on storage.objects` (`20261016090000_knoux_growth_media_assets.sql`) — Supabase storage bucket policy for the `growth-media` bucket. Not a project table; `storage.objects` RLS is Supabase-managed and the documented way to gate buckets | n/a — Supabase system catalog |

Conclusion: **0 unprotected data tables.** Every real data table created by
the migrations either enables RLS in a later migration or is a deliberate
service-role-only private schema. The scan's `delete/table/cannot/above`
entries are regex artifacts (comments, `on delete` clauses, cross-statement
policy-name capture); `knoux_growth_private` is protected twice over
(RLS + grants); `storage` is the standard Supabase storage pattern.

Probe run: `node docs/audit/live-2026-12-24/scripts/rls-verify.mjs`
(untracked, ignored by `scripts/` gitignore rule) — output archived in
this document above.
