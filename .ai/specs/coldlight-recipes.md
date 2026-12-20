<!-- kind: spec | parent: coldlight.md | owner: project | status: enforced -->

# Recipes and the resolver

How a component gets its look without anyone writing CSS. Part of [the ColdLight spec](coldlight.md). Decision: [0017](../decisions/0017-recipes-generate-component-rules.md).

Practice elsewhere is a hand-written stylesheet per component that reads only variables. Here that stylesheet is generated, because a rule nobody writes cannot hold a raw value.

## The four files of a kind

| File                                      | Holds                                                                |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `tokens/component/<kind>.json`            | The kind's values, each a reference to a semantic or primitive token |
| `tokens/recipes/<kind>.json`              | Which property of which part reads which of those tokens             |
| `src/lib/coldlight/primitives/`           | Behavior and accessibility; no look                                  |
| `src/lib/coldlight/components/<kind>.tsx` | The primitive plus the resolver's output, built with `defineUi`      |

Start a kind with `bun run new kind <name>`: it writes these files, a test and the `index.ts` lines, and builds, so the kind is on `/dev/kinds` at once. Checks: `kind/complete` for missing files; [the conformance suite](../../src/test/coldlight/conformance.test.tsx) runs every kind.

## Shape

```json
{
  "component": "button",
  "presets": { "accent": { "tone": "accent" } },
  "bindable": [],
  "parts": {
    "root": {
      "base": { "background-color": "{button.background}" },
      "states": { "hovered": { "background-color": "{button.background-hover}" } },
      "variants": { "tone": { "accent": { "base": {}, "states": {} } } }
    }
  }
}
```

- The file is named after its component and has a `root` part.
- A state is a boolean data attribute: `hovered` selects `[data-hovered]`. ColdLight sets these: its [interaction core](../../src/lib/coldlight/primitives/interactions/README.md) and its [overlay primitives](../../src/lib/coldlight/primitives/overlay/README.md). React Aria still does for the color wheel and the table's sort button, the only kinds not yet moved off it.
- A variant is a valued data attribute: `tone: accent` selects `[data-tone="accent"]`.
- A preset names a set of variant choices. `bindable` lists tokens one element may point elsewhere.
- `detached: true` on a part means it is drawn outside the root, such as a popover.
- `enter` and `exit` on a part hold its look before it has entered and once it is leaving. They select `[data-entering]` and `[data-exiting]`, which the primitive sets (an overlay keeps a leaving element until its transition ends), and `enter` is also written as `@starting-style` for an element nothing marks.

A file that breaks the shape fails with RF301.

## Values

What a recipe value may be, and the rules that check it, are in [recipe values](coldlight-recipe-values.md).

## What is generated

[`src/styles/components.css`](../../src/styles/README.md), one cascade layer named `coldlight`:

- The kind's tokens, declared on the kind's root and its detached parts, not on `:root`. A token that references `accent.base` is therefore resolved where the component is drawn, so an accent or a material set on an ancestor reaches it.
- One rule per part, state and variant. The root is `[data-cl-component="<kind>"]:not([data-cl-part])`; a part is `[data-cl-component="<kind>"][data-cl-part="<part>"]`.
- Per part with `enter` or `exit`: a `[data-entering]` rule, a `[data-exiting]` rule and an `@starting-style` block.
- Last, one `@media (prefers-reduced-motion: reduce)` block that points every duration token of every kind at `motion.reduced.duration`, on the elements that declare it. A kind with a duration and no such token is RF303.

[`generated/recipes.ts`](../../src/lib/coldlight/generated/README.md): parts, variant axes, presets, states and bindable fallbacks per kind, for the resolver.

## The resolver

`renderForge({ kind, part, preset, variants, state, bind })` in [`src/lib/coldlight/resolver/`](../../src/lib/coldlight/resolver/README.md) returns `{ kind, dataAttrs, cssVars }`.

- Pure: no DOM, no hooks, nothing from React.
- Every name is checked against `generated/recipes.ts`. An unknown one throws with the valid names.
- `cssVars` is empty unless `bind` points a bindable token at another token; the value is then a `var()` chain that falls back to what the token references today.

## Inline styles

An element's `style` prop is given `clStyle(...)` and nothing else. `clStyle` accepts only names starting with `--cl-` and throws on any other. Values computed at run time, such as a previewed ramp, travel this way. Fitness rule `style/inline-style` fails on any other `style` prop in `src/`, except in [the React Aria adapter](../../src/adapters/aria/README.md), which must hand the library a style object to remove two colors.

## Not covered

- The check reads text, not syntax: a style object held under another name and spread onto an element is not seen.
- Tailwind classes are checked by [their own rule](coldlight-tailwind.md#layout-only).

## Checks

| Must                                                            | Check                                                                                                        |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| A recipe holds names only, in the right shape                   | RF300, RF301; [`renderforge-recipes.test.ts`](../../src/test/devtools/renderforge-recipes.test.ts)           |
| A transition names what its part sets and reads typed tokens    | RF302, RF303; same test, and [`motion-generated.test.ts`](../../src/test/coldlight/motion-generated.test.ts) |
| The committed stylesheet holds variables and keywords only      | [`src/test/coldlight/generated.test.ts`](../../src/test/coldlight/generated.test.ts)                         |
| The resolver is pure and refuses unknown names                  | [`src/test/coldlight/resolver.test.ts`](../../src/test/coldlight/resolver.test.ts)                           |
| Every component passes the UI contract and sets no color inline | [`src/test/coldlight/components.test.tsx`](../../src/test/coldlight/components.test.tsx)                     |
| Every kind is whole and passes one suite                        | `kind/complete`; [`conformance.test.tsx`](../../src/test/coldlight/conformance.test.tsx)                     |
| A `style` prop carries variables only                           | `style/inline-style`; [`fitness-style.test.ts`](../../src/test/devtools/fitness-style.test.ts)               |
