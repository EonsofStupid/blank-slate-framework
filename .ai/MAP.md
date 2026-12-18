# Map

Which file answers which question. One fact lives in one file; everything else links to it.

Status: **enforced** (a check fails when it is broken), **guidance** (no check yet), **proposed** (waiting for the owner), **open** (undecided).

| Question                                              | File                                                                      | Status                                                               |
| ----------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| What does a word mean here?                           | `.ai/lexicon/README.md`                                                   | guidance                                                             |
| What is the repository layout and why?                | `.ai/specs/layout.md`                                                     | guidance                                                             |
| What did the platform scaffold and what was removed?  | `docs/architecture/scaffold-inventory.md`                                 | enforced (`src/test/governance/blank-start.test.ts`)                 |
| Which layers exist and who may import whom?           | `.ai/specs/architecture.md`                                               | enforced in part (see the file)                                      |
| How do adapters and providers work?                   | `docs/architecture/adapters.md`                                           | enforced (`src/test/governance/boundaries.test.ts`, contract suites) |
| How does a broken rule reach the AI?                  | `.ai/specs/bebop.md`                                                      | enforced (`src/test/devtools/bebop.test.ts`)                         |
| Which rules exist and what fixes them?                | `devtools/rules/registry.json`                                            | enforced (`src/test/governance/bebop-registry.test.ts`)              |
| Which validation library, and when may it change?     | `.ai/specs/validation.md`                                                 | enforced (lint), gate not run                                        |
| Where do sites run and which provider catalogs exist? | `.ai/specs/hosting-and-providers.md`                                      | guidance, nothing built                                              |
| How is Biome configured?                              | `docs/reference/biome.md`                                                 | enforced (`bun run lint:ci`)                                         |
| How is ArkType used?                                  | `docs/reference/arktype.md`                                               | guidance                                                             |
| What is being built now?                              | `.ai/plans/`                                                              | n/a                                                                  |
| What is waiting for the owner's decision?             | `.ai/plans/proposed-decisions.md`, `.ai/plans/proposed-agents-md.md`      | proposed                                                             |
| What is undecided and what does it block?             | `.ai/parking-lot.md`                                                      | open                                                                 |
| What was decided?                                     | `docs/decisions/` today; `.ai/decisions/` once the owner accepts the move | accepted                                                             |
| What changed and when?                                | `docs/JOURNAL.md`                                                         | n/a                                                                  |
| What files exist?                                     | `docs/architecture/file-tree.md` (`bun run tree`)                         | generated                                                            |

## Rules for this folder

- Every "must" names the check that enforces it. A rule with no check is labelled guidance.
- A decision is never edited to mean something else. A new decision names what it supersedes.
- The AI never writes or edits `.ai/decisions/` or `AGENTS.md`. It proposes in `.ai/plans/` and stops.
- `docs/` from Pass 1 stays where it is until the owner accepts the proposal to fold it into `.ai/`.
