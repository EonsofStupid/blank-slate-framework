# Scaffold

Starts a feature from templates and writes the files that can be worked out from the folder tree, so a person authors only what needs deciding.

| Command                  | Does                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `new <domain>/<feature>` | Writes the authored starting files, then regenerates                                 |
| `new-unit <type> <name>` | Writes a library unit's authored files, runs what the config lists, then regenerates |
| `gen`                    | Writes every generated file that is missing or out of date, and removes stale ones   |
| `gen --check`            | Lists what `gen` would change and exits non-zero                                     |
| `gen --check --sarif`    | The same as SARIF, for BeBop (rule `gen/drift`)                                      |

| File        | Job                                                  |
| ----------- | ---------------------------------------------------- |
| `schema.ts` | ArkType shape of the config; name helpers            |
| `plan.ts`   | what each generated file must contain                |
| `run.ts`    | `generate`, `scaffoldFeature`, `scaffoldUnit`, SARIF |
| `cli.ts`    | command-line entry                                   |

Generated: each feature's and domain's `index.ts` and `index.server.ts`, the `index.ts` of every unit and every layer of a unit library (a layer's index also collects the units a named define function made), the two registries and the README of each root, one stub per entry in the redirects list, the Instructions text built from a table of task routes, and the file tree. Paths, templates and the header line come from [`scaffold.config.json`](../../scaffold.config.json) and the templates folder of the project that uses it.

Back to [devtools](../README.md).
