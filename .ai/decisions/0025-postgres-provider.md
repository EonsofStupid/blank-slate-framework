<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0025: A Postgres provider for dbAdapter; every table is prefixed `cl_` (ADR-ADAPTER-003)

Date: 2026-12-20
Status: accepted, by the owner's build brief of 2026-12-20

## Decision

- `dbAdapter` gains the provider `postgres`, on the `postgres` driver (4.3.0, moved from development to runtime dependencies). The provider is chosen by configuration: `DB_PROVIDER`, read in `src/lib/db.server.ts`; unset, it is `memory`.
- It reads `DATABASE_URL`, and `DATABASE_SCHEMA` when the tables are not in `public`. The driver is loaded on the first statement, so a host that never picks the provider never runs it.
- Every collection lives in one table, `cl_records` (collection, id, data as JSON, an insertion counter). Every table this app owns is prefixed `cl_`, the migrations table `cl_migrations` included.
- Self-hosted migrations are plain SQL in `deploy/postgres/migrations/`, applied by `deploy/postgres/migrate.sh` through `psql`. Lovable's `supabase/` folder and `src/integrations/supabase/` are left as they are.
- The contract gains `ping()`, which resolves false instead of rejecting. A record holds JSON values only.
- The contract suite runs against the provider on an in-process Postgres (`@electric-sql/pglite` 0.6.3, a development dependency used only by tests) built from the real migration files, so it runs wherever the gate runs. The same suite runs through the real driver when `TEST_DATABASE_URL` names a server, and shows as skipped when it does not.
- `drizzle-orm` and `drizzle-kit` are not used by this provider.

## Why

The contract is five operations on records with an id, so one table serves every collection and a new collection needs no migration. A stand-in engine keeps "every provider passes the suite" true on a machine with no server.

## What it costs

- The stand-in proves the SQL, not the driver. The driver is proven only where a server is named.
- One table for everything has no per-collection index beyond the insertion order.

## Checks

`src/test/adapters/adapters.test.ts`, `src/test/adapters/postgres.test.ts`, `src/test/governance/self-hosted.test.ts` ("every table is prefixed cl_").

## Supersedes

"No Supabase provider exists yet" as the only provider note in [the adapters spec](../specs/adapters.md); the memory provider stays the default.
