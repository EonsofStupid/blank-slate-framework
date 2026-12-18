<!-- kind: plan | parent: pass-2b.md | owner: project | status: record -->

# Pass 2b: proof

Run on 2026-12-18 in this repository, after the fixture domain was committed.

## The chain on a real feature

`src/test/fixtures/domain/catalog/item/` was created with `bun run new catalog/item --root src/test/fixtures/domain`, then given one unit of every kind. Its entries, both registries and the root README were written by `bun run gen`.

| Link                                        | Proven by                                 |
| ------------------------------------------- | ----------------------------------------- |
| The generator writes what the rules require | `src/test/devtools/scaffold.test.ts`      |
| Every unit passes its kind's suite          | `src/test/contracts/registry.test.ts`     |
| Data in, rendered, acted on, stored         | `src/test/fixtures/catalog-item.test.tsx` |

The last test loads items from the service, renders the ui unit, types a name, clicks "Add item", and asserts the list and the stored rows. With the form's call to `onAdd` removed, that test failed; it passed again once the line was restored.

## Each rule, broken in turn

Each break was made in the real files and `bun run bebop` was run, which is the same call the build makes. Every one fired with its registry entry attached, and BeBop reported no findings once each was restored.

| Rule                        | What was broken                             | Fired |
| --------------------------- | ------------------------------------------- | ----- |
| `kb/required-file`          | the philosophy file moved away              | yes   |
| `kb/size`                   | 200 lines appended to the root README       | yes   |
| `kb/taxonomy`               | the four fields removed from a spec         | yes   |
| `kb/link`                   | a README link pointed at a missing file     | yes   |
| `kb/reachable`              | a spec nothing links to                     | yes   |
| `kb/ledger`                 | a committed ledger row edited               | yes   |
| `domain/shape`              | an unknown file added to a feature          | yes   |
| `domain/entry`              | a helper importing a feature's private file | yes   |
| `contract/define`           | a util not built with `defineUtil`          | yes   |
| `gen/drift`                 | a generated entry edited by hand            | yes   |
| `boundary/core-upward`      | `src/core` importing a route                | yes   |
| `boundary/coldlight-upward` | the UI library importing a domain           | yes   |
| `boundary/adapter-private`  | a helper importing a provider               | yes   |

The real build (`bun run build`) was run for two of them, `gen/drift` and `domain/entry`. Both stopped with exit code 1 and the first line `BeBop stopped the build: <rule> at <file>:<line>`. The build passed after the fix.

## The app

The home page and the not-found page were opened in a browser after the change: both rendered, with no page errors.

## Not proven

- The publish build. Only the sandbox build was run. Parking lot items 10 and 14.
- That the message reaches the AI without the gate being run. Unchanged from Pass 2; parking lot item 4.
- Reading the last commit with git inside a test: the sandbox does not allow a test to create a repository, so the comparison is tested with supplied text, and git itself was exercised only by the `kb/ledger` break above.
