<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 7a: one shape for every kind, and the frame

Approved by the owner on 2026-12-23; the plan is archived under `.lovable/plan/`. One pattern: a unit of the UI library is a folder with a fixed file set, written by a command and held by checks. Proof: [the Pass 7a proof](pass-7a-proof.md). How it works now: [kinds, units and the frame](../specs/coldlight-kinds.md).

## What was built

| Plan item                                | Built                                                                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| A kind is a folder with a fixed file set | 13 components, 6 patterns, 1 template and 10 primitives each in their own folder; `<unit>.examples.ts` split out; every `index.ts` generated      |
| `bun run new:kind <name>`                | Writes the two token files and the two authored files, runs the token build, then `gen`. `bun run new:pattern <name>` does the same for a pattern |
| A generated catalogue of kinds           | `generated/kinds.ts`; the resolver takes each kind's parts, presets, variant values and states as types                                           |
| Checks that fail with a correction       | `structure/kind-files`, `structure/kind-pair`, `structure/kind-entry`, `structure/depth`, each with a registry entry                              |
| The frame, with every section named      | Parts `top`, `rail`, `mark`, `main`, `panel`, `bottom`, `overlay`; an icon-only rail; a panel that hides; the choice kept in the browser          |
| Patterns on the real magazine pages      | `story-list`, `lead-story`, `topic-rail`, made with `new:pattern`; the site's page maps its posts onto them                                       |
| A pattern library screen                 | `/dev/patterns`: every pattern, or every kind, from its own examples inside each section style                                                    |
| The admin in the new frame               | The admin and the developer screens both use it                                                                                                   |

## What differs from the plan

- **`structure/feature-files` was not added.** The plan said the first step was to run it and list what does not conform. `domain/shape` already enforces the feature file set and every feature in both domains passes it, so a second rule would have checked the same fact twice.
- **`structure/kind-entry` was added.** The plan said `index.ts` is the only import path; without a check that was guidance.
- **Pattern names.** The plan named lead story, story list and topic rail before the page code was read closely. They are what the pages hold: the post header, the card lists, and the rows of topic links.
- **One visible change on the magazine.** The row of tags under a post wraps with a 4px gap between lines where it had 12px, because it is now the same pattern as the byline rows. Every other compared page is unchanged.
- **Templates were given the same folder shape**, which the plan listed only for primitives and patterns.
- **The developer frame gained a bottom bar**, and its panel switch moved from the screen into the frame.
- **The resolver's typing found a gap in itself**: a kind with no states accepted any state name as a type. A test written for the feature failed and the type was fixed.
- **A setting was renamed** from `then` to `after` in `scaffold.config.json`, because the lint rule against objects with a `then` property fired on it.

## Chosen without asking

- The rail is given as data, not as elements, so every frame draws its items the same way.
- With no icon set and package versions off limits, a rail item's mark is the first two letters of its label.
- Widths and layer order are tokens read by layout classes (`md:w-(--cl-frame-rail-width)`), not recipe rules: the generated stylesheet sits above Tailwind's utilities, so a width in a recipe could not be turned off on a narrow screen.
- The state adapter gained a way to keep global state in the browser. It uses the store's own server snapshot, so nothing is read during the first draw.

## Records

Decisions [0031](../decisions/0031-unit-folders-and-depth.md) and [0032](../decisions/0032-frame-sections.md); spec [kinds, units and the frame](../specs/coldlight-kinds.md); a depth section in [structure](../specs/structure.md#depth); two task routes; milestone 7; five ledger rows; parking-lot items 65 to 73. The task routes changed, so the Instructions text changed: [paste it again](../reference/instructions.md).

The root `AGENTS.md` was not edited: the plan did not list a change to it. Proposed for the owner: one line under Structure, "A ColdLight unit starts with `bun run new:kind <name>` or `bun run new:pattern <name>`".

## Not verified

Each is an item in [the ColdLight parking lot](../parking-lot-coldlight.md) or [the magazine parking lot](../parking-lot-magazine.md).

- `wiredfront-83` could not be read (66).
- The admin was seen in the frame on a second copy of the app with in-memory data and sign-in, not on Supabase (69).
- The frame's looks are proven by a browser run, not by the gate (69).
- The pattern library and the new frame have not been tried in a published build (71).
- `new:kind` with its real token build ran in a clean copy on this machine only (72).
- The structure checks read text and skip test files (68).
- On a database with no content types the admin's Posts list shows the error page (73). Found in this pass, not caused by it, not fixed.
- Still open from before: Supabase sign-in in a browser, the real PostgreSQL driver rerun, publishing, GitHub Actions with this code.

## Next

In the order the owner approved: 7b library batch 1, 7c seeds, 7d effects, 7e a BeBop screen, 7f specialist instructions per boundary, 7g one-click install. Pass 3e (the dev server refreshing generated output) is still held.
