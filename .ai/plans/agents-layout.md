<!-- kind: plan | parent: README.md | owner: project | status: proposed -->

# Agents: layout

Built on 2026-12-20 on branch `agents/layout`, beside parallel branches for motion, media and dependencies. Scope: fluid sizing tokens, the layout kinds, frame regions, and showing them on `/dev/kinds`. Not an approved pass: no decision was written and [`AGENTS.md`](../../AGENTS.md) was not touched. What needs the owner is under "Proposed decisions".

## What was built

| #   | Asked             | Built                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Fluid tokens      | [`tokens/scale/fluid/steps.json`](../../tokens/scale/fluid/steps.json): a space scale and a text-size scale, each step a smallest and largest rem length, and a viewport range per axis. Parser `renderforge/fluid-scale` writes `space.inline.*`, `space.block.*`, `text-size.inline.*`, `text-size.block.*`; the tokens hold plain lengths and carry the range under `$extensions.renderforge.fluid`. Transform `renderforge/fluid-clamp` writes `clamp()` with `vi` or `vb`. |
| 2   | Layout kinds      | `stack` (direction, gap, align, justify), `cluster` (wrapping row), `layer` (content and anchored overlays sharing one named grid area; placed by alignment, raised by a z-index token), and `grid` extended: capped columns `two/three/four`, `fit` by item width, templates `split` and `media` with a `GridArea` unit. The grid is its own container.                                                                                                                        |
| 3   | Frame regions     | `frame` has a `shell` part: a grid whose areas hold header, navigation, main, side, and an `overlay` spanning every track at the bottom end. The frame root is a container; below `container.narrow` the areas fold into one column and the rail and panel borders turn. No breakpoint class is left in a layout component.                                                                                                                                                     |
| 4   | Developer screens | Every new unit declares examples, so `/dev/kinds` shows them with no change to the gallery. Seen in headless Chrome at 1400 and 640 pixels; the embedded frame example folds by its own width.                                                                                                                                                                                                                                                                                  |

Generator: [`layout.ts`](../../devtools/renderforge/layout.ts) adds layout keywords, the functions `areas`, `area`, `tracks`, `fit`, `columns`, `whole`, and `queries` on a part or variant. The rules are in [recipes and the resolver](../specs/coldlight-recipes.md#values). Tests: [`renderforge-fluid.test.ts`](../../src/test/devtools/renderforge-fluid.test.ts), the layout block of [`renderforge-recipes.test.ts`](../../src/test/devtools/renderforge-recipes.test.ts), [`layout.test.tsx`](../../src/test/coldlight/layout.test.tsx).

## Tests changed, and why

Each asserted a fact the change replaced on purpose; none was loosened to pass.

- `kinds.test.tsx`: the grid's column count is read from `data-columns`, not a `md:grid-cols-3` class; the embedded frame has five parts, the shell included.
- `resolver.test.ts`: the alphabetical list of valid kinds now has `cluster` after `card`.
- `generated.test.ts`: the selector and declaration checks also read rules inside a container query; the named shapes of the new layout functions are stripped like `depth()` already was; a new test allows only `@container (inline-size < Nrem)` at-rules.

## Broken on purpose

Each was broken in the repository, seen failing with `bun run tokens:check`, and restored with `git checkout`.

| Break                                                       | Result                                                    |
| ----------------------------------------------------------- | --------------------------------------------------------- |
| A frame query `below` written as `48rem`                    | RF300 at `frame.shell.queries.narrow.below`               |
| `grid-template-columns: repeat(3, 1fr)` in the layer recipe | RF300 at `layer.root.base.grid-template-columns`          |
| A fluid step's smallest value written as `32px`             | RF100, naming `scales.space.vast.min` and the rem pattern |

## Proposed decisions

1. **Fluid scales are a scale tier formula**, like the chroma scale: authored as bounds, expanded by a parser, made CSS by a transform. A native platform omits the transform and reads the bounds from `$extensions`.
2. **Layout belongs in recipes, not Tailwind**, for kinds whose job is layout: areas, tracks and gaps are then tokens a section style can change. Tailwind stays for one-off arrangement inside a component.
3. **Components fold by container, never by viewport.** A query's width is a component token pointing at `container.*`.
4. **Layout gaps use row-gap from the block scale and column-gap from the inline scale**, so a gap tracks the axis it separates.
5. A ledger row for the new parser, transform and recipe vocabulary, once the owner accepts them (the ledger was outside this branch's reach).

## Rough

- `columns(count, floor, gap)` takes the roomy gap; with the snug density the true gap is smaller, so the formula is slightly conservative. It never overflows.
- The text-size scale is built but no kind reads it yet; heading and text keep their fixed sizes.
- The frame overlay has no surface of its own: whatever is put in it brings its look. Pointer events pass only where the overlay's own box is.
- Grid templates are a fixed vocabulary (`split`, `media`; areas `lead`, `main`, `aside`, `figure`). A new layout is a recipe edit.
- Container query widths are written as the token's resolved rem, because a query cannot read a variable; a section style cannot move a fold point.
- The recipe test "RF900: a recipe or a hue changed without a rebuild" timed out once at 5 s under full-suite load and passed alone; it predates this branch.

## Not verified

- Layout in browsers other than headless Chrome; `vi` and `vb` units and container queries were not checked in Safari or Firefox.
- The fold of the real `/dev` frame between 640 and 1400 pixels, other than at those two widths.
- Screen-reader reading order when the frame folds (the DOM order is unchanged, so it should hold).
- Merging with the motion, media and dependency branches.
