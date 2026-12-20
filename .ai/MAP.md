<!-- kind: orientation | parent: ../AGENTS.md | owner: project | status: enforced -->

# Map

Which file answers which question. One fact lives in one file; everything else links to it.

Status: **enforced** (a check fails when it is broken), **partial** (some of it is checked), **guidance** (no check yet), **proposed** (waiting for the owner), **open** (undecided).

| Question                                                         | File                                                                         | Status    |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------- |
| What do I read first for this task?                              | [`.ai/TASKS.md`](TASKS.md)                                                   | guidance  |
| Which principles settle a tie?                                   | [`.ai/PHILOSOPHY.md`](PHILOSOPHY.md)                                         | guidance  |
| What does a word mean here?                                      | [`.ai/lexicon/README.md`](lexicon/README.md)                                 | guidance  |
| Which files must exist, how big may they be, how do they link?   | [`.ai/specs/knowledge-base.md`](specs/knowledge-base.md)                     | enforced  |
| Who owns each folder, and where are the boundaries?              | [`.ai/specs/structure.md`](specs/structure.md)                               | partial   |
| What is the repository layout and why?                           | [`.ai/specs/layout.md`](specs/layout.md)                                     | guidance  |
| Which layers exist and who may import whom?                      | [`.ai/specs/architecture.md`](specs/architecture.md)                         | partial   |
| What goes in each file of a feature, and what is a unit?         | [`.ai/specs/contracts.md`](specs/contracts.md)                               | enforced  |
| What is authored, what is generated, and how?                    | [`.ai/specs/generation.md`](specs/generation.md)                             | enforced  |
| How do adapters and providers work?                              | [`.ai/specs/adapters.md`](specs/adapters.md)                                 | enforced  |
| How do tokens become styles, and what may be written by hand?    | [`.ai/specs/coldlight.md`](specs/coldlight.md)                               | partial   |
| How does a hue become colors, and where is the maths?            | [`.ai/specs/coldlight-color.md`](specs/coldlight-color.md)                   | enforced  |
| How does a component get its look without CSS?                   | [`.ai/specs/coldlight-recipes.md`](specs/coldlight-recipes.md)               | enforced  |
| How does a region restyle everything inside it?                  | [`.ai/specs/coldlight-section-styles.md`](specs/coldlight-section-styles.md) | enforced  |
| Which Tailwind classes exist, and where may they be used?        | [`.ai/specs/coldlight-tailwind.md`](specs/coldlight-tailwind.md)             | enforced  |
| Which check enforces which ColdLight rule?                       | [`.ai/specs/coldlight-checks.md`](specs/coldlight-checks.md)                 | partial   |
| Which ColdLight milestone is next?                               | [`.ai/specs/coldlight-milestones.md`](specs/coldlight-milestones.md)         | partial   |
| How does a broken rule reach the AI?                             | [`.ai/specs/bebop.md`](specs/bebop.md)                                       | enforced  |
| Which rules exist and what fixes them?                           | [`devtools/rules/registry.json`](../devtools/rules/registry.json)            | enforced  |
| Which validation library, and when may it change?                | [`.ai/specs/validation.md`](specs/validation.md)                             | partial   |
| Where do sites run and which provider catalogs exist?            | [`.ai/specs/hosting-and-providers.md`](specs/hosting-and-providers.md)       | guidance  |
| How does the app run on my own server, with stages and Postgres? | [`.ai/specs/self-hosting.md`](specs/self-hosting.md)                         | partial   |
| What are the site's tables, layouts and roles?                   | [`.ai/specs/content-model.md`](specs/content-model.md)                       | partial   |
| What do I run on the server?                                     | [`deploy/README.md`](../deploy/README.md)                                    | partial   |
| How is Biome configured?                                         | [`.ai/reference/biome.md`](reference/biome.md)                               | enforced  |
| How is ArkType used?                                             | [`.ai/reference/arktype.md`](reference/arktype.md)                           | guidance  |
| Which packages are installed and what is planned for each?       | [`.ai/reference/dependencies.md`](reference/dependencies.md)                 | generated |
| What did the platform scaffold and what was removed?             | [`.ai/reference/scaffold-inventory.md`](reference/scaffold-inventory.md)     | enforced  |
| What files exist?                                                | [`.ai/reference/file-tree.md`](reference/file-tree.md)                       | generated |
| What does Lovable fix, and what do we do about it?               | [`.ai/reference/lovable-constraints.md`](reference/lovable-constraints.md)   | partial   |
| What goes in the Instructions box?                               | [`.ai/reference/instructions.md`](reference/instructions.md)                 | generated |
| What was decided?                                                | [`.ai/decisions/README.md`](decisions/README.md)                             | accepted  |
| What changed and when?                                           | [`.ai/ledger/README.md`](ledger/README.md)                                   | enforced  |
| How is a pass planned, proven and reported?                      | [`.ai/specs/pass-protocol.md`](specs/pass-protocol.md)                       | guidance  |
| What is being built now, and what was built?                     | [`.ai/plans/README.md`](plans/README.md)                                     | record    |
| What is waiting for the owner's decision?                        | [`.ai/plans/proposed-decisions.md`](plans/proposed-decisions.md)             | proposed  |
| What is undecided and what does it block?                        | [`.ai/parking-lot.md`](parking-lot.md)                                       | open      |

## Rules for this folder

- Every "must" names the check that enforces it. A rule with no check is labelled guidance.
- A decision is never edited to mean something else. A new decision names what it supersedes.
- The AI writes [`.ai/decisions/`](decisions/) and [`AGENTS.md`](../AGENTS.md) only when an approved plan lists the change. Otherwise it proposes in [`.ai/plans/`](plans/) and stops.
