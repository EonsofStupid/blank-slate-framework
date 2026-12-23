<!-- kind: orientation | parent: ../AGENTS.md | owner: project | status: guidance -->

# Task routes

What to read first for the task in hand. The map answers "where is this fact"; this file answers "I am about to do this, what must I know".

A row holds links only, never the fact. The text for the Instructions box is generated from this table: [`.ai/reference/instructions.md`](reference/instructions.md).

| When you are                                       | Read first, in order                                                                                                                                                    |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Writing or changing a schema                       | [ArkType](reference/arktype.md), [validation](specs/validation.md)                                                                                                      |
| Changing a lint or format rule                     | [Biome](reference/biome.md), [BeBop](specs/bebop.md)                                                                                                                    |
| Fixing a BeBop failure                             | [BeBop](specs/bebop.md), [the rule registry](../devtools/rules/registry.json)                                                                                           |
| Adding a domain or a feature                       | [architecture](specs/architecture.md), [contracts](specs/contracts.md), [generation](specs/generation.md)                                                               |
| Adding a provider or an external service           | [adapters](specs/adapters.md), [hosting and providers](specs/hosting-and-providers.md)                                                                                  |
| Changing a token or a style                        | [ColdLight](specs/coldlight.md), [tokens](../tokens/README.md)                                                                                                          |
| Adding or changing a component                     | [kinds, units and the frame](specs/coldlight-kinds.md), [recipes and the resolver](specs/coldlight-recipes.md), [the ColdLight library](../src/lib/coldlight/README.md) |
| Adding a pattern, or changing the frame            | [kinds, units and the frame](specs/coldlight-kinds.md), [the ColdLight library](../src/lib/coldlight/README.md)                                                         |
| Adding or changing a hue or a color                | [ColdLight color](specs/coldlight-color.md), [tokens](../tokens/README.md)                                                                                              |
| Adding or wrapping a borrowed library              | [adapters](specs/adapters.md), [Biome](reference/biome.md)                                                                                                              |
| Adding, moving or removing a file or folder        | [structure](specs/structure.md), [layout](specs/layout.md), [generation](specs/generation.md)                                                                           |
| Writing or moving a knowledge-base file            | [knowledge base](specs/knowledge-base.md), [the map](MAP.md)                                                                                                            |
| Changing a rule or making a decision               | [decisions](decisions/README.md), [proposed decisions](plans/proposed-decisions.md), [philosophy](PHILOSOPHY.md)                                                        |
| Changing a script, a dependency or the workflow    | [decision 0021](decisions/0021-portable-gate.md), [the pass protocol](specs/pass-protocol.md)                                                                           |
| Self-hosting, the server build, stages or Postgres | [self-hosting](specs/self-hosting.md), [the deploy folder](../deploy/README.md), [adapters](specs/adapters.md)                                                          |
| Recording a change                                 | [the ledger](ledger/README.md)                                                                                                                                          |
| Planning a pass                                    | [the pass protocol](specs/pass-protocol.md), [the file tree](reference/file-tree.md), [the parking lot](parking-lot.md), [plans](plans/README.md)                       |
| Working on the phone app                           | [layout](specs/layout.md), [Lovable constraints](reference/lovable-constraints.md), [the parking lot](parking-lot.md)                                                   |
| Stopped by something Lovable does not allow        | [Lovable constraints](reference/lovable-constraints.md)                                                                                                                 |
| Unsure what a word means                           | [the lexicon](lexicon/README.md)                                                                                                                                        |

## Rules

- A new kind of task is one row. After changing the table, run `bun run gen` and tell the owner the Instructions text changed.
- A row that would need a sentence of explanation points at the file that should hold that sentence.

Whether these routes change what is read first is being observed, not checked: [Pass 2c](plans/pass-2c.md).
