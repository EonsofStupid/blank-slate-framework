<!-- kind: spec | parent: ../MAP.md | owner: project | status: partial -->

# Architecture

## Layers

Each layer imports only from the ones listed before it.

1. [`tokens/`](../../tokens/): authored values
2. generated output: [`src/styles/`](../../src/styles/), `src/lib/coldlight/generated/`
3. [`src/lib/coldlight/`](../../src/lib/coldlight/): generated, resolver, primitives, components, patterns, templates
4. [`src/features/`](../../src/features/): boundaries
5. [`src/routes/`](../../src/routes/): pages

[`src/lib/`](../../src/lib/) (server functions, helpers, schemas) and [`src/adapters/`](../../src/adapters/) sit beside the UI layers; features and routes may import them.

| Rule                                                                                                                                             | Check                                   | Status                |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | --------------------- |
| [`src/lib/coldlight/`](../../src/lib/coldlight/) never imports from [`src/features/`](../../src/features/) or [`src/routes/`](../../src/routes/) | Biome, rule `boundary/coldlight-upward` | enforced              |
| No ColdLight file sits loose in [`src/lib/`](../../src/lib/)                                                                                     | none                                    | guidance              |
| Order between ColdLight's own child folders                                                                                                      | none                                    | guidance until Pass 3 |
| Features do not import routes                                                                                                                    | none                                    | guidance              |

## Boundaries

A boundary is `src/features/<boundary>/` with the same files every time:

```text
src/features/<boundary>/
  README.md     what it owns, what it exports
  index.ts      the only file other code imports
  schema.ts     ArkType schemas and derived types
  server.ts     server-only work
  components/   its own components
```

| Rule                                                                       | Check                                | Status                                   |
| -------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------- |
| Other code imports a boundary as `@/features/<boundary>` only              | Biome, rule `boundary/feature-entry` | enforced for `@/` imports                |
| A relative import (`../other/schema`) must not cross into another boundary | none                                 | guidance; see parking lot item 6         |
| Every boundary has the five entries above                                  | none                                 | guidance; a fitness function, later pass |
| Hosting-target and provider-catalog contracts carry no product names       | none                                 | guidance                                 |

No product boundary exists yet. This pass creates the skeleton and the rules only.

## Devtools

- A devtool lives in `devtools/<name>/` and imports nothing from `src/`. That is what makes it extractable.
- Project-specific data a devtool needs (for BeBop, the rule registry and [`bebop.config.json`](../../bebop.config.json)) lives outside the tool's folder.
- Status: guidance. No check stops a devtool importing from `src/` yet.
