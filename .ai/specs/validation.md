<!-- kind: spec | parent: ../MAP.md | owner: project | status: partial -->

# Validation library

ArkType is the only runtime validation library today. Check: Biome rule `validation/arktype-only` bans the `zod` import everywhere; [`src/test/governance/blank-start.test.ts`](../../src/test/governance/blank-start.test.ts) fails if the package is installed.

## The phone gate

Lovable's phone-app API helper declares its schemas with Zod. Before the phone app is added, this gate is run on one route:

- a. the route validator accepts an ArkType type directly
- b. Lovable's phone client generation still works from that route
- c. validation runs on the deployed server runtime and inside Expo

If (b) fails, Zod is allowed on public API route schemas only and ArkType is used everywhere else. Existing Zod schemas are then wrapped inside ArkType types, not mass-rewritten.

Status: the gate is recorded, not run. Nothing is migrated in this pass. Running it needs the phone app, which cannot be removed once added.
