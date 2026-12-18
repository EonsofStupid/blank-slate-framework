<!-- kind: reference | parent: ../MAP.md | owner: project | status: enforced -->

# Biome reference

Version: 2.6.11 (pinned). Biome is the only formatter and linter. ESLint and Prettier are not used.

## Commands

| Command             | What it does                                                       |
| ------------------- | ------------------------------------------------------------------ |
| `bun run check`     | Formats, sorts imports, applies safe fixes                         |
| `bun run lint:ci`   | The gate: fails on any formatting or lint problem, changes nothing |
| `bun run typecheck` | `tsgo --noEmit`; Biome does not typecheck                          |

## Rule decisions

| Setting                                                              | Value                                                           | Why                                                                                  |
| -------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Preset                                                               | `recommended`                                                   | Baseline; deviations are listed here                                                 |
| Formatter                                                            | 2 spaces, width 100, double quotes, semicolons, trailing commas | Matches the code the platform generates, so generated and authored files agree       |
| `css.parser.tailwindDirectives`                                      | on                                                              | [`src/styles.css`](../../src/styles.css) uses Tailwind v4 at-rules                   |
| `style/noRestrictedImports` (global)                                 | error                                                           | Enforces the adapter boundary, ArkType-only validation, and no `server-only` package |
| `style/noRestrictedImports` (per `src/adapters/<name>/providers/**`) | error, minus that adapter's own vendors                         | The only place a vendor SDK may be imported                                          |
| `style/noRestrictedImports` pattern `**/features/*/**`               | error                                                           | A boundary is imported through its entry only (`boundary/feature-entry`)             |
| `style/noRestrictedImports` (`src/lib/coldlight/**`)                 | error, plus features and routes banned outright                 | The UI library never imports upward (`boundary/coldlight-upward`)                    |
| `style/noRestrictedImports` (`src/test/**`)                          | error, without the private-files pattern                        | Tests may import a provider directly; vendor SDKs stay blocked                       |

Ignored files: [`src/routeTree.gen.ts`](../../src/routeTree.gen.ts) (generated), [`.lovable/`](../../.lovable/), `bun.lock`, and everything in `.gitignore`.

## Things to know

- An override replaces a rule's options completely. Each `noRestrictedImports` override therefore repeats the full list it still wants. Adding a vendor means editing the global list and the other adapters' overrides.
- [`src/test/governance/boundaries.test.ts`](../../src/test/governance/boundaries.test.ts) lints real files against this config. If a change here weakens the boundary, that test fails.
- Every inline suppression needs a reason after the colon.
- Review any `--unsafe` fix by hand, then run the typecheck.
- Every `noRestrictedImports` message starts with `[bebop:<id>]`. BeBop reads that tag from Biome's SARIF output (`biome lint --reporter=sarif`) to find the rule in [`devtools/rules/registry.json`](../../devtools/rules/registry.json). [`src/test/governance/bebop-registry.test.ts`](../../src/test/governance/bebop-registry.test.ts) fails if a message has no tag or a tag has no entry.
- `bun run bebop` runs the same check the build runs.
- The feature pattern matches `@/features/<boundary>/<file>` but cannot catch a relative import that crosses boundaries; see [`.ai/parking-lot.md`](../parking-lot.md) item 6.
