# Rules inside src/core/

Adds to the root rules; repeats none of them. Overview: [README.md](README.md).

- Nothing here imports from [`src/domain/`](../domain/), [`src/routes/`](../routes/) or [`src/lib/coldlight/`](../lib/coldlight/). Lint rule `boundary/core-upward` fails the build otherwise.
- A kind is changed in its one base file. Never work around a contract inside a domain.
- Every kind has a suite in [`src/test/contracts/`](../test/contracts/). A change to a base file changes its suite in the same commit.
- A new kind needs a decision, a base file, a suite, a row in the fitness config's define list and a line in the scaffold templates.
- A define function validates with an ArkType schema declared at module scope and returns a sealed, read-only unit.
