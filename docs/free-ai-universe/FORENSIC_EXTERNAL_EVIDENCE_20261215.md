# External evidence captured for the 2026-12-15 repository audit

Captured from the connected Vercel and Supabase APIs and public page extraction on 2026-12-15. This note intentionally omits secret values, project identifiers, and private environment values.

## Vercel project context

Source: connected Vercel `get_git_deployment_context` and `get_project` calls, team `vv-f7a2799f`.

- Two Vercel projects are linked to the same GitHub repository `daynightae-cmyk/knoux-store`.
- The project named `knoux-store` uses Next.js, Node `24.x`, and owns `knoux.store`, `www.knoux.store`, and `knoux-store.vercel.app`. `www.knoux.store` redirects to `knoux.store` with status 307.
- The second project is named `knoux-store.` (trailing period). It uses Vercel's `node` framework classification and Node `26.x`, and owns `knoux-store-blush.vercel.app`. The project also has two unverified YarasoolAllah domain entries; they redirect to the `www` hostname.
- The repository's `.vercel/project.json` identifies the primary `knoux-store` project, not the duplicate.
- Both primary public URLs returned matching extracted content for `/build/free-ai-universe`:
  - https://knoux.store/build/free-ai-universe
  - https://knoux-store.vercel.app/build/free-ai-universe
- The extracted page presents the same 16 curated providers, 15 with evidenced free access, 17 classified offers, 17 requiring review, and explicitly says the KNOUX managed runtime identity is unverified. Treat these as current deployed page values, not independently re-verified market facts.
- Extraction from https://knoux-store-blush.vercel.app/build/free-ai-universe returned no content. This alone does not establish the project is unavailable.
- A Vercel deployment-history query using the short SHA `10f8374` and production target returned no rows. `get_project` returned newer `latestDeployment` records with state `READY`, but their `target` was null. Deployment source/target needs a correctly scoped deployment detail query.

## Supabase project context

Source: connected Supabase `list_projects`, `get_project`, `list_tables`, and `list_migrations`.

- The local `.env.local` Supabase URL host does not match any project returned by the connected Supabase account inventory. The value itself is intentionally not recorded here.
- The available active project named `KKNOUX STORE` has RLS enabled across its listed public tables. Its visible public table list includes content, bridge, signal, and growth schemas, but no `knoux_free_*` or `knoux_provider_*` tables.
- The same project's migration history returned through 2026-10-07, while the local repository includes `20261008234936_provider_operating_system.sql` and `20261213120000_free_ai_universe.sql`. This is a schema-deployment mismatch if this is the intended application project.
- A second active Supabase project has a different day/night commerce-oriented schema and is not an apparent target for the KNOuX Store application.
- Looking up the local configured project through the Supabase connector returned a permission error. That proves it is not accessible through this connection; it does not prove the project is deleted or unhealthy.

## Sources

- Public canonical host: https://knoux.store/build/free-ai-universe
- Public Vercel alias of the primary project: https://knoux-store.vercel.app/build/free-ai-universe
- Public alias of the duplicate Vercel project: https://knoux-store-blush.vercel.app/build/free-ai-universe
- Vercel and Supabase records were read through their connected APIs; no deployment/domain/database mutations were performed.


## Vercel verification addendum (read-only, 2026-12-15)

The project and deployment APIs were queried again using project IDs and the exact deployment hostnames supplied by the owner. This addendum supersedes the earlier uncertainty in lines 18 and the earlier duplicate-domain summary where it conflicts with the current project record.

- The primary project (`knoux-store`) is classified `nextjs`, reports Node `24.x`, and owns `knoux.store`, `www.knoux.store`, and `knoux-store.vercel.app` (plus Vercel-generated aliases). Its supplied deployment `knoux-store-b066e4tjl-vv-f7a2799f.vercel.app` is `READY`, target `production`, source `git`, branch `main`, and full commit `10f8374c70353a076fb1016417c1d0cc38b9dee6`.
- The second project (`knoux-store.`) is classified `node`, reports Node `26.x`, and owns only `knoux-store-blush.vercel.app` in the current project record. Its supplied deployment `knoux-store-ce8sqv8gl-vv-f7a2799f.vercel.app` is also `READY`, target `production`, source `git`, branch `main`, and the same full commit. The project API did not return a root directory or custom build/install command, so the configured root directory is still unverified through this connector.
- The second deployment's read-only build log says it cloned the same GitHub repository/commit, ran `vercel build`, ran `npm run build` for package `knoux-bridge@0.1.0`, compiled TypeScript, and used `src/server.ts` as the root entrypoint. It also warns that `node-pty@1.1.0`'s `node-gyp rebuild` install script was not yet approved. The `bridge/README.md` describes Bridge as a local machine service, says it must run on the user's computer rather than a server, and documents local shell/filesystem/git/process access plus terminal WebSockets. The source binds its HTTP + WebSocket server to a configured host/port and explicitly refuses non-loopback plain-HTTP binding. This proves the second project is not simply a duplicate Next.js frontend; it is a separate Bridge-oriented deployment. It does not prove the deployed Bridge is paired, usable, durable, correctly configured for Vercel, or safe to expose. Its current service behavior and `node-pty` runtime capability have not been verified by live authenticated probes.
- Both projects list the same latest integration-branch commit in their current histories as well, confirming the same repository integration triggers builds in both projects. This is a duplicate *build trigger/repository connection* with two different project purposes, not evidence that one project is safe to delete.
- No project setting, deployment, domain, environment variable, or traffic routing was changed. No action is recommended until the owner decides whether Bridge should be self-hosted on a persistent authorized machine or deliberately operated in another runtime with verified HTTP/WebSocket, storage, secrets, and native PTY behavior.
