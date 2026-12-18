<!-- kind: spec | parent: ../MAP.md | owner: project | status: partial -->

# Folder structure and ownership

| Path                                             | Owns                                                                     | May import                                                                                                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`src/routes/`](../../src/routes/)               | Pages, layouts, URL state. One file per route.                           | [`src/lib`](../../src/lib/), [`src/domain`](../../src/domain/), adapter contracts                                                                                                     |
| [`src/lib/`](../../src/lib/)                     | Server functions (`*.functions.ts`), server-only helpers (`*.server.ts`) | adapter contracts                                                                                                                                                                     |
| [`src/lib/schemas/`](../../src/lib/schemas/)     | Shared ArkType helpers: `assertInput`, `clampInt`                        | `arktype`                                                                                                                                                                             |
| `src/adapters/<name>/`                           | `contract.ts`, `index.ts` (factory and registry)                         | nothing vendor-specific                                                                                                                                                               |
| `src/adapters/<name>/providers/`                 | One file per provider                                                    | vendor SDKs, its own contract                                                                                                                                                         |
| [`src/core/`](../../src/core/)                   | The contracts every unit is built with                                   | [`src/lib/schemas`](../../src/lib/schemas/), `arktype`, `react` types                                                                                                                 |
| `src/domain/<domain>/<feature>/`                 | One feature of one domain                                                | [`src/core`](../../src/core/), [`src/lib`](../../src/lib/), [`src/adapters`](../../src/adapters/), [`src/lib/coldlight`](../../src/lib/coldlight/), other domains through their entry |
| [`src/lib/coldlight/`](../../src/lib/coldlight/) | The UI library (Pass 3)                                                  | generated tokens only                                                                                                                                                                 |
| [`src/styles/`](../../src/styles/)               | Generated token CSS (Pass 3)                                             | n/a                                                                                                                                                                                   |
| [`src/test/`](../../src/test/)                   | All tests, contract suites and governance tests                          | anything                                                                                                                                                                              |
| [`tokens/`](../../tokens/)                       | Authored design tokens, DTCG JSON (Pass 3)                               | n/a                                                                                                                                                                                   |
| `devtools/<tool>/`                               | Extractable development tools                                            | never `src/`                                                                                                                                                                          |
| [`devtools/rules/`](../../devtools/rules/)       | This project's rule registry for BeBop                                   | n/a                                                                                                                                                                                   |
| [`docs/`](../../docs/)                           | Generated redirect stubs for paths that moved; nothing else              | n/a                                                                                                                                                                                   |
| [`.ai/`](../)                                    | Governance: the knowledge base                                           | n/a                                                                                                                                                                                   |

## Boundaries

A major boundary has a [`README.md`](../../README.md) stating its job and an [`AGENTS.md`](../../AGENTS.md) holding only the rules that differ there.

| Boundary                                       | Job                                           | Local rules                                    |
| ---------------------------------------------- | --------------------------------------------- | ---------------------------------------------- |
| [Adapters](../../src/adapters/README.md)       | Contracts and providers for external services | [AGENTS.md](../../src/adapters/AGENTS.md)      |
| [Core](../../src/core/README.md)               | The contracts every unit is built with        | [AGENTS.md](../../src/core/AGENTS.md)          |
| [ColdLight](../../src/lib/coldlight/README.md) | The UI library                                | [AGENTS.md](../../src/lib/coldlight/AGENTS.md) |
| [Domains](../../src/domain/README.md)          | Domains and their features                    | one [`AGENTS.md`](../../AGENTS.md) per domain  |
| [Devtools](../../devtools/README.md)           | Extractable development tools                 | [AGENTS.md](../../devtools/AGENTS.md)          |

The three adapters share one [`AGENTS.md`](../../AGENTS.md), and so do the devtools, because their local rules are identical. A copy per folder would break the one-fact rule.

Skeleton folders with a README only: [tokens](../../tokens/README.md), [styles](../../src/styles/README.md).

## Rules

- A new top-level folder, at the root or under `src/`, needs a decision.
- [`src/routeTree.gen.ts`](../../src/routeTree.gen.ts) is generated and never edited.
- [`.ai/reference/file-tree.md`](../reference/file-tree.md) is regenerated with `bun run gen` at the start of every plan pass.
