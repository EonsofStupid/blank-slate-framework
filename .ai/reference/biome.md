<!-- kind: reference | parent: ../MAP.md | owner: project | status: enforced -->

# Biome reference

Version: 2.6.11 (pinned). Biome is the only formatter and linter. ESLint and Prettier are not used.

## Commands

| Command             | What it does                                                       |
| ------------------- | ------------------------------------------------------------------ |
| `bun run check`     | Formats, sorts imports, applies safe fixes                         |
| `bun run lint:ci`   | The gate: fails on any formatting or lint problem, changes nothing |
| `bun run typecheck` | `tsgo --noEmit`; Biome does not typecheck                          |

The whole gate, and where else it runs: [decision 0021](../decisions/0021-portable-gate.md).

## Rule decisions

| Setting                                                                                  | Value                                                           | Why                                                                                  |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Preset                                                                                   | `recommended`                                                   | Baseline; deviations are listed here                                                 |
| Formatter                                                                                | 2 spaces, width 100, double quotes, semicolons, trailing commas | Matches the code the platform generates, so generated and authored files agree       |
| `css.parser.tailwindDirectives`                                                          | on                                                              | [`src/styles.css`](../../src/styles.css) uses Tailwind v4 at-rules                   |
| `style/noRestrictedImports` (global)                                                     | error                                                           | Enforces the adapter boundary, ArkType-only validation, and no `server-only` package |
| `style/noRestrictedImports` (per `src/adapters/<name>/providers/**`)                     | error, minus that adapter's own vendors                         | The only place a vendor SDK may be imported                                          |
| `style/noRestrictedImports` (`src/core/**`)                                              | error, plus ColdLight, domains and routes banned outright       | [`src/core`](../../src/core/) never imports upward (`boundary/core-upward`)          |
| `style/noRestrictedImports` (`src/lib/coldlight/**`)                                     | error, plus domains and routes banned outright                  | The UI library never imports upward (`boundary/coldlight-upward`)                    |
| `style/noRestrictedImports` (`src/test/**`)                                              | error, without the private-files pattern                        | Tests may import a provider directly; vendor SDKs stay blocked                       |
| `style/noRestrictedImports` (per `src/adapters/<library>/**`, `devtools/renderforge/**`) | error, minus that folder's own library                          | The only place a borrowed library may be imported (`boundary/library-owner`)         |
| `style/noRestrictedImports` (`src/start.ts`)                                             | error, minus the generated Supabase files                       | The platform wires sign-in there (`boundary/platform-generated`)                     |

Ignored files: [`src/routeTree.gen.ts`](../../src/routeTree.gen.ts), the generated registries and entry files under [`src/domain/`](../../src/domain/) and the fixture domain, [`.lovable/`](../../.lovable/), `bun.lock`, each generated Supabase file in `src/integrations/supabase/` by name, each generated token file by name (`src/styles/tokens.css`, `components.css`, `section-styles.css`, and the files in `src/lib/coldlight/generated/`), so a hand-written file placed beside them is still linted, and everything in `.gitignore`.

## Things to know

- An override replaces a rule's options completely. Each `noRestrictedImports` override therefore repeats the full list it still wants. Adding a vendor means editing the global list and the other adapters' overrides.
- [`src/test/governance/boundaries.test.ts`](../../src/test/governance/boundaries.test.ts) lints real files against this config. If a change here weakens the boundary, that test fails.
- Every inline suppression needs a reason after the colon.
- Review any `--unsafe` fix by hand, then run the typecheck.
- Every `noRestrictedImports` message starts with `[bebop:<id>]`. BeBop reads that tag from Biome's SARIF output (`biome lint --reporter=sarif`) to find the rule in [`devtools/rules/registry.json`](../../devtools/rules/registry.json). [`src/test/governance/bebop-registry.test.ts`](../../src/test/governance/bebop-registry.test.ts) fails if a message has no tag or a tag has no entry.
- `bun run bebop` runs the same check the build runs.
- Biome cannot tell which domain a file is in, so reaching past a domain entry is checked by the fitness rule `domain/entry`, not here.

Query, TanStack AI and Remotion have library-owner restrictions in every relevant override, with their own folders exempt only from their own package restrictions. The new owner cases are exercised in the existing boundary suite. Fitness independently checks the pinned package list and owner folders (`deps/pinned-owner`).
