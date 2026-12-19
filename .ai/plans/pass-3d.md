<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 3d: status

The approved plan is archived by Lovable as `.lovable/plan/pass-3d-verify-the-gate-beyond-the-sandbox-2026-12-19.md`. No new features, application changes or workflow changes. Followed: [the pass protocol](../specs/pass-protocol.md).

| Step | Deliverable                                                                                 | State                                                  |
| ---- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1    | Real clean clone with its own Git history; global Lovable tools hidden; full gate and build | passed on Linux/x64                                    |
| 2    | Workflow delivery, push trigger, job, steps and check-run annotation inspected read-only    | delivery verified; execution blocked by GitHub billing |
| 3    | Parking lot, plans index, proof and ledger brought in line with the evidence                | done                                                   |

The owner chose Ubuntu only. Publishing was excluded. No dependency, script, application, test, governance-rule or workflow file changed, and decision 0021 was not edited.

## What the evidence establishes

- The workflow is present on the synced repository's `main` branch. Lovable's GitHub delivery therefore includes the workflow file.
- Push run `50527151982`, for commit `70eb27a97d91e1861507a98fdd9f73d92693855a`, completed with `failure`. Its only job is `155905242419`, labelled `ubuntu-latest`.
- The job has `steps: []`, no runner ID and no runner name. Nothing checked out, installed, tested or built.
- Its one annotation says: "The job was not started because recent account payments have failed or your spending limit needs to be increased. Please check the 'Billing & plans' section in your settings".
- A new local clone of `d69c4f9faf616874b2ebf001045ec8348eb465bb` had ordinary Git history of its own. It used Git 2.56.1, Node 24.24.0, bun 1.4.5 and the clone's pinned `tsgo`; all 494 tests, the remaining gate and the build passed, with no tracked file rewritten.

## What differs from the plan

- The first clone command named a nonexistent source path and exited before cloning or mounting anything. The corrected command used the project root; no project file or verification result was affected.
- Parking-lot items 27 and 28 were added so the non-Linux and external-Git limits have their own open items, as the pass protocol requires.
- The parking lot passed its 8 KB cap. Items 25, 27 and 28 moved unchanged into [the gate-verification parking lot](../parking-lot-gate.md), linked from the parent; no item was trimmed to fit.
- No new rule was introduced, so there were no new rules to break on purpose.

## Proof

The clean-clone output, GitHub API excerpts and local gate output: [Pass 3d proof](pass-3d-proof.md).

## Not verified

- A successful GitHub Ubuntu run, the three setup actions, the clean-tree step and the `pull_request` trigger: [parking-lot 25](../parking-lot-gate.md). The push run's billing failure is not evidence for or against the project steps.
- Windows, macOS and other CPU architectures, intentionally outside the Ubuntu-only scope: [parking-lot 27](../parking-lot-gate.md).
- Git availability on any other developer machine; the passing clone used this machine's Git: [parking-lot 28](../parking-lot-gate.md).
- Lovable's publish build, including token generation, BeBop and the fitness steps: parking-lot 3, 10 and 14.
- The published bundle's treatment of the development-only hue lab: parking-lot 24.
- `engines` remains advisory to local bun and npm installs. This is a known limit, not a new enforcement mechanism.
