<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0003: ArkType for validation, Biome for lint and format

Date: 2026-12-18
Status: accepted

## Decision

- ArkType 3.0.10 is the only runtime validation library. Zod is banned by lint.
- Biome 2.6.11 is the only formatter and linter.

## Context

The platform's own guides show Zod in server-function validators. TanStack's validators accept either a plain function or any Standard Schema object, and ArkType implements Standard Schema, so Zod is not required. This was confirmed here by typecheck and by `src/test/schemas.test.ts` for server functions. Search-param validation is unconfirmed until a route uses it.

Note: the workspace guidance refers to ArkType 2.x syntax. The current release installed here is 3.x, so `docs/reference/arktype.md` records what was verified against 3.0.10.

## Consequences

- Platform examples that use Zod are translated to ArkType when applied.
- Rule changes are recorded in `docs/reference/biome.md`.
