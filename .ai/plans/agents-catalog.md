<!-- kind: plan | parent: README.md | owner: project | status: proposed -->

# Agents: the kind generator and the static catalog

Built on 2026-12-20 on branch `agents/catalog`, beside parallel branches that own interactive controls and overlays. Scope: the golden path for adding a kind, a conformance suite every kind passes, and the non-interactive part of the catalog. Not an approved pass: no decision was written and [`AGENTS.md`](../../AGENTS.md) was not touched.

## What was built

| #   | Asked          | Built                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Kind generator | `bun run new kind <name>` ([`kind.ts`](../../devtools/scaffold/kind.ts), templates in `devtools/templates/kind/`, the `kind` section of [`scaffold.config.json`](../../scaffold.config.json)) writes the component tokens, the recipe, the component built with `defineUi` with an example, a test, and three lines in `index.ts`, then runs the token build and `gen`. The new kind is on `/dev/kinds` with no hand edit.                     |
| 2   | Conformance    | [`conformance.test.tsx`](../../src/test/coldlight/conformance.test.tsx) runs over every kind in the generated recipes: recipe valid and reading only its own declared tokens; the code that draws it holds no color, length, arbitrary Tailwind value or Tailwind look class; an example draws it as a root; every unit's examples render; every component carries `data-cl-component` on its outermost element; the gallery draws every kind. |
| 3   | Fitness rule   | `kind/complete` ([`checks/kind.ts`](../../devtools/fitness/checks/kind.ts), registry entry, [`fitness-kind.test.ts`](../../src/test/devtools/fitness-kind.test.ts)): a name seen as a token file, a recipe or `kind: "<name>"` in a component or pattern must have all three. Proven to fire and to reach BeBop with the remediation.                                                                                                          |
| 4   | Catalog        | Built only with the generator, then filled in: badge, avatar, divider, skeleton, progress, meter, breadcrumb, pagination, alert, quote, figure, list, kbd, code, tag. Each has its own test in `src/test/coldlight/kind/`.                                                                                                                                                                                                                     |

Accessibility, written here rather than borrowed: progress is `progressbar` named by its visible label, with no value and `aria-busy` when indeterminate; meter is `meter` with the HTML meter's good, fair and poor rule; breadcrumb is a named `nav` with an ordered list and the last step `aria-current="page"` as text; pagination is real links with the current page marked; alert is a `status` region that never takes focus; avatar is `img` named for its person; skeleton is hidden from screen readers; a named code block is a focusable region so it scrolls by keyboard; a list with no marker keeps `role="list"`.

## Did any kind need a hand edit outside its own files?

The generator itself never did. Filling in the kinds needed three shared changes that are not the generator's job:

- `Box` in [`primitives/index.tsx`](../../src/lib/coldlight/primitives/index.tsx) takes more tags and a few ARIA props; `ValuePrimitive` and `PortraitPrimitive` are new in `primitives/catalog.tsx`.
- `disc` and `decimal` are recipe keywords in [`recipes.ts`](../../devtools/renderforge/recipes.ts), for list markers.
- [`tokens/semantic/status.json`](../../tokens/semantic/status.json): info, success, warning and danger colors.

Progress and meter fill by `flex-grow` reading a number token that the component overrides with a `--cl-` variable, so no new recipe function was needed.

## Tests changed, and why

- `components.test.tsx`: live `Text` is now itself the `status` element instead of an unpainted wrapper, so the test reads the tone from the status element.

## Proposed decisions

1. **A kind starts from the generator.** The task route "Adding a ColdLight kind" points there; `kind/complete` and the conformance suite hold the result.
2. **Status colors are semantic tokens** (`status.<tone>.background|line|strong|text`), so a theme can move them as a set.

## Rough, or not verified

- `Select` and `Table` are listed in the suite's `NOT_YET`: their outermost element carries no kind. The list only shrinks: a listed one that passes fails until taken off.
- The indeterminate progress bar is a muted full track with no animation; motion belongs to the motion branch.
- Not looked at in a browser; jsdom does not evaluate the cascade.
- `index.ts` lines are kept sorted, but five branches add kinds there: expect merge conflicts in that file only.
