<!-- kind: lexicon | parent: README.md | owner: owner | status: guidance -->

# Lexicon: token pipeline

From the owner's ColdLight lexicon of 2026-12-17. The words Style Dictionary uses for each step from token file to generated output. A word already in [the main lexicon](README.md) keeps the meaning given there, and where an entry here and an accepted decision disagree, the decision wins.

Style Dictionary owns every step from token file to generated output, and ColdLight uses its terms unchanged. RenderForge is the Style Dictionary config plus the custom hooks registered in it.

| Style Dictionary term  | Meaning                                                             | ColdLight use                                          | Replaces                  |
| ---------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------- |
| Token                  | One named design decision with a `$value` and a `$type`             | Same                                                   |                           |
| Primitive token        | A raw value with no purpose attached                                | The `named.json` files                                 | "raw"                     |
| Semantic token         | A purpose that points at a primitive                                | Intents and presets                                    |                           |
| Component token        | A value scoped to one kind                                          | Per-kind overrides                                     |                           |
| Reference              | A token that points at another, `{color.accent.500}`                | Same                                                   | "refs"                    |
| Composite token        | An object-value token: shadow, typography, border                   | Split into longhand properties by `expand`             |                           |
| `source` and `include` | Globs that find token files and deep-merge them into one dictionary | How every `named.json` reaches its axis                | "axis main file" for JSON |
| Preprocessor           | Runs on the merged dictionary before transforms                     | Schema validation, preset enrichment                   |                           |
| Transform              | Changes one token's name, value or attributes                       | OKLCH colour, fluid clamp                              |                           |
| Transform group        | A named set of transforms                                           | One per platform                                       |                           |
| Format                 | Writes one output file from the whole dictionary                    | `tokens.css`, `theme.css`, `types.ts`, `manifest.json` |                           |
| Filter                 | Selects which tokens reach a file                                   | Publish stage: only tokens in use                      |                           |
| Action                 | Runs after files are written                                        | Copy and clean-up steps                                |                           |
| Platform               | One output target with its transforms and files                     | css, ts, tailwind                                      |                           |
| Hooks                  | The config key where every custom piece registers                   | The whole of RenderForge's build side                  | "SD5 pipeline"            |
| `log`                  | Sets whether warnings throw and how broken references fail          | The first enforcement gate                             |                           |

Build order: find token files, merge, preprocess, transform, resolve references, format, run actions.

Two rules follow from letting Style Dictionary do the plumbing:

- **Token JSON needs no hand-written import chain.** `source` globs merge the files. With `log.warnings` set to `error`, a value collision or a name collision fails the build.
- **A broken reference stops the build.** `log.errors.brokenReferences` is `throw` by default; keep it there.

Sources: [Style Dictionary formats](https://styledictionary.com/reference/hooks/formats/), [Style Dictionary logging](https://style-dictionary-v4.netlify.app/reference/logging).
