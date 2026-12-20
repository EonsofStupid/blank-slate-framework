<!-- kind: spec | parent: ../MAP.md | owner: project | status: partial -->

# Self-hosting: stages, the Node server and Postgres

How the app runs on a server you own, beside Lovable's hosting. Decisions: [0023](../decisions/0023-stages.md), [0025](../decisions/0025-postgres-provider.md), [0026](../decisions/0026-self-hosted-node-server.md). The step-by-step is in [the deploy folder](../../deploy/README.md).

## Stages

One setting, `VITE_APP_STAGE`, read only in [`src/lib/stage.ts`](../../src/lib/stage.ts).

| Stage         | When                                | Developer screens (`/dev`) |
| ------------- | ----------------------------------- | -------------------------- |
| `development` | the dev server, when nothing is set | on                         |
| `staging`     | a build made with the setting       | on                         |
| `production`  | a build, when nothing is set        | off: not-found             |

The setting is read when the app is built. To change the stage, change the setting and build again. A value that is not a stage throws.

## Two builds

| Script                 | Target                     | Output     | Runs with       |
| ---------------------- | -------------------------- | ---------- | --------------- |
| `bun run build`        | Lovable's hosting (Worker) | `dist/`    | Lovable         |
| `bun run build:server` | Node                       | `.output/` | `bun run start` |

Inside Lovable's sandbox the config package ignores `NITRO_PRESET` and always writes Lovable's build, so `build:server` is run on the server or in a clone of the repository.

## Settings the server reads

| Setting           | Read    | Meaning                                                        |
| ----------------- | ------- | -------------------------------------------------------------- |
| `VITE_APP_STAGE`  | build   | the stage                                                      |
| `HOST`, `PORT`    | start   | where the Node server listens                                  |
| `DB_PROVIDER`     | request | a provider id of `dbAdapter`: `memory` (default) or `postgres` |
| `DATABASE_URL`    | request | the Postgres connection string                                 |
| `DATABASE_SCHEMA` | request | only when the tables are not in `public`                       |

Every one is listed in [`deploy/env.example`](../../deploy/env.example). No filled-in copy is committed.

## Health

`GET /api/public/health` answers JSON: `status`, `stage`, `version`, and `database` with `provider` and `reachable`. 200 when the database answers, 503 when it does not or is misconfigured. It is public and holds nothing private, and is never cached.

## Postgres

- The provider is [`src/adapters/db/providers/postgres.ts`](../../src/adapters/db/providers/postgres.ts). Server code gets its database from [`src/lib/db.server.ts`](../../src/lib/db.server.ts), never from a provider.
- Every table is prefixed `cl_`. Today: the fourteen content tables in [the content model](content-model.md), and `cl_migrations`. `deploy/postgres/seed.sh` fills a migrated database with the demo content.
- A migration is a plain SQL file in [`deploy/postgres/migrations/`](../../deploy/postgres/migrations/), named with a number and words. It names no schema. `migrate.sh` applies each once, in its own transaction.
- `setup.sh` creates the role and the database on a fresh server, then migrates. It prints the connection string once and writes it nowhere.
- Lovable's own database files (`supabase/`, `src/integrations/supabase/`) are separate and untouched.

## The deploy folder

`install.sh` builds for Node, copies `.output/` to `/opt/<app>`, installs the systemd unit and the nginx site, restarts both and waits for the health route. The Node server listens on localhost; nginx is the only thing open to the internet. HTTPS is added afterwards with certbot.

## Not covered

Each is an item in [the server parking lot](../parking-lot-server.md): `install.sh`, the unit and the nginx site have not run on a real Ubuntu server; the production build still writes the developer screens' chunks to disk; the real driver is exercised only where a server is named; nothing backs the database up.

## Checks

| Must                                                                  | Check                                                                                     |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Only `src/lib/stage.ts` reads the stage or the dev-server flag        | [`self-hosted.test.ts`](../../src/test/governance/self-hosted.test.ts)                    |
| Developer screens are open in development and staging, shut otherwise | [`stage.test.ts`](../../src/test/stage.test.ts)                                           |
| Every table is prefixed `cl_`                                         | [`self-hosted.test.ts`](../../src/test/governance/self-hosted.test.ts)                    |
| The Postgres provider passes the dbAdapter contract                   | [`adapters.test.ts`](../../src/test/adapters/adapters.test.ts), on an in-process Postgres |
| The health route says what it found                                   | [`health.test.ts`](../../src/test/health.test.ts)                                         |
| No password is committed; every template name is filled in            | [`self-hosted.test.ts`](../../src/test/governance/self-hosted.test.ts)                    |
