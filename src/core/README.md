# src/core/

Job: what every domain builds on. It knows nothing about any domain, route or the UI library.

- `contracts/`: one base file per kind of unit. A unit is built with that file's define function and nothing else.

| Kind    | Define function              | A unit declares                                                            |
| ------- | ---------------------------- | -------------------------------------------------------------------------- |
| feature | `defineFeature`              | its domain, name and a one-sentence summary                                |
| service | `defineService`, `operation` | named operations, each with an input schema, an output schema and the work |
| util    | `defineUtil`                 | a pure function and examples of what it returns                            |
| hook    | `defineHook`                 | a hook named `use...`                                                      |
| plugin  | `definePlugin`               | a slot, an order and a contribution                                        |
| ui      | `defineUi`                   | a props schema, a render function and example props                        |

Import it as `@/core/contracts`. The full contract is in [the contracts spec](../../.ai/specs/contracts.md). Local rules: [AGENTS.md](AGENTS.md).
