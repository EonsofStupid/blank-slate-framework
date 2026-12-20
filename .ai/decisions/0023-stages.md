<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0023: One stage setting: development, staging, production (ADR-STRUCTURE-003)

Date: 2026-12-20
Status: accepted, by the owner's build brief of 2026-12-20 ("this message is the approved plan")

## Decision

- The app has one stage setting, `VITE_APP_STAGE`, with three values: `development`, `staging`, `production`. It is typed and read in one file, `src/lib/stage.ts`. Nothing else reads `import.meta.env.DEV`, `PROD` or `MODE`.
- Left unset, the dev server is `development` and a build is `production`. A value that is not a stage throws; it is never guessed at.
- The setting is read when the app is built, not when it starts, so the browser and the server always agree. Changing the stage means building again.
- Developer screens are on in `development` and `staging`, off in `production`: every route under `/dev` answers not-found and its screen is never imported.

## Why

A self-hosted site needs a staging build that shows the developer screens, which a guard on the dev-server flag cannot give. A run-time setting was rejected: the browser bundle cannot read the server's environment, so the two could disagree.

## What it costs

`developerScreens` is written as one plain expression so the bundler can settle it while building. In a production build the route code drops the screens, but the bundler still writes their chunks to disk; no page refers to them. Open: [the server parking lot](../parking-lot-server.md).

## Checks

`src/test/stage.test.ts`; `src/test/governance/self-hosted.test.ts` ("one stage setting").

## Supersedes

The guard on `import.meta.env.DEV` in [0019](0019-development-only-screens.md). The rest of 0019 stands: the screens live in `devfactory`, under `/dev/`, and write no file.
