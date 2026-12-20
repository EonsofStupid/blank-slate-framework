<!-- kind: plan | parent: README.md | owner: project | status: proposed -->

# Dependency register (branch agents/dependencies)

Built on 2026-12-20 on the branch `agents/dependencies`, from the coordinator's brief, beside parallel branches for layout, motion and media. Not merged, not pushed. Nothing here is a decision until the owner accepts it.

## What was built

| #   | Asked                        | Built                                                                                                                                                                                                                                                                                     |
| --- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | A generated register         | [The register](../reference/dependencies.md), written by `bun run gen` (`devtools/scaffold/dependencies.ts`, settings under `dependencies` in [`scaffold.config.json`](../../scaffold.config.json)) and drift-checked by `gen/drift` like the other generated files. One row per package. |
| 2   | Authored plan, not guessed   | [`dependencies.plan.json`](../../dependencies.plan.json) at the root, beside the other project data: per package `plan`, `where`, `reason`, and a `platformManaged` list with a reason each. The generator copies it; a package with no entry shows `no entry`.                           |
| 3   | A check, each failure proven | `src/test/governance/dependencies.test.ts`: no plan entry, a range version outside the platform list, a `remove` package still listed, an unknown plan word, a stale entry. `src/test/devtools/scaffold-dependencies.test.ts` proves the generator.                                       |
| 4   | Pin what is safe             | Eight development packages pinned to the version already installed: the testing-library pair, the three `@types`, `jsdom`, `typescript`, `vitest`. The lockfile changed only in those eight specifiers; no resolution moved.                                                              |
| 5   | Reachable                    | One row in [the map](../MAP.md) and one in [the task routes](../TASKS.md); the Instructions text was regenerated and gained one line, so the owner should paste it again.                                                                                                                 |

The generated file is exempt from the size caps in `fitness.config.json`, as the knowledge-base spec already says generated files are. It holds 38 rows and is over 8 KB.

## Each rule broken in this repository

| Break                                  | Seen                                                                                                      | Reverted |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------- |
| `motion` loses its plan entry          | the governance test fails: `planned motion`                                                               | yes      |
| `motion` listed as `^15.0.3`           | `{ rule: "exact", name: "motion", detail: "\"^15.0.3\" is a range; pin the installed version" }`          | yes      |
| `drizzle-orm` marked `remove`          | the governance test fails: `removed drizzle-orm`; the register test also fails until `bun run gen`        | yes      |
| a new package listed and not installed | `gen --check` prints "not checked" for the register; the scaffold test that wants nothing unchecked fails | yes      |

## Decisions I would propose

- **ADR: the dependency register.** Every package in `package.json` has an entry in `dependencies.plan.json`; versions are exact except the platform-managed list; nothing marked `remove` stays listed. Ledger row of kind `dependency`. (The ledger was outside this branch's boundary, so no row was written.)
- **Platform-managed list.** Exempt from pinning: `@supabase/supabase-js`, `drizzle-orm`, `drizzle-kit` (written by the Supabase connection), the three peers of `@lovable.dev/vite-tanstack-config` (`@tailwindcss/vite`, `@vitejs/plugin-react`, `vite-tsconfig-paths`), `tailwindcss`, `@tanstack/react-query`, `react`, `react-dom`. Neither reference file says which versions Lovable rewrites, so I left everything the template brought as a runtime or build piece unpinned. The owner may narrow it.
- **Remove `drizzle-orm` and `drizzle-kit`** through Lovable, since the root rules give `drizzle/` to the platform. They are marked `keep` with that reason, because marking them `remove` would fail the gate while they are installed.
- **A fitness rule instead of a test.** The check is a governance test because the brief's three rules are pure comparisons of two JSON files. A fitness rule (`deps/register`) would put the failure in BeBop with fix text; it needs a registry entry and a new section in `fitness.config.json`, so it is a second pattern and a second pass.
- **Check `where` against the importers.** The register already counts importers per file; a rule could fail when a file outside `where` imports the package. `boundary/library-owner` already covers the borrowed libraries, so this is only worth it for the service SDKs.

## What is rough

- Import counting is a regular expression over `src/`, `devtools/` and three root configs, not a parser. A package named inside a template string is not counted; one imported through a re-export path is counted once per file.
- `react-dom`, `@tailwindcss/vite`, `vite-tsconfig-paths` and `@tanstack/router-plugin` show 0 files because the Lovable Vite wrapper loads them. Zero means "no source file imports it", not "unused at build".
- `where` words (`platform`, `tooling`, `anywhere`) are configured in `scaffold.config.json`; the four plan words are owned by the governance test. The generator does not validate the plan words.
- The `overrides` block in `package.json` (`shell-quote: >=1.11.0`) is not covered.

## Not verified

- Whether Lovable rewrites an exact pin back to a range when it next installs or upgrades a package. Nothing here relies on it, but a rewrite would fail the gate. Belongs in the parking lot, which was left unedited on this branch.
- Whether the merge with the layout, motion and media branches keeps the plan file complete: each new package they add needs an entry, or the governance test fails after the merge.
- The GitHub workflow was not run; `bun install --frozen-lockfile` was not run against the changed lockfile on a clean clone.
