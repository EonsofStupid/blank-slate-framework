<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0026: A Node build beside Lovable's, and a `deploy/` folder (ADR-STRUCTURE-004)

Date: 2026-12-20
Status: accepted, by the owner's build brief of 2026-12-20

## Decision

- `bun run build:server` builds the same app for Node (`NITRO_PRESET=node-server`), into `.output/`. `bun run start` runs it. `bun run build`, Lovable's build, is unchanged.
- `/api/public/health` reports the stage, the version (from `package.json`, now `0.1.0`) and whether the database answers: 200 when it does, 503 when it does not. It holds nothing private.
- A new top-level folder, `deploy/`, holds what an Ubuntu server needs: `install.sh`, a systemd unit, an nginx reverse proxy, an example environment file, and the Postgres setup and migrations. Names in it are generic (`site`), and no secret is committed.
- The server listens on localhost only; nginx is the one thing open to the internet.

## Why

The owner wants to run the app on their own Ubuntu server with Postgres. [Hosting and providers](../specs/hosting-and-providers.md) already says another host needs its own build target and that each host has to be proven, not assumed.

## What it costs

- Inside Lovable's sandbox the config package ignores `NITRO_PRESET`, so `build:server` there writes Lovable's build. The Node build was proven in a clean clone with the sandbox's two environment variables unset.
- Two builds mean server code has to work on both runtimes.

## Checks

`src/test/health.test.ts`; `src/test/governance/self-hosted.test.ts` ("the deploy folder"). The build, the running server and the scripts: [Pass 5a](../plans/pass-5a.md).

## Supersedes

Nothing. It builds the first host of [decision 0020](0020-site-isolation.md)'s "own database and instance", for one site.
