<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Agents: motion-native

Built on 2026-12-20 on branch `agents/motion-native`, on top of [agents-motion](agents-motion.md). Motion is absorbed into ColdLight: the `motion` npm package is gone and ColdLight plays its springs, presence and layout moves itself. Not yet reviewed by the owner. Nothing here is a decision.

## What was built

| #   | Asked            | Built                                                                                                                                                                                                                                                                                                       |
| --- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Spring solver    | `src/lib/coldlight/motion/spring.ts`: closed-form unit-mass spring from the tokens' duration and bounce (the same reading the motion library used, so tokens carry over), settle time from the envelope, sampling, and a CSS `linear()` curve. No imports; Node strips it, so the token build loads it too. |
| 2   | Presence         | `presence.ts` (states and looks) and `SpringPresence` in `react.tsx`: the child stays mounted until its exit animation finishes; a child present on first render does not play its entry.                                                                                                                   |
| 3   | Layout (FLIP)    | `flip.ts` (invert, mix, transform) and `LayoutScope` / `LayoutItem` in `react.tsx`. The scope measures every item before a re-render (where it is seen, mid-move included) and plays each moved item from its old box to its new one. An item outside a scope compares with its box at the last render.     |
| 4   | Playing          | `play.ts`: Web Animations API; a spring plays as one `linear()` curve, or as sampled keyframes where the browser has no `linear()`. Reduced motion: no transform at all, only opacity over the reduced-motion time; at zero (today's token) the result is instant and nothing is animated.                  |
| 5   | Adapter replaced | `src/adapters/motion/` deleted. `primitives/motion.tsx` imports `../motion` with the same names, so `MotionStack` and the primitives' surface are unchanged. `springTransition` (library-shaped) became `planMotion`.                                                                                       |
| 6   | Package removed  | `motion` out of `package.json`, `bun.lock` (with framer-motion, motion-dom, motion-utils) and `dependencies.plan.json`; the generated dependency register rebuilt.                                                                                                                                          |
| 7   | CSS springs      | RenderForge format `renderforge/spring-curves` writes `src/styles/springs.css`: `--cl-motion-spring-curve`, `--cl-motion-spring-settle` and the same for `layout`, sampled by the same `spring.ts`. Imported from `src/styles.css`; listed as generated in `fitness.config.json`.                           |
| 8   | Tests            | `src/test/coldlight/motion-engine.test.tsx` (solver values, settle, overshoot, zero bounce, presence keeps the node, FLIP old box to new, reduced is instant), `src/test/devtools/renderforge-springs.test.ts`.                                                                                             |

## Lint and governance changed on purpose

- `biome.json`: the `motion`/`framer-motion` `boundary/library-owner` pattern removed from every override, and the `src/adapters/motion/**` override removed. There is no owning folder any more; adding the package back fails the dependency register (no plan entry).
- `biome.json` `files.includes` and `.ai/reference/biome.md`: `src/styles/springs.css` ignored by name like the other generated CSS; `fitness.config.json` lists it as generated.
- `src/test/governance/boundaries.test.ts`: the two `motion` rows left the library table; the "other folder" and "import an adapter by its entry" examples now use `flow`/`table` and `state`.
- `src/test/governance/dependencies.test.ts`: the real-plan test uses `jotai` instead of `motion`.
- `src/test/coldlight/motion-generated.test.ts`: the lint fence tests became "no animation library in package.json, none imported in the source, no adapter folder".
- `src/test/coldlight/motion.test.tsx`, `motion-reduced.test.tsx`: import the engine; assert `planMotion` instead of the library's transition shape.
- `src/test/devtools/renderforge.test.ts`: fresh-check count 9 to 10 (springs.css).

## Decisions I would propose

- ColdLight owns motion; decision 0013's `src/adapters/motion/` line is superseded. A numbered decision should say so.
- `motion/` sits between `generated/` and `resolver/` in ColdLight's folder order and imports nothing from ColdLight. The nested `src/lib/coldlight/AGENTS.md` order list should add it (not edited here: AGENTS files are outside this brief).
- Whether a retired package should keep a lint ban ("ColdLight plays motion itself") as well as the register check.
- A DTCG type for a spring curve, so a recipe can point `transition-timing-function` at `--cl-motion-spring-curve` with RF303 still typing it. Today the variables exist and nothing uses them.

## What is rough

- Showing again mid-exit cancels the exit and enters from the hidden look, a visible jump; the library reversed from where it was.
- A layout move that changes size scales the element, so its children stretch during the move; there is no scale correction for children.
- Only items registered with a `LayoutScope` are measured when the scope re-renders; a sibling change that does not re-render the scope is not seen.

## Not verified

- Nothing was watched in a browser: not the spring, not the glide on `/dev/kinds`, not `linear()` support detection, not the sampled-keyframe path in a browser without `linear()`. jsdom has no layout and no Web Animations API; both were stubbed in tests.
