# Fitness

Structure checks that no linter covers: which files exist, how big they are, whether their links resolve, whether a redirect folder holds only stubs. It reports problems as SARIF and gives no advice; BeBop attaches the remediation.

| File             | Job                                       |
| ---------------- | ----------------------------------------- |
| `schema.ts`      | ArkType shape of the config               |
| `files.ts`       | file-system helpers                       |
| `markdown.ts`    | links, headings, pointers and tables      |
| `checks/kb.ts`   | the knowledge-base rules                  |
| `checks/kind.ts` | `kind/complete`: every kind has its files |
| `sarif.ts`       | findings to SARIF 2.1.0                   |
| `run.ts`         | one run, start to finish                  |
| `cli.ts`         | command-line entry; `--sarif` for BeBop   |

Every number and path comes from [`fitness.config.json`](../../fitness.config.json) in the project that uses it. To use it elsewhere: copy this folder, add `arktype`, write that config, and add the tool to BeBop's sources.

Back to [devtools](../README.md).
