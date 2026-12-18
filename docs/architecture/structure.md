# Folder structure and ownership

| Path                             | Owns                                                                                   | May import                                                     |
| -------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `src/routes/`                    | Pages, layouts, URL state. One file per route.                                         | `src/lib`, `src/adapters` contracts (types only on the client) |
| `src/lib/`                       | Server functions (`*.functions.ts`), server-only helpers (`*.server.ts`), domain logic | `src/adapters` contracts                                       |
| `src/lib/schemas/`               | ArkType schemas; `shared.ts` holds `assertInput` and `clampInt`                        | `arktype`                                                      |
| `src/adapters/<name>/`           | `contract.ts` (interface + types), `index.ts` (factory and registry)                   | nothing vendor-specific                                        |
| `src/adapters/<name>/providers/` | One file per provider implementing the contract                                        | vendor SDKs, the adapter's own contract                        |
| `src/test/`                      | All tests, including adapter contract suites and governance tests                      | anything                                                       |
| `docs/architecture/`             | How the system is shaped                                                               | n/a                                                            |
| `docs/decisions/`                | Why it is shaped that way                                                              | n/a                                                            |
| `docs/reference/`                | Verified tool usage (Biome, ArkType)                                                   | n/a                                                            |

Rules:

- A new top-level folder under `src/` requires a decision record.
- `src/routeTree.gen.ts` is generated; never edited.
- `docs/architecture/file-tree.md` is regenerated with `bun run tree` at the start of every plan pass.
