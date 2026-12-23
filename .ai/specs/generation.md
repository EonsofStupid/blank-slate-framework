<!-- kind: spec | parent: ../MAP.md | owner: project | status: enforced -->

# Generation

What a person writes and what a tool writes. Decision: [`.ai/decisions/0009-contracts-and-generation.md`](../decisions/0009-contracts-and-generation.md). The tool is [`devtools/scaffold/`](../../devtools/scaffold/).

## Principle

A person authors what only a person can decide. Everything that follows from the folder tree is generated, committed, and checked for drift. Nothing is invented at runtime, because code that does not exist as a file cannot be typechecked, reviewed or read by the AI. TanStack treats [`src/routeTree.gen.ts`](../../src/routeTree.gen.ts) the same way.

## Commands

| Command                                     | Does                                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `bun run new <domain>/<feature>`            | Writes the authored starting files from templates, then runs `gen`                       |
| `bun run new:kind <name>`                   | Writes a kind's two token files and two authored files, runs the token build, then `gen` |
| `bun run new:pattern <name>`                | Writes a pattern's two authored files, then runs `gen`                                   |
| `bun run gen`                               | Writes every generated file that is missing or out of date; removes stale ones           |
| `node devtools/scaffold/cli.ts gen --check` | Lists what `gen` would change; exits non-zero                                            |

## Authored and generated

| File                                                                                                       | Written by                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `<domain>/AGENTS.md`, `<domain>/README.md`                                                                 | a person; `new` writes a starting text                                                                                                          |
| `<feature>/README.md`, `feature.ts`, `schema.ts`                                                           | a person; `new` writes a starting text                                                                                                          |
| `<feature>/<feature>.server.ts`, `<feature>.functions.ts`, `hooks.ts`, `plugin.ts`, `utils.ts`, `ui/*.tsx` | a person, only when needed                                                                                                                      |
| `<feature>/index.ts`, `<feature>/index.server.ts`                                                          | `gen`: re-exports the files that exist                                                                                                          |
| `<domain>/index.ts`, `<domain>/index.server.ts`                                                            | `gen`: one namespace per feature                                                                                                                |
| [`src/domain/registry.gen.ts`](../../src/domain/registry.gen.ts), `registry.gen.server.ts`                 | `gen`: every feature, keyed `<domain>/<feature>`                                                                                                |
| [`src/domain/README.md`](../../src/domain/README.md)                                                       | `gen`: the index of domains and features                                                                                                        |
| `src/lib/coldlight/<layer>/<unit>/index.ts`, `src/lib/coldlight/<layer>/index.ts`                          | `gen`: a unit re-exports its main file; a layer re-exports its units and collects `UNITS`. See [kinds, units and the frame](coldlight-kinds.md) |
| `docs/**/*.md`                                                                                             | `gen`: one stub per entry in the redirects list, linking the old path to the new one                                                            |
| [`.ai/reference/instructions.md`](../reference/instructions.md)                                            | `gen`: the text for the Instructions box, from the table in [the task routes](../TASKS.md)                                                      |
| [`.ai/reference/file-tree.md`](../reference/file-tree.md)                                                  | `gen`: every file git knows about                                                                                                               |
| `src/styles/*.css`, `src/lib/coldlight/generated/*`                                                        | `bun run tokens:build`, not `gen`: Style Dictionary, from [`tokens/`](../../tokens/README.md). See [the ColdLight spec](coldlight.md)           |

An `index.server.ts` exists only where a feature has a service. When the last one goes, `gen` removes the entry. A stub whose entry leaves the redirects list is removed the same way.

## Where the settings live

- [`scaffold.config.json`](../../scaffold.config.json): the roots, which files each entry re-exports, the header line, the redirects list, the Instructions source and output, the file tree's output.
- [`devtools/templates/`](../../devtools/templates/): the starting text for a domain, a feature and a root README, and the wording of a stub and of the Instructions text.

Changing the shape of a feature means changing three things together: the templates, the feature list in [`fitness.config.json`](../../fitness.config.json), and the contracts spec.

## Checks

| Must                                                               | Check                                     |
| ------------------------------------------------------------------ | ----------------------------------------- |
| Every generated file holds exactly what `gen` would write          | scaffold, rule `gen/drift`, read by BeBop |
| A generated entry with nothing left to generate it from is removed | same                                      |
| What `new` writes passes the domain and contract rules             | `src/test/devtools/scaffold.test.ts`      |

Generated source files are left out of Biome, like the route tree. They are still typechecked.

## Limits

- The file tree needs git. Where git is not available it is reported as not checked, never as passed.
- Route files are not generated; see the parking lot.
