<!-- kind: spec | parent: coldlight.md | owner: owner | status: partial -->

# ColdLight milestones

The first milestones of [the ColdLight spec](coldlight.md). One at a time; each stops at its acceptance list.

| #   | Milestone                    | State                                                                                                                         |
| --- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | Token pipeline               | built in Pass 3a; acceptance in [its record](../plans/pass-3a.md)                                                             |
| 2   | Resolver                     | built in Pass 3b; [its record](../plans/pass-3b.md)                                                                           |
| 3   | First primitive and recipe   | built in Pass 3b, with six more kinds; same record                                                                            |
| 4   | One BeBop feedback path      | built earlier, in Pass 2 and 2b: [the feedback test](../plans/bebop-feedback-test.md), [the proof](../plans/pass-2b-proof.md) |
| 5   | Section styles               | built in Pass 4a; [its record](../plans/pass-4a.md). How it works: [section styles](coldlight-section-styles.md)              |
| 6   | First template and the frame | built in Pass 5a; [its record](../plans/pass-5a.md), [decision 0024](../decisions/0024-showcase-frame-and-kinds.md)           |
| 7   | Unit folders and the frame   | built in Pass 7a; [its record](../plans/pass-7a.md). How it works: [kinds, units and the frame](coldlight-kinds.md)           |

## Rules for every milestone

1. Where Lovable, TanStack Start or Style Dictionary has a convention, it is used unchanged. An instruction that conflicts with one is reported, not worked around.
2. Style values live in [`tokens/`](../../tokens/README.md) only.
3. Generated files are never edited by hand: `src/styles/tokens.css` and everything in `src/lib/coldlight/generated/`.
4. One milestone at a time. Work stops at a milestone's acceptance list and reports every item.
5. A step is not skipped because a later step seems to cover it.
6. A dependency or a decision is added only through an approved plan.

## Milestone 1: token pipeline

Tokens, the Style Dictionary config, the RenderForge hooks and the three scripts are installed; the entry stylesheet imports the generated file once; the home page takes its background and text color from `--surface-page` and `--text-primary`.

Acceptance: the rule tests pass; `tokens:build` writes three files and exits 0; `tokens:check` reports the files fresh; a raw value in a semantic token fails with RF002; a hand edit to the generated stylesheet fails with RF900; the preview shows the token colors; the route that produced the committed files is stated.

## Milestone 2: resolver

Built. How it works now: [recipes and the resolver](coldlight-recipes.md). The steps below are the owner's original text.

1. First, test whether an element with an inline `style` that sets only CSS variables is flagged by any Lovable check. Report the result before writing the resolver.
2. Implement `renderForge({ kind, preset, state })` in `src/lib/coldlight/resolver/` returning `{ kind, dataAttrs, cssVars }`.
3. The function is pure: no DOM, no hooks, no imports from `react`.
4. Every CSS variable it returns is a `var()` chain with a fallback, built from names in the manifest.

Acceptance: tests run under Node with no browser; the same input always returns the same output; a preset name not in the manifest fails with a message that lists the valid names.

## Milestone 3: first primitive and recipe

1. Add component tokens for `button` under `tokens/component/`.
2. Add `tokens/recipes/button.json`: base preset, variants, states.
3. Add the `button` primitive in `src/lib/coldlight/primitives/`: keyboard and focus behavior, no styling.
4. Add the `button` component in `src/lib/coldlight/components/`: the primitive plus the resolver's output.

Acceptance: the button is operable by keyboard; every visual value traces to a token in the manifest; no raw value appears in the component file.

## Milestone 4: one BeBop feedback path

An import-boundary check that fails the build with the rule id, the file and the fix, broken on purpose to see whether the message is read and the code fixed. Done before this spec arrived; the results are in the two records linked above.

## Not confirmed

Each of these is an item in [the parking lot](../parking-lot.md): whether the token build runs in Lovable's publish build; whether a failed build's message reaches Lovable's agent on its own; and the GitHub workflow that would regenerate token output, which is not installed.

## Verified

Outside Lovable, by the owner: the three scripts pass with Style Dictionary 5.8.1 on Node 22, bun 1.4.4 and pnpm. In this project: see [the Pass 3a record](../plans/pass-3a.md).

## Milestone 8: library batch one

Eight kinds, six behaviour primitives, generated names and types, a completeness contract, admin integration and visible state matrices. Built in [Pass 7b](../plans/pass-7b.md); acceptance and limits are in its proof.
