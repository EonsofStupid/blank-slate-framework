# tokens/

Job: the authored design values, as DTCG JSON (`$value`, `$type`). This is the only place a style value is written by hand. Style Dictionary reads this folder; nothing else does.

| Folder                                        | Holds                                         | Built today |
| --------------------------------------------- | --------------------------------------------- | ----------- |
| [`scale/`](scale/README.md)                   | A formula the build expands: hues into colors | yes         |
| `primitive/`                                  | Raw values with no purpose attached           | yes         |
| `semantic/`                                   | Purposes that reference primitives            | yes         |
| [`component/`](component/README.md)           | Values scoped to one kind                     | yes         |
| [`recipes/`](recipes/README.md)               | One file per kind: parts, states, variants    | yes         |
| [`section-styles/`](section-styles/README.md) | Recipe and token choices for a page region    | not yet     |
| [`themes/`](themes/README.md)                 | A full set of token values, swapped as a unit | not yet     |

Rules:

- A token references another as `{group.name}`. The tier rules and their ids are in [the ColdLight spec](../.ai/specs/coldlight.md#token-model).
- Values are platform-neutral. CSS-only syntax is produced by the build, never stored here. A color is OKLCH.
- After changing a token, run `bun run tokens:build` and commit the generated files with it. `bun run tokens:check` and the build fail when they are stale.
