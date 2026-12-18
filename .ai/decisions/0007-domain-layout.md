<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0007: Domains replace features (ADR-LAYERS-002)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 2b plan

## Decision

- Code is organised as `src/domain/<domain>/<feature>/`. `src/features/` is removed.
- `src/core/` is added for the contracts every unit is built with.
- Import order: tokens, generated output, `src/core/`, `src/lib/coldlight/`, `src/domain/`, `src/routes/`.
- A domain, and a feature inside it, is imported only through its generated entry: `index.ts`, or `index.server.ts` for server-only code.

## Invariants

- `src/core/` never imports ColdLight, a domain or a route.
- ColdLight never imports a domain or a route.
- No import, by alias or by relative path, reaches past an entry.

## Checks

Biome rules `boundary/core-upward` and `boundary/coldlight-upward`; fitness rules `domain/shape` and `domain/entry`.

## Supersedes

The draft ADR-LAYERS-001 (`src/features/<boundary>/`), which was proposed in Pass 2 and never accepted, and the lint rule `boundary/feature-entry`.
