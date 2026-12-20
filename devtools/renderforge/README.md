# RenderForge (build side)

Configures Style Dictionary; it does not replace it. Style Dictionary finds and merges the token files, resolves references, transforms and writes. RenderForge registers two parsers, one preprocessor, one transform and eight formats, and adds the freshness check.

| Command                | Does                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `cli.ts build`         | Validates the tokens and writes every generated file. Exits 1 with the rule id, token, file and fix    |
| `cli.ts check`         | Builds into a temporary folder; exits 1 when a token is invalid or a committed generated file is stale |
| `cli.ts check --sarif` | The same as SARIF, for BeBop                                                                           |

`--config <path>` names the Style Dictionary config; the default is `style-dictionary.config.mjs` in the folder the command runs from.

| File                | Job                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| `rules.ts`          | Rule ids, names and fixes                                                                        |
| `validate.ts`       | The `renderforge/validate` preprocessor: tiers, types and names                                  |
| `chroma-scale.ts`   | The chroma scale parser and the hue registry format. The colour maths is handed in, not imported |
| `recipes.ts`        | Recipes: their schema, the component stylesheet format and the resolver's table                  |
| `motion.ts`         | What a recipe may say about time: transition lists, timed properties, the reduced-motion block   |
| `layout.ts`         | The layout words and functions a recipe may use, and the container-query condition               |
| `fluid.ts`          | The fluid scale parser and the `renderforge/fluid-clamp` transform that writes `clamp()`         |
| `section-styles.ts` | Section styles: their schema, the scoped-block format and the name list for the resolver         |
| `formats.ts`        | The manifest, token-names and numbers formats; numbers also holds durations and curves           |
| `run.ts`            | `build`, `check`, SARIF                                                                          |
| `cli.ts`            | Command-line entry                                                                               |

To add a rule: add it to `rules.ts`, add the check to the preprocessor, add a test that fails without it, add the registry entry. To add an output file: write a format, register it in the config, add the file to a platform.

To use it elsewhere: copy this folder, add `style-dictionary` and `arktype`, and write a config that registers the hooks and hands the chroma scale a colour module. The contract is in [the ColdLight spec](../../.ai/specs/coldlight.md) of the project it came from. Back to [devtools](../README.md).
