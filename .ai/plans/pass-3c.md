<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 3c: status

The approved plan is archived by Lovable as `.lovable/plan/pass-3c-a-gate-that-runs-anywhere-and-the-records-brought-in-2026-12-19.md`. No new features. Followed: [the pass protocol](../specs/pass-protocol.md).

| Step | Deliverable                                                                                                | State                        |
| ---- | ---------------------------------------------------------------------------------------------------------- | ---------------------------- |
| 1    | `@typescript/native-preview` pinned; `engines`; `src/test/governance/gate-scripts.test.ts`                 | done                         |
| 2    | `.github/workflows/gate.yml`: gate and build on push and pull request, read-only, fails on rewritten files | written, never run on GitHub |
| 3    | Lexicon "Kind" names `data-cl-component` and `data-cl-part`                                                | done                         |
| 4    | [Decision 0020](../decisions/0020-site-isolation.md); parking-lot 5 closed; nothing built                  | done                         |
| 5    | [Pass protocol](../specs/pass-protocol.md), in the map and the task routes                                 | done                         |

## What differs from the plan

- The search in step 3 found `data-kind` once, in the lexicon, and no other attribute that disagrees with decision 0017.
- One stale line outside the plan was corrected: the architecture spec said no check stops a devtool importing from `src/`; `boundary/devtools-extractable` has done so since Pass 3b.
- The gate test also reads the commands BeBop starts (`bebop.config.json`), since those are binaries the gate reaches.
- A task route was added for changing a script, a dependency or the workflow.
- Parking-lot items 25 (workflow never run) and 26 (no check for site imports) were added.

## Found while building

| Found by                 | What                                                                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The first clean-copy run | Removing Lovable's tools from `PATH` is not enough: `bun run` also looks in every parent folder's `node_modules/.bin`, so the old script still passed. The global folder had to be hidden. |
| The clean-copy run       | BeBop stopped the build on five lint notes in the new test that `lint:ci` lets through; the test's types were tightened.                                                                   |
| The clean-copy run       | Two tests need git history, so a copy without it fails them. A GitHub checkout has it; the rehearsal lent the copy this repository's history, read-only.                                   |
| Not covered by the test  | The devtools start `git`, which no dependency or `engines` entry provides. Recorded as a limit in decision 0021.                                                                           |

## After the code review

- The workflow test did not see a step made skippable. It now fails on any `if:` or `continue-on-error`. Broken on purpose twice: `continue-on-error` under the test step, `if: false` under the last step.
- The script reader missed binaries started through `bun x`, `bunx`, `npx`, `bun --bun` or after a pipe. It now reads them; one test covers each form.

## Proof

The broken-rule table and the pasted outputs of the gate, the build and the clean-copy run: [Pass 3c proof](pass-3c-proof.md).

## Not verified

- The workflow has never run on GitHub, and it is not known whether Lovable's GitHub link may push a workflow file: parking-lot item 25.
- `actions/checkout`, `actions/setup-node` and `oven-sh/setup-bun` were not run; that Node 24.24.0 and bun 1.4.5 install there is assumed from the versions in this sandbox.
- The clean copy ran on this machine, not on a different operating system or CPU; `tsgo` is a native binary chosen per platform at install.
- `engines` is not enforced by bun or npm at install; only the governance test and the workflow's pinned versions stand behind it.
- Lovable's publish build with the new dependency has not been run (parking-lot items 3, 10 and 14 stand).
