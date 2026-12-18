<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0010: `docs/` returns only as generated redirect stubs (ADR-GOV-002)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 2c plan

## Decision

- A path that moved and is still named by something we cannot change gets a stub at the old path: a generated file whose only content is a link to the new home.
- Stubs are listed in `scaffold.config.json` and written by `bun run gen`. Nobody writes in one.
- `docs/` exists again, and holds nothing but stubs.

## Why

Two workspace skills name `docs/reference/biome.md`, `docs/reference/arktype.md` and `docs/JOURNAL.md`. The skills cannot be edited from here, so a reader following them reached nothing. A stub turns the dead path into one hop to the right file without giving the fact a second home.

## Invariants

- Knowledge is never written under `docs/`.
- A stub that is no longer listed is removed by the generator.

## Checks

Rules `kb/redirect-only`, `gen/drift`, `kb/link` and `kb/reachable`.

## Supersedes

The part of 0006 that removed `docs/` outright. Governance still lives only in `.ai/`.
