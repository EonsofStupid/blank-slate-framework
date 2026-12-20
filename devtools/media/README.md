# Media

Builds icons and images from authored files. SVGO optimises the icons; `sharp` encodes the images. Both are exactly pinned development dependencies used only here, at build time.

| Command                | Does                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `cli.ts build`         | Writes the icon registry; encodes new or changed images; writes the manifest and lock                   |
| `cli.ts check`         | Encodes nothing; exits 1 when a source breaks a rule or a generated file is stale                       |
| `cli.ts check --sarif` | The same as SARIF, for BeBop (rules `media/icon-source`, `media/image-source`, `media/generated-fresh`) |

`--config <path>` names the config; the default is `media.config.json` in the folder the command runs from.

| File        | Job                                                                          |
| ----------- | ---------------------------------------------------------------------------- |
| `schema.ts` | Config shape, rule ids, names, formats                                       |
| `icons.ts`  | Reads and checks the authored icons, writes the registry text                |
| `images.ts` | Lists sources, encodes what changed, writes the manifest and the lock; check |
| `encode.ts` | The only file that loads `sharp`, behind one function, `loadEncoder`         |
| `run.ts`    | `build`, `check`, SARIF                                                      |
| `cli.ts`    | Command-line entry                                                           |

If `sharp` cannot be installed, `build` fails with a message naming it, and `check` still runs: it compares hashes and never decodes a pixel.

To use it elsewhere: copy this folder, add `svgo`, `sharp` and `arktype`, and write a `media.config.json`. The contract is in [the media spec](../../.ai/specs/coldlight-media.md) of the project it came from. Back to [devtools](../README.md).
