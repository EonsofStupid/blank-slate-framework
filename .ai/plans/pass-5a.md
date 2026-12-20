<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 5a: the showcase, the frame, stages, a Node server and Postgres

Built on 2026-12-20 from the owner's brief, which was the approved plan: build without stopping, choose as a senior developer would, record each choice as a decision. Outputs: [the proof](pass-5a-proof.md).

## What was built

| #   | Asked            | Built                                                                                                                                                                                                                                                                                                                   |
| --- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Show it          | `/` is the showcase template: a retro section, a retro and glass split, a flat section. Six kinds added with tokens and recipes: heading, card, link, grid, frame, table. `/dev` is inside the frame; its navigation comes from the feature registry; `/dev/kinds` draws every component and pattern from its examples. |
| 2   | Stages           | `VITE_APP_STAGE` in `src/lib/stage.ts`: development, staging, production. Developer screens on in the first two. No other file reads the dev-server flag.                                                                                                                                                               |
| 3   | Server           | `build:server`, `start`, `/api/public/health`, and `deploy/` (install script, systemd unit, nginx site, example environment file).                                                                                                                                                                                      |
| 4   | Postgres         | Provider `postgres` for dbAdapter, chosen by `DB_PROVIDER`; table `cl_records`; migrations in `deploy/postgres/migrations/`; `setup.sh` and `migrate.sh`.                                                                                                                                                               |
| 5   | State and tables | Table adapter and Table kind; state adapter with Zustand (the frame's side panel) and Jotai (each table's filter and order); the kinds table on `/dev/kinds`.                                                                                                                                                           |

Decisions recorded: [0023](../decisions/0023-stages.md), [0024](../decisions/0024-showcase-frame-and-kinds.md), [0025](../decisions/0025-postgres-provider.md), [0026](../decisions/0026-self-hosted-node-server.md), [0027](../decisions/0027-table-and-state-adapters.md).

## Skipped

Nothing in the brief was skipped. Two things were built narrower than their names suggest: the table adapter wraps one-column sorting and one text filter only, and `install.sh` was written and checked but never run (see below).

## Broken on purpose

Each was broken in the repository, seen failing, and restored with `git restore`.

| Break                                                  | Result                                                  |
| ------------------------------------------------------ | ------------------------------------------------------- |
| A migration creates `records` instead of `cl_records`  | 14 tests fail (governance and the contract)             |
| A route reads `import.meta.env.DEV` itself             | "only src/lib/stage.ts reads the dev-server flag" fails |
| A real-looking password in `deploy/env.example`        | "commits no password" fails                             |
| A template name `install.sh` never fills               | "names the template values" fails                       |
| Developer screens follow the dev server, not the stage | 10 stage tests fail                                     |
| A screen stops exporting `screen`                      | "has a route for every screen" and the frame test fail  |
| A header press no longer changes the order             | 5 table tests fail                                      |
| Tables share one state scope                           | "keeps each table's filter and order to itself" fails   |
| The provider overwrites on a second insert             | the contract's conflict test fails                      |
| A ping that always says yes                            | 3 tests fail (provider and health)                      |
| The panel state is no longer global                    | "closes the side panel for every screen at once" fails  |
| The gallery draws only the first example               | "draws every example" fails                             |
| The health route always answers 200                    | "answers 200 when healthy and 503 when not" fails       |

## What differs from the brief and the rules

- **Tests were changed, and one says so here.** `resolver.test.ts` expected the list of kinds to start "button, color-wheel"; with `card` added it starts "button, card, color-wheel", and the expected text was updated. `adapters.test.ts` gained a stand-in for the Postgres provider, and the dbAdapter contract gained one test for `ping`. No assertion was loosened.
- **"NITRO_PRESET=node-server already works" is true outside Lovable only.** In the sandbox the setting is ignored, so the Node build was made in a clean clone.
- **One pattern per pass** ([the pass protocol](../specs/pass-protocol.md)) was set aside by the brief; this pass adds several.
- **The developer screens' code** leaves the production routes but its chunks are still written to disk ([0023](../decisions/0023-stages.md)).
- **A link's underline is a border**, because the recipe keyword list was not widened.
- **`Page` and `Frame` gained `embedded`**, and the two labs lost their `Page` wrapper, so a screen inside the frame has one `main`.
- **`drizzle-orm` and `drizzle-kit`** were already installed and are not used.
- **Task routes changed**: one row was added, so the Instructions text changed and needs pasting again.

## Not verified

Each is an item in [the server parking lot](../parking-lot-server.md), items 37 to 47: `install.sh`, the unit and the nginx site never ran; `setup.sh` ran against a hand-started PostgreSQL 17, not Ubuntu's; the Node build ran on this machine only; the real driver is exercised only where a server is named; Lovable's published build was not published; looks were checked in Chromium on a light surface; nothing backs up the database. Not run at all: the GitHub workflow for this pass's commits.
