<!-- kind: open | parent: parking-lot.md | owner: owner | status: open -->

# Parking lot: gate verification

The gate-verification items split from [the parking lot](parking-lot.md), with their original numbers kept. Closed items are removed and their numbers are not reused.

| #   | Item                                                                                                                                                                                                                                                                  | Kind       | Blocks                                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------- |
| 25  | A push run is green on GitHub (run 4, `cadd212`, Ubuntu): every step through the clean-tree check passed. The `pull_request` trigger has never fired, and why GitHub refused the first three runs with a billing annotation and then started the fourth is not known. | unverified | trusting the workflow on pull requests                   |
| 27  | The native type checker has been exercised only on Linux/x64. Windows, macOS and other CPU architectures are intentionally outside the owner's Ubuntu-only verification scope.                                                                                        | unverified | claiming cross-platform typecheck coverage               |
| 28  | The clean clone used this machine's Git 2.56.1. Git is an external prerequisite, not a package dependency; other developer machines have not been checked.                                                                                                            | unverified | running the gate without Git installed                   |
| 29  | The green run warns that `actions/checkout@v4` and `actions/setup-node@v4` target Node.js 20, which GitHub has deprecated and now forces onto Node.js 24. Moving to newer action versions is a workflow change and needs its own plan.                                | open       | the workflow surviving the removal of Node.js 20 actions |

| 74 | Latest Start, Router and router-plugin require eight newly released internal TanStack packages still blocked by the 24-hour guard; four direct-package exemptions are approved, internal exemptions await the open question. The whole Start/build group remains at its previous versions. | blocked | all-latest claim for Pass 8a |
| 75 | Pass 8a has no published Cloudflare deployment, GitHub Actions run, real PostgreSQL-driver rerun or real Supabase sign-in/write. Local gate and Node output are not those checks. | unverified | production and external-provider claims |
| 76 | TanStack AI and Remotion are installed but unused; no model call or video render has been exercised. Remotion licence eligibility has not been determined for the owner's business. | unverified | AI/video functionality claims |
| 78 | Pass 8a verified the admin frame with memory sign-in only; real Supabase authentication remains unverified. Other browsers were not exercised. | unverified | admin and cross-browser regression coverage |
