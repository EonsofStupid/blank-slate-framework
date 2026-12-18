<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 2c: status

The approved plan is archived by Lovable as `.lovable/plan/pass-2c-redirects-lovable-constraints-and-task-routed-instru-2026-12-18.md`. This file tracks what it produced.

| Step | Deliverable                                                                                                             | State                                   |
| ---- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 1    | Redirect stubs under `docs/`, generated from the list in `scaffold.config.json`; rule `kb/redirect-only`; decision 0010 | done                                    |
| 2    | [Task routes](../TASKS.md); the "Go to" list in the root rules; the map shortened                                       | done                                    |
| 3    | [Lovable constraints](../reference/lovable-constraints.md)                                                              | done                                    |
| 4    | [Instructions text](../reference/instructions.md) generated from the task routes                                        | done                                    |
| 5    | The experiment: does the pasted text change what is read first?                                                         | waiting for the owner to paste the text |

## The experiment

Guidance, not a check: nothing can read the Instructions box, so nothing can compare it with the generated file.

1. The owner pastes the block from the Instructions text into Project settings > Instructions.
2. Three small, unrelated tasks are asked in fresh messages: one schema change, one lint-rule question, one new feature.
3. For each, the files read before the first change are written down here, next to the files its row names.

The text helps if the named files are read first without being asked for. If they are not, the routes move into the root rules and the box is left empty.
