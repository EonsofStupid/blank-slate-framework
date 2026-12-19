<!-- kind: open | parent: parking-lot.md | owner: owner | status: open -->

# Parking lot: gate verification

The gate-verification items split from [the parking lot](parking-lot.md), with their original numbers kept. Closed items are removed and their numbers are not reused.

| #   | Item                                                                                                                                                                                                                                                         | Kind       | Blocks                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ------------------------------------------ |
| 25  | The workflow file is synced and push run 50527151982 was created, but GitHub started no steps because of account billing or the spending limit. A green Ubuntu run, the setup actions, the clean-tree step and the `pull_request` trigger remain unverified. | unverified | trusting the workflow as a second gate     |
| 27  | The native type checker has been exercised only on Linux/x64. Windows, macOS and other CPU architectures are intentionally outside the owner's Ubuntu-only verification scope.                                                                               | unverified | claiming cross-platform typecheck coverage |
| 28  | The clean clone used this machine's Git 2.56.1. Git is an external prerequisite, not a package dependency; other developer machines have not been checked.                                                                                                   | unverified | running the gate without Git installed     |
