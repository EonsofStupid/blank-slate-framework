# RenderForge (build side)

Configures Style Dictionary; it does not replace it. Style Dictionary finds and merges the token files, resolves references, transforms and writes. RenderForge registers one preprocessor and two formats, and adds the freshness check.

| Command                | Does                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `cli.ts build`         | Validates the tokens and writes every generated file. Exits 1 with the rule id, token, file and fix    |
| `cli.ts check`         | Builds into a temporary folder; exits 1 when a token is invalid or a committed generated file is stale |
| `cli.ts check --sarif` | The same as SARIF, for BeBop                                                                           |

`--config <path>` names the Style Dictionary config; the default is `style-dictionary.config.mjs` in the folder the command runs from.

| File          | Job                                                              |
| ------------- | ---------------------------------------------------------------- |
| `rules.ts`    | Rule ids, names and fixes                                        |
| `validate.ts` | The `renderforge/validate` preprocessor: tiers, types and names  |
| `formats.ts`  | The `renderforge/manifest` and `renderforge/token-names` formats |
| `run.ts`      | `build`, `check`, SARIF                                          |
| `cli.ts`      | Command-line entry                                               |

To add a rule: add it to `rules.ts`, add the check to the preprocessor, add a test that fails without it, add the registry entry. To add an output file: write a format, register it in the config, add the file to a platform.

To use it elsewhere: copy this folder, add `style-dictionary` and `arktype`, and write a config that registers the hooks. The contract is in [the ColdLight spec](../../.ai/specs/coldlight.md) of the project it came from. Back to [devtools](../README.md).
