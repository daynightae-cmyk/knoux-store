-- Grant the service role its own access to KNOuX objects.
--
-- The earlier migrations revoke browser access from `anon` and `authenticated`
-- and rely on the service role for server-side work. On a fresh project the
-- migration role's default privileges do not automatically cover every table
-- created through the Management API, so `service_role` was left without a
-- grant and server-side reads failed with 42501. These grants fix that, and the
-- ALTER DEFAULT PRIVILEGES keeps it fixed for objects created later.
--
-- This widens nothing for a browser: `service_role` is a server-only key.

grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public
  grant all privileges on tables to service_role;
alter default privileges in schema public
  grant all privileges on sequences to service_role;
alter default privileges in schema public
  grant execute on functions to service_role;

comment on schema public is
  'KNOuX public schema. Browser roles are limited by RLS and explicit revokes; service_role holds server-side grants.';