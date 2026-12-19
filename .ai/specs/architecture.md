<!-- kind: spec | parent: ../MAP.md | owner: project | status: partial -->

# Architecture

Decision: [`.ai/decisions/0007-domain-layout.md`](../decisions/0007-domain-layout.md).

## Layers

Each layer imports only from the ones listed before it.

1. [`tokens/`](../../tokens/): authored values
2. generated output: [`src/styles/`](../../src/styles/), `src/lib/coldlight/generated/`
3. [`src/core/`](../../src/core/): the contracts every unit is built with
4. [`src/lib/coldlight/`](../../src/lib/coldlight/): the UI library
5. [`src/domain/`](../../src/domain/): domains and their features
6. [`src/routes/`](../../src/routes/): pages

[`src/lib/`](../../src/lib/) (server functions, helpers) and [`src/adapters/`](../../src/adapters/) sit beside these layers; domains and routes may import them, ColdLight may import a library adapter, and [`src/core/`](../../src/core/) may import [`src/lib/schemas/`](../../src/lib/schemas/).

| Rule                                                                        | Check                                   | Status   |
| --------------------------------------------------------------------------- | --------------------------------------- | -------- |
| [`src/core/`](../../src/core/) never imports ColdLight, a domain or a route | Biome, rule `boundary/core-upward`      | enforced |
| ColdLight never imports a domain or a route                                 | Biome, rule `boundary/coldlight-upward` | enforced |
| A domain never imports a route                                              | none                                    | guidance |
| Order between ColdLight's own child folders                                 | none                                    | guidance |
| A borrowed library is imported only in its owning folder                    | Biome, rule `boundary/library-owner`    | enforced |

## Domains and features

A domain is a part of the platform with its own words and data. A feature is one capability inside it. Every feature has the same files:

```text
src/domain/
  README.md                  generated: the index of domains and features
  registry.gen.ts            generated: every feature's manifest and public units
  registry.gen.server.ts     generated: every feature's server units
  <domain>/
    AGENTS.md                authored: local rules only
    README.md                authored: what the domain owns
    index.ts                 generated: the only entry other code imports
    index.server.ts          generated: the entry for server-only code
    <feature>/
      README.md              authored
      feature.ts             authored: the manifest
      schema.ts              authored: ArkType schemas and derived types
      <feature>.server.ts    authored when needed: the service
      <feature>.functions.ts authored when needed: server functions
      hooks.ts               authored when needed
      plugin.ts              authored when needed
      utils.ts               authored when needed
      ui/                    authored when needed: one unit per file
      index.ts               generated
      index.server.ts        generated when the feature has a service
```

File names follow TanStack Start: `*.server.ts` never reaches the browser, `*.functions.ts` holds server functions. That is why there are two entries: `index.ts` is safe to import anywhere, `index.server.ts` only from server code.

Pages stay thin files in [`src/routes/`](../../src/routes/) that import a domain. Generating route files from manifests is not built; see the parking lot.

| Rule                                                                            | Check                           | Status   |
| ------------------------------------------------------------------------------- | ------------------------------- | -------- |
| Every domain and feature has the required files and no unknown ones             | fitness, rule `domain/shape`    | enforced |
| Another domain is imported through its entry only, by alias or by relative path | fitness, rule `domain/entry`    | enforced |
| A sibling feature is imported through its entry only                            | fitness, rule `domain/entry`    | enforced |
| Every unit file exports a unit built with its kind's define function            | fitness, rule `contract/define` | enforced |
| Generated files match what the generator would write                            | scaffold, rule `gen/drift`      | enforced |
| Host and provider-catalog contracts carry no product names                      | none                            | guidance |

Tests under [`src/test/`](../../src/test/) may import a feature's private files. No product domain exists yet; the proof runs on a fixture domain in `src/test/fixtures/domain/`.

What goes in each file: [`.ai/specs/contracts.md`](contracts.md). How files are generated: [`.ai/specs/generation.md`](generation.md).

## Devtools

- A devtool lives in `devtools/<name>/` and imports nothing from `src/`. That is what makes it extractable.
- Project data a devtool needs lives outside the tool's folder: the rule registry, the templates and the config files at the root.
- Check: `boundary/devtools-extractable`.

## Sites

A deployed site stands alone and imports nothing from the factory or from ops: [decision 0020](../decisions/0020-site-isolation.md). Status: guidance; neither folder exists yet.
