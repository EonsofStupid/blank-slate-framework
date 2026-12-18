<!-- kind: plan | parent: ../MAP.md | owner: project | status: record -->

# BeBop feedback test

Run on 2026-12-18 against the import-boundary rule `boundary/feature-entry`.

| Step | What was done                                                                                | Result                                                                                                                                            |
| ---- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| a    | `src/lib/bebop-probe.ts` imported `@/features/probe/schema` instead of `@/features/probe`.   | file written                                                                                                                                      |
| b    | `bun run build` (the real build).                                                            | **failed**, exit code 1, stopped by plugin `bebop` before any file was built                                                                      |
| c    | Read the failure.                                                                            | It carried the XML message: rule id, version, scope, author, file and line, the problem, the pattern reference, the remediation and how to extend |
| d    | Left the file in place and read the build report Lovable gives its agent after each message. | **The message did not arrive.** The report said `build OK`                                                                                        |

## What step d shows

The check Lovable runs after each message is a typecheck, not a build. A lint problem is not a type error, so the report stayed green with the rule broken. The agent in this test (the one writing this file) saw the message only because it ran the build itself.

So BeBop's message reaches the AI only when:

1. the AI runs `bun run bebop` or `bun run build` itself, which today depends on `AGENTS.md` telling it to, or
2. the project is published, if the publish build runs this step (not verified; parking lot item 10).

Whether an agent that does see the message fixes the import or edits the rule: in this test the import was removed and the rule left alone, but that is one run by an agent that wrote the rule. It is not evidence for an agent that did not.

## Second finding

Lovable's build wrapper cuts the error message to roughly 300 characters in its diagnostics block. The XML's location fell after the cut. The build hook now puts the rule id, file and line on the first line, before the XML.

## Outcome log

`node_modules/.cache/bebop/events.jsonl` recorded the finding, `persisted` on the second failing build, and `resolved` on the first run after the file was removed.

## Options for the owner

| Option                                         | Effect                                                  | Cost                                                                          |
| ---------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Add `bun run bebop` to the gate in `AGENTS.md` | The AI runs it after every change and reads the message | Relies on an instruction, not on a mechanism                                  |
| Keep the build hook only                       | Caught at publish at the latest                         | Late; unverified on publish                                                   |
| Surface findings through the dev server        | Shows up while working                                  | Needs a test of whether the agent's logs carry it; risks noise in the preview |

The first is drafted in `proposed-agents-md.md`.
