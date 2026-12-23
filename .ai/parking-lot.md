<!-- kind: open | parent: MAP.md | owner: owner | status: open -->

# Parking lot

What is undecided or unverified, and what it blocks. Nothing here may be relied on by a design until it is settled. Closed items are removed and their numbers are not reused.

| #   | Item                                                                                                                                                                                                                                             | Kind           | Blocks                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- | ----------------------------------------- |
| 1   | Can the phone app import shared source files from `src/`?                                                                                                                                                                                        | unverified     | phone pass                                |
| 2   | Does the phone talk to the web through public API routes with a typed client Lovable generates from route schemas, and which schema library does that generator read?                                                                            | unverified     | phone pass, validation gate               |
| 3   | Does the token build run in Lovable's publish build? BeBop starts it at the start of every build. In the sandbox it runs, and the committed output is what the preview uses.                                                                     | unverified     | publishing with BeBop on                  |
| 4   | A failed build's message does not reach Lovable's agent on its own: the check after each message is a typecheck, not a build ([`.ai/plans/bebop-feedback-test.md`](plans/bebop-feedback-test.md)). Which delivery path do we rely on?            | owner decision | trusting BeBop as the feedback path       |
| 7   | Does "connector" mean the builder's own account or each platform user's account?                                                                                                                                                                 | owner decision | host and provider contracts               |
| 8   | Which named providers come first in each catalog (email/SMS, domain/DNS, host, AI)?                                                                                                                                                              | owner decision | first provider pass                       |
| 9   | What a Lovable workflow can run, and whether it can trigger a deployment outside Lovable.                                                                                                                                                        | unverified     | deployment design                         |
| 10  | Does BeBop's build step run cleanly in Lovable's publish build? Only the sandbox build has been run.                                                                                                                                             | unverified     | publishing with BeBop on                  |
| 11  | Access control: what the primary and secondary role tiers mean; the ops and management plane.                                                                                                                                                    | owner decision | backend pass                              |
| 13  | `validateSearch` with an ArkType schema has not been exercised.                                                                                                                                                                                  | unverified     | first route with URL state                |
| 14  | Do the fitness and generator steps run in Lovable's publish build? BeBop starts them with `node`, which must be new enough to run TypeScript files directly.                                                                                     | unverified     | publishing with BeBop on                  |
| 15  | Generating route files from feature manifests is not built or tested. Pages are hand-written thin files in [`src/routes/`](../src/routes/).                                                                                                      | not built      | builds that produce the routes            |
| 16  | Plugin slots have no host: nothing reads a contribution yet, so what a contribution must hold is undefined.                                                                                                                                      | not built      | the first extension point                 |
| 19  | A GitHub workflow that regenerates token output is not installed and is not planned: the gate workflow checks that the output is fresh and never commits ([decision 0021](decisions/0021-portable-gate.md)). Is a regenerating bot still wanted? | owner decision | regenerating tokens outside Lovable       |
| 20  | From decision 0012, not built: a rule registry managed through a screen, and the outcomes fixed, evaded and abandoned.                                                                                                                           | not built      | BeBop's event log as a measure            |
| 21  | How a hue proposed in the hue lab reaches the repository: a pull request or a direct commit. The screen only shows the entry to copy.                                                                                                            | owner decision | saving a hue from the hue lab             |
| 22  | Tailwind color, type and shadow classes are not checked. A class such as a text color utility would bypass the tokens.                                                                                                                           | not built      | the full "no authored CSS" rule           |
| 23  | `style/inline-style` reads text, not syntax: a style object held under another name and spread onto an element is not seen.                                                                                                                      | not built      | the full "no authored CSS" rule           |
| 24  | The hue lab has not been tried in a published build. Its route guard is tested; that the published bundle leaves the screen's code out has not been inspected.                                                                                   | unverified     | publishing with developer screens present |
| 26  | No check stops a site importing from the factory or from ops ([decision 0020](decisions/0020-site-isolation.md)): none of those folders exists. The check is written with the first of them.                                                     | not built      | the site factory                          |

| 36 | Where a list of open work across passes may live. A roadmap file at the root fails `kb/reachable`, so none is kept. Open now: Pass 3e (the dev server refreshing generated output), planned and never shown. | owner decision | tracking work between passes |

## ColdLight

Items 30 to 35 and 65 to 72 are in [the ColdLight parking lot](parking-lot-coldlight.md).

## Gate verification

Items 25, 27 and 28 continue in [the gate-verification parking lot](parking-lot-gate.md).

## Self-hosting and the showcase

Items 37 to 47 are in [the server parking lot](parking-lot-server.md). Items 48 to 64 and 73 are in [the magazine parking lot](parking-lot-magazine.md).
