# BeBop

Reads other tools' machine output, attaches the registry's remediation, emits one XML message, fails the build, logs the event and its outcome. Detects nothing itself.

| File               | Job                                                             |
| ------------------ | --------------------------------------------------------------- |
| `schema.ts`        | ArkType shapes for findings, rules, config, SARIF and log lines |
| `readers/sarif.ts` | SARIF 2.1.0 to findings                                         |
| `emit.ts`          | findings to the XML message                                     |
| `log.ts`           | the JSONL event log and outcomes                                |
| `run.ts`           | one run, start to finish                                        |
| `cli.ts`           | command-line entry                                              |
| `vite.ts`          | build hook                                                      |

To use it elsewhere: copy this folder, add `arktype`, write [`bebop.config.json`](../../bebop.config.json) and a registry. The full contract is in [`.ai/specs/bebop.md`](../../.ai/specs/bebop.md) of the project it came from.
