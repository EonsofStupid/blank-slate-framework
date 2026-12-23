<!-- kind: spec | parent: coldlight.md | owner: project | status: enforced -->

# Kinds, units and the frame

How the UI library is laid out on disk, how a new kind or pattern is made, and what the app frame is made of. Part of [the ColdLight spec](coldlight.md). Decisions: [0031](../decisions/0031-unit-folders-and-depth.md), [0032](../decisions/0032-frame-sections.md). Words: [the lexicon](../lexicon/README.md#coldlight-terms).

Practice elsewhere is a folder per component holding whatever its author needed. Here the set of files is fixed and written by a command, so a person or an AI never decides where a file goes.

## The file set

A unit is one folder inside a layer of [`src/lib/coldlight/`](../../src/lib/coldlight/README.md), named after the unit in lowercase words joined by hyphens.

| Layer         | Files in `<layer>/<unit>/`                     | Recipe                                      |
| ------------- | ---------------------------------------------- | ------------------------------------------- |
| `primitives/` | `<unit>.tsx` or `<unit>.ts`, `index.ts`        | never                                       |
| `components/` | `<unit>.tsx`, `<unit>.examples.ts`, `index.ts` | always: the unit is a kind                  |
| `patterns/`   | `<unit>.tsx`, `<unit>.examples.ts`, `index.ts` | only when the pattern has a look of its own |
| `templates/`  | `<unit>.tsx`, `<unit>.examples.ts`, `index.ts` | never                                       |

A kind is therefore five files: the three above in `components/<kind>/`, plus `tokens/recipes/<kind>.json` and `tokens/component/<kind>.json`. The two token files stay in [`tokens/`](../../tokens/README.md) because Style Dictionary reads one source folder ([0011](../decisions/0011-renderforge-token-pipeline.md)).

- `<unit>.tsx` holds the props schema, the unit built with `defineUi`, and the component. It exports `<Unit>Props`.
- `<unit>.examples.ts` exports `examples`, typed as a list of those props. The contract suite renders every one, and the developer screens draw them.
- `index.ts` is generated, in the unit and in the layer. The layer's index also collects every `defineUi` result into `UNITS`.

## Making one

| Command                      | Writes                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------- |
| `bun run new:kind <name>`    | the two token files and the two authored files, then runs `tokens:build` and `gen` |
| `bun run new:pattern <name>` | the two authored files in `patterns/<name>/`, then runs `gen`                      |

The starting text is in [`devtools/templates/coldlight/`](../../devtools/templates/coldlight/), and what each command writes is listed under `library` in [`scaffold.config.json`](../../scaffold.config.json). A `.tpl` file is text a generator copies; it is never a component the app runs. A new kind starts as a plain surface that references existing tokens, so the gate is green before anyone designs it.

## Importing a unit

A unit is imported through its folder or its layer: `@/lib/coldlight/components`, `../button`. Only the files inside a unit's folder name its other files. Outside ColdLight, code imports a layer.

## Typed names

The token build writes [`generated/kinds.ts`](../../src/lib/coldlight/generated/README.md): each kind's parts, presets, variant values and states as types. The resolver takes them, so `renderForge({ kind: "frame", part: "header" })` is a type error before it is a run-time one. A kind that declares no states or variants takes none.

## The frame

`Frame` is the app frame. Its sections were taken from the owner's `wiredfront` and `wiredfront-90` projects; only the list of sections and their behaviour came across, never a value or a class.

| Part      | Element  | Holds                                                                |
| --------- | -------- | -------------------------------------------------------------------- |
| `top`     | `header` | the title on the left; actions and the two switches on the right     |
| `rail`    | `nav`    | the list of screens, given as data: `href`, `label`, `mark`          |
| `mark`    | `span`   | one or two characters for a rail item; all that shows when icon-only |
| `main`    | `main`   | the screen                                                           |
| `panel`   | `aside`  | an optional right panel that can be hidden                           |
| `bottom`  | `footer` | an optional status bar                                               |
| `overlay` | `div`    | an optional slot floating in the lower corner, reserved for the chat |

- The rail has two modes, `full` and `icons`. In `icons` the labels leave the screen and stay for screen readers; resting the pointer on a mark shows the label.
- Widths, bar heights and layer order are frame tokens. The component reads them in layout classes such as `md:w-(--cl-frame-rail-width)`; a test keeps every name it uses equal to a token that exists.
- `Frame` is controlled: it draws a switch only when it is told who to tell. `useFrameState()` in `primitives/frame-state/` holds one choice for every screen and keeps it in the browser through [the state adapter](../../src/adapters/state/README.md).
- No icon set exists yet, so a mark is letters: `markOf(label)` gives the first two.

## Checks

| Must                                                                 | Check                                                                                                                   |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| A unit folder holds exactly its layer's file set                     | fitness `structure/kind-files`                                                                                          |
| A kind's folder, recipe and tokens file exist together               | fitness `structure/kind-pair`                                                                                           |
| A unit is imported through its folder                                | fitness `structure/kind-entry`                                                                                          |
| Nothing imports past the depth limit from outside its boundary       | fitness `structure/depth`; see [structure](structure.md#depth)                                                          |
| Every generated index holds what `gen` writes                        | scaffold `gen/drift`                                                                                                    |
| `kinds.ts` equals what the token build writes                        | RF900                                                                                                                   |
| What `new:kind` and `new:pattern` write passes the structure rules   | [`scaffold.test.ts`](../../src/test/devtools/scaffold.test.ts)                                                          |
| Each rule fires for its break and names the file                     | [`fitness-structure.test.ts`](../../src/test/devtools/fitness-structure.test.ts)                                        |
| The frame draws its sections, switches its rail and keeps the choice | [`kinds.test.tsx`](../../src/test/coldlight/kinds.test.tsx), [`state.test.tsx`](../../src/test/adapters/state.test.tsx) |

## Limits

- The structure checks read text, not syntax: an import assembled at run time is not seen.
- A test file is not checked for how it imports a unit or how deep it reaches.
- What the frame looks like is proven by a browser run in [the Pass 7a proof](../plans/pass-7a-proof.md), not by a test in the gate.

## Completeness

Every part, variant and state needs rendered proof; props enumerate the recipe. Checks, layout tokens and limits: [kind completeness](coldlight-completeness.md).
