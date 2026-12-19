<!-- kind: spec | parent: ../MAP.md | owner: owner | status: guidance -->

# Pass protocol

How a pass is planned, built, proven and reported. Stated by the owner on 2026-12-19. No check enforces it; each report is read against this list.

## Before building

1. **Plan first.** The plan starts from a freshly generated file tree (`bun run gen`, then [the file tree](../reference/file-tree.md)) and from [the parking lot](../parking-lot.md). Nothing is written until the owner approves the plan.
2. **One pattern per pass.** A pass introduces one new pattern: one kind of file, one rule family or one boundary. A second pattern is a second pass. Record fixes that introduce no pattern may travel together.
3. **What the plan states about the repository was read or run in that turn**, not remembered.

## While building

4. **Each new rule is broken on purpose.** The rule is broken in the real repository, its failure and its fix text are seen, and the break is reverted. A rule that was never seen failing is reported as not proven.
5. **Stop when a step cannot be done inside the rules.** Name the rule and the step, propose the change in [`.ai/plans/`](../plans/README.md), and wait. A rule, its configuration or [the registry](../../devtools/rules/registry.json) is never edited to get past it.
6. **Decisions and the root rules change only when the approved plan lists the change**: [decisions](../decisions/README.md).

## When reporting

7. **The gate and the build are shown as output.** The commands and their last lines are pasted, not summarised: `bun run check`, `bun run lint:ci`, `bun run typecheck`, `bun run test`, `bun run bebop`, `bun run build`.
8. **A "not verified" list.** Everything the pass relies on but did not exercise is listed, and each entry is also an item in [the parking lot](../parking-lot.md).
9. **What differs from the plan** is listed beside what was done.

## Where a pass is recorded

- The approved plan is archived by Lovable under `.lovable/plan/`.
- What it produced, the broken-rule table, the outputs and the "not verified" list: one file in [`.ai/plans/`](../plans/README.md).
- Notable changes: rows in [the ledger](../ledger/README.md).

The portable gate itself, and the workflow that repeats it on GitHub: [decision 0021](../decisions/0021-portable-gate.md).
