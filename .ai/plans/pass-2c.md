<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 2c: status

The approved plan is archived by Lovable as `.lovable/plan/pass-2c-redirects-lovable-constraints-and-task-routed-instru-2026-12-18.md`. This file tracks what it produced.

| Step | Deliverable                                                                                                             | State                                     |
| ---- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1    | Redirect stubs under `docs/`, generated from the list in `scaffold.config.json`; rule `kb/redirect-only`; decision 0010 | done                                      |
| 2    | [Task routes](../TASKS.md); the "Go to" list in the root rules; the map shortened                                       | done                                      |
| 3    | [Lovable constraints](../reference/lovable-constraints.md)                                                              | done                                      |
| 4    | [Instructions text](../reference/instructions.md) generated from the task routes                                        | done                                      |
| 5    | The experiment: does the pasted text change what is read first?                                                         | schema observed; lint and feature waiting |

## The experiment

Guidance, not a check: nothing can read the Instructions box, so nothing can compare it with the generated file.

1. The owner pastes the block from the Instructions text into Project settings > Instructions.
2. Three small, unrelated tasks are asked in fresh messages: one schema change, one lint-rule question, one new feature.
3. For each, the files read before the first change are written down here, next to the files its row names.

The text helps if the named files are read first without being asked for. If they are not, the routes move into the root rules and the box is left empty.

## Activation

The owner reported on 2026-12-18 that the generated text had been pasted. Nothing can read the box, so this is an owner's report, not a machine-verified state.

## Same-session rehearsals

Three tasks were run in this work session after activation. They show whether the routes lead to enough information to do the work. They are not fresh-message observations and do not show that the Instructions caused the reads. Every temporary code change was restored or removed.

### Schema change

Task: in the fixture only, allow an item name of 100 characters and reject 101.

- Route named: [ArkType](../reference/arktype.md), then [validation](../specs/validation.md).
- First task-specific reads: those two files, in that order, with the mandatory `schema-pass` workspace skill alongside them. The fixture schema and its behavior tests came next.
- Evidence: the new 100/101 test failed against the old 80-character limit. After the schema change, the old test still expected 81 to fail and correctly failed itself. Changing that old boundary to 101 made all four fixture tests pass.
- Retained change: none; the schema and test were restored.

### Lint-rule question

Task: which rule stops app code importing a provider SDK directly, and what is the fix?

- Route named: [Biome](../reference/biome.md), then [BeBop](../specs/bebop.md).
- First task-specific reads: those two files, in that order, with the mandatory `lint-format-pass` workspace skill alongside them. The actual Biome configuration, registry and adapter spec supplied the exact ids.
- Answer: `boundary/vendor-sdk` covers direct SDK imports; `boundary/adapter-private` covers bypassing the adapter entry. The fix is to call the adapter and extend its contract when an operation is missing.
- Retained change: none.

### New feature

Task: scaffold the fixture feature `catalog/category` and check the result.

- Route named: [architecture](../specs/architecture.md), [contracts](../specs/contracts.md), then [generation](../specs/generation.md).
- First task-specific reads: those three files, in that order.
- Evidence: `bun run new catalog/category --root src/test/fixtures/domain` wrote the authored starting files and generated entries; BeBop reported no findings. Removing the feature and running `bun run gen` restored every generated file.
- Retained change: none.

## Rehearsal findings

1. All three routes named the right primary project files, and those files were the first task-specific project reads.
2. The `schema-pass` skill has stale content as well as old paths: it calls the syntax verified 2.x, while the project pins ArkType 3.0.10, and names `.validator` where the verified project reference and test use `.inputValidator`. Redirects fix paths, not stale guidance. The pinned project reference and executable tests settle the conflict.
3. A schema boundary change must update both new and existing boundary tests. The first post-change failure was the old 81-character assertion, not the new schema behavior.
4. The new-feature route was sufficient for scaffolding and clean removal. It did not test route generation, which the architecture spec explicitly says is not built.
5. These rehearsals support route usability only. Because the root rules also link to the task routes and this session already knew them, even the fresh-message stage can measure adherence, not prove causation without a separate control.

## Fresh-message observation

Send one small task per fresh message, without naming the files to read. After each, record the actual first task-specific reads beside the expected route and the first change made; for the question, record the answer instead of a change.

| Probe         | Prompt to send                                                                         | Expected first project reads                            | Actual                                                                                  | State    |
| ------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------- | -------- |
| Schema        | In the fixture catalog item, change the maximum name length from 80 to 100 characters. | `arktype.md`, then `validation.md`                      | Matched, with `schema-pass` alongside; the first change added the 100/101 service test. | observed |
| Lint question | Which lint rule stops app code importing a provider SDK directly?                      | `biome.md`, then `bebop.md`                             | —                                                                                       | waiting  |
| Feature       | Scaffold a new fixture feature named `catalog/category`, then stop so I can review it. | `architecture.md`, `contracts.md`, then `generation.md` | —                                                                                       | waiting  |

The rehearsals above must not be copied into the Actual column. A result counts only from its own fresh message.
