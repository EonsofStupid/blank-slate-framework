<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Agents: motion

Built on 2026-12-20 on branch `agents/motion`, from a brief handed to a parallel agent: ColdLight animates through generated CSS first, and uses the `motion` package only for what CSS cannot do. Not yet reviewed by the owner. Nothing here is a decision.

## What was built

| #   | Asked         | Built                                                                                                                                                                                                                                                                                                                                                                            |
| --- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Motion tokens | `tokens/primitive/motion.json`: durations none to long, five `cubicBezier` curves, bounce and presence numbers. `tokens/semantic/motion.json`: roles enter, exit, emphasis, press, hover, focus, reduced, spring, layout, hidden, shown, each a reference.                                                                                                                       |
| 2   | Generator     | Recipes may hold `transition-property`, `transition-duration`, `transition-timing-function` and per-part `enter` and `exit`. The build writes `[data-entering]`, `[data-exiting]` and `@starting-style`, and one reduced-motion block, all inside the `coldlight` layer. `numbers.ts` also holds `DURATIONS` (seconds) and `EASINGS`. New file `devtools/renderforge/motion.ts`. |
| 3   | New rules     | RF302 `recipe-transition-property-is-set`, RF303 `recipe-motion-token-typed`, each with a registry entry and tests. A raw time or curve in a recipe is the existing RF300.                                                                                                                                                                                                       |
| 4   | Applied       | Transitions on button (and a press scale), link, card (fades in), select control, item and popover (opens and closes), text-field focus. Recipes and component tokens only; no component file changed.                                                                                                                                                                           |
| 5   | Adapter       | `src/adapters/motion/index.tsx`: `SpringPresence`, `LayoutScope`, `LayoutItem`, `springTransition`, `usePrefersReducedMotion`. It holds no value; `src/lib/coldlight/primitives/motion.tsx` hands it generated tokens. Used once: the `MotionStack` pattern, drawn on `/dev/kinds`.                                                                                              |
| 6   | Tests         | `src/test/devtools/renderforge-recipes.test.ts` (motion block), `src/test/coldlight/motion.test.tsx`, `motion-reduced.test.tsx`, `motion-generated.test.ts`.                                                                                                                                                                                                                     |

## Broken on purpose

Each was broken in the repository, seen failing with its fix text, and restored.

| Break                                                      | Result                                          |
| ---------------------------------------------------------- | ----------------------------------------------- |
| `transition-duration: "120ms"` in the button recipe        | RF300 at `button.root.base.transition-duration` |
| `transition-property: "color, margin"` in the link recipe  | RF302 at `link.root.base.transition-property`   |
| Card's `transition-duration` read from `{card.padding}`    | RF303 at `card.root.base.transition-duration`   |
| `motion/react` imported in `src/lib/coldlight/components/` | lint `[bebop:boundary/library-owner]`           |

## Decisions I would propose

- CSS first, the library second: a recipe times every state change, and `src/adapters/motion/` is for springs and layout moves only. Worth a numbered decision beside [0013](../decisions/0013-library-adapters.md).
- A spring is described by two tokens, a duration and a bounce, not by stiffness and damping, because those are the two a person can judge by eye.
- Reduced motion sets durations to zero; it does not also remove the press scale or the enter fade. Whether it should is open.
- `transition-property` is the one recipe value that is a list. The governance test in `src/test/coldlight/generated.test.ts` was extended to read that one property as a list of names; it still refuses a number or a color there.

## What is rough

- Every card now fades in on mount through `@starting-style`, everywhere, including inside the motion stack, which springs it as well.
- `motion.shown.strength` is used for both the shown opacity and the shown scale, because both are one; two tokens would be clearer.
- The text field transitions its outline color, but its outline style switches from none to solid, so the outline appears at once.
- RF303 for a missing reduced-motion token names the recipe file, while the fix is in `tokens/semantic/`.
- No ledger row was written: the ledger is outside this branch's brief.

## Not verified

None of these was exercised; each should become an item in [the ColdLight parking lot](../parking-lot-coldlight.md) once the parallel branches are merged, so the numbers do not collide.

- Nothing was looked at in a browser: not the select popover opening and closing, not the spring, not the layout glide, not the reduced-motion block.
- That React Aria waits for the popover's exit transition before removing it was read in its source, not seen.
- `@starting-style` needs a current browser; older ones skip the fade, which was not tried.
- The spring and glide were tested in jsdom, which runs no layout: only that a child leaves and returns, and that the order changes.
