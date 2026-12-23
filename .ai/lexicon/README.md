<!-- kind: lexicon | parent: ../MAP.md | owner: project | status: guidance -->

# Lexicon

One word, one meaning. No synonyms are invented; if a word is missing, add it here first.

| Term             | Meaning                                                                                                                                | Not                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Platform         | The product being structured now: builds, deploys and manages products.                                                                | somd.app                                  |
| Product          | Something the platform deploys and manages. somd.app is a far-future one.                                                              | the platform                              |
| BeBop            | The development-time rule-feedback tool in [`devtools/bebop/`](../../devtools/bebop/).                                                 | the CMS, a deployed product               |
| Devtool          | A tool in [`devtools/`](../../devtools/) that imports nothing from `src/` and can be lifted into another repository.                   | app code                                  |
| Rule             | A constraint a tool can detect. Has an id, version, scope, source and author in the registry.                                          | guidance                                  |
| Guidance         | A constraint with no check yet.                                                                                                        | a rule                                    |
| Finding          | One detected problem, in BeBop's single shape.                                                                                         | a tool's raw output                       |
| Registry         | [`devtools/rules/registry.json`](../../devtools/rules/registry.json): what each rule means and how to fix it.                          | lint configuration                        |
| Domain           | A part of the platform with its own words and data: `src/domain/<domain>/`.                                                            | a feature, a product                      |
| Feature          | One capability inside a domain: `src/domain/<domain>/<feature>/`.                                                                      | a page, a domain                          |
| Entry            | A generated `index.ts` or `index.server.ts`: the only file other code imports.                                                         | any other file in the folder              |
| Unit             | One service, util, plugin, hook, ui component or feature manifest, built with its define function.                                     | a plain export                            |
| Contract         | The base file for one kind of unit in [`src/core/contracts/`](../../src/core/contracts/), with its schema and suite.                   | an adapter contract, which is per service |
| Major boundary   | A folder with its own [`AGENTS.md`](../../AGENTS.md): a domain, the adapters, the devtools, [`src/core/`](../../src/core/), ColdLight. | any folder                                |
| Warp point       | A link to the one file that owns a fact.                                                                                               | a copy of the fact                        |
| Ledger           | The append-only record of change in [`.ai/ledger/`](../ledger/).                                                                       | a changelog that gets edited              |
| Fitness function | A check on structure that no linter covers, in [`devtools/fitness/`](../../devtools/fitness/).                                         | a lint rule, a unit test                  |
| Layer            | One step of the import order in [`.ai/specs/architecture.md`](../specs/architecture.md).                                               | a domain                                  |
| ColdLight        | The UI library in [`src/lib/coldlight/`](../../src/lib/coldlight/), built from generated tokens.                                       | a theme name                              |
| Token            | An authored design value in [`tokens/`](../../tokens/), DTCG JSON.                                                                     | a CSS variable (that is generated output) |
| Adapter          | A contract plus factory in `src/adapters/<name>/` hiding one kind of external service.                                                 | a provider                                |
| Provider         | One implementation of an adapter's contract.                                                                                           | an adapter, a host                        |
| Provider catalog | The set of interchangeable providers for one service, behind one contract.                                                             | a list of vendors in a document           |
| Host             | Where a built site runs. Lovable is always one.                                                                                        | a provider of another service             |
| Connector        | A workspace-level credential for an external service, linked through Lovable.                                                          | a provider                                |
| Decision         | An accepted record of a choice. Written by the owner, never by the AI.                                                                 | a proposal                                |
| Proposal         | A draft decision in [`.ai/plans/`](../plans/) waiting for the owner.                                                                   | a decision                                |
| Redirect stub    | A generated file at an old path whose only content is a link to the new one.                                                           | a copy of the file                        |
| Task route       | One row in [the task routes](../TASKS.md): a task and the files to read before starting it.                                            | a rule                                    |
| Pass             | One round of planning and building, started from a fresh file tree.                                                                    | a sprint                                  |
| RenderForge      | The Style Dictionary config and its hooks ([`devtools/renderforge/`](../../devtools/renderforge/)), plus the resolver in ColdLight.    | BeBop, which checks                       |
| Library adapter  | The one folder that owns a borrowed library: `src/adapters/<name>/`.                                                                   | a service adapter with providers          |

## ColdLight terms

A **unit** is one primitive, component, pattern or template: a folder with a fixed file set. A **kind** is a unit with a recipe. A **mark** is the one or two characters a frame's rail item shows when its label is off screen. All three: [kinds, units and the frame](../specs/coldlight-kinds.md).

- [Token pipeline](token-pipeline.md)
- [Styling contract](styling-contract.md)
- [Structure and targets](coldlight-structure.md)
- [File layout when extracted](coldlight-layout.md)
- [Scope and enforcement](scope-and-enforcement.md)
- [Retired terms](retired-terms.md)

## Library batch one

TextArea: multiline input. SecretField: password input with reveal. Switch: yes/no toggle. Checkbox: one choice. CheckboxGroup: related choices. Badge: compact status. Notice: announced feedback. List: semantic rows, or single-select listbox when selection is supplied. [Decision 0034](../decisions/0034-library-batch-one.md).
