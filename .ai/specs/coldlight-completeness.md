<!-- kind: spec | parent: coldlight-kinds.md | owner: project | status: enforced -->

# Kind completeness

A kind is complete when its recipe, props and examples agree. Decision [0033](../decisions/0033-kind-completeness.md). Batch 1 and its proof: [Pass 7b](../plans/pass-7b.md).

## Generated and authored

`new:kind` writes the fixed starting file set. The behaviour wiring is authored; CSS, catalogue, parts, axes, preset and state types are generated from the recipe. `<Kind>Axes` is an alias into the generated `KindShapes` table. New props schemas enumerate the runtime `RECIPES` axes, so there is no second list of variant names.

The library's behaviour-only folders use the same scaffolder: `node devtools/scaffold/cli.ts new-unit primitive <name>`.

## Rules

| Rule               | Proves                                                                              | Runs                               |
| ------------------ | ----------------------------------------------------------------------------------- | ---------------------------------- |
| RF302              | Every component token is consumed by a recipe, bindable, or declared under `layout` | RenderForge component-rules format |
| RF303              | Every recipe state belongs to the behaviour state vocabulary                        | Same                               |
| kind/part-drawn    | Every declared part appears when the unit examples render                           | Rendered contract                  |
| kind/variant-drawn | Every variant value appears in an example                                           | Same                               |
| kind/state-reached | Actual interaction or state props reach every declared state                        | Same                               |
| kind/props-match   | The props schema enumerates exactly each recipe axis                                | Same                               |

The rendered contract is [`completeness.test.tsx`](../../src/test/coldlight/completeness.test.tsx), over every recipe and its unit; missing units fail. It opens select popovers, focuses, hovers, presses and clicks controls; it never adds an attribute by hand. Props such as disabled, selected and invalid also count as reachable states when their examples render.

`devtools/bebop/kinds.ts` runs the contract in Vitest and emits SARIF; it imports nothing from app source. BeBop attaches the registered XML correction. If the contract cannot run, the tool fails rather than reporting zero findings.

## Layout tokens

`layout` is an optional array of component token paths. Its entries must exist. It declares values consumed for geometry outside recipe CSS: the frame's dimensions and layers, and the wheel's numeric radii. Hue-preview's step tokens are bindable, consumed when its swatches point at them.

## Visual simulation

`/dev/kinds` shows examples and a labelled, expandable state matrix for each kind. Matrix cells explicitly force attributes for side-by-side visual comparison. These are not proof of behaviour; the contract and native browser interactions are.

`/dev/patterns` draws every kind inside retro, glass and flat. Shared semantic slots restyle them; no per-style copy of a kind exists.

## Limits

- RF303 validates a common state vocabulary, not a per-primitive ownership map. The rendered contract is what proves the kind can reach it.
- RF302 reads recipe references. `layout` entries are checked for existence, not for a code reference; the existing frame test proves its layout names.
- Part and state coverage is per kind, not every part/state cross-product. Presets are covered through their variant values, not every multi-axis combination.
- CheckboxGroup has no surface of its own; its contained checkboxes provide the styled control.
- jsdom does not evaluate CSS. Computed style comparisons and screenshots are separate browser proof, not a visual gate.
