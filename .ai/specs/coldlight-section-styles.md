<!-- kind: spec | parent: coldlight.md | owner: project | status: enforced -->

# Section styles

How a region of a page restyles every component inside it without anyone writing CSS. Part of [the ColdLight spec](coldlight.md). Decision: [0022](../decisions/0022-section-styles.md). Term: [the lexicon](../lexicon/styling-contract.md).

Practice elsewhere is the same idea done by hand: a class or attribute on a container that redeclares CSS variables. Here the block is generated, and two traps of the hand-written version are closed by the build: see [what is generated](#what-is-generated).

## How it reaches a component

A kind's tokens are declared on its own element ([recipes](coldlight-recipes.md#what-is-generated)), and they point at shared tokens. A section style re-points those shared tokens on an ancestor, so each kind inside computes its own tokens from the style's values. No kind knows any style by name.

A kind can only follow what it reads. Shape, depth, material and type reach a kind through these purposes in [`tokens/semantic/style.json`](../../tokens/semantic/style.json):

| Category | Purposes                                                         | Read by                                    |
| -------- | ---------------------------------------------------------------- | ------------------------------------------ |
| Shape    | `shape.corner-field`, `corner-control`, `corner-surface`, `line` | button, region, select, text-field         |
| Depth    | `depth.offset-x`, `offset-y`, `blur`, `color`                    | the same four, through `depth()`           |
| Material | `material.strength`, `blur`, `edge`, `edge-light`, `edge-dark`   | the same four; blur on region and the list |
| Type     | `type.family`, `type.weight-control`                             | region and the select's list; controls     |

Outside any section the purposes hold the look the kinds had before: no shadow, full strength, no blur.

## Shape

```json
{ "style": "retro", "set": { "shape.line": "{stroke.heavy}", "type.family": "{font-family.mono}" } }
```

- One file per style in [`tokens/section-styles/`](../../tokens/section-styles/README.md), named after its `style`.
- `set` maps a token path to a reference. The token exists and is not a component token.

A file that breaks this fails with RF401.

## Values

A value is a reference to one existing token, outside `tokens/component/`, of the same `$type` as the token it sets, and nothing else. A number, a length, a color, a CSS variable, a token of another type, the token itself or a token built on it fails with RF400. A new raw value is a new primitive.

## Distinct

The `categories` option in [`style-dictionary.config.mjs`](../../style-dictionary.config.mjs) names the required categories and the token groups in each: shape, depth, material, type. Every style sets at least one token in each, and every two styles differ in each. Spelling out the default counts as leaving it alone. A style that fails either fails with RF402, so a style cannot differ from another by color alone.

## What is generated

[`src/styles/section-styles.css`](../../src/styles/README.md), in the cascade layer `coldlight`: one block per style, `[data-cl-section-style="<name>"]`, holding variables only.

- **Every block declares the same variables.** What a style leaves alone is written back to the value from outside any section. A style nested in another therefore takes nothing from it.
- **A token built on a re-pointed token is declared again in every block.** A variable is computed where it is declared, so one declared on the page root would keep the root's value inside the section.

[`generated/section-styles.ts`](../../src/lib/coldlight/generated/README.md): the attribute name and the style names, for the resolver.

## At run time

- `renderForge({ ..., sectionStyle })` checks the name against the generated list and returns the attribute. An unknown name throws with the valid ones.
- `Region` takes `sectionStyle`. It marks itself and names the style for what it renders.
- A part drawn outside its section, such as the select's list at the end of the page, reads that name and carries the attribute itself. Without this an open list would be unstyled.

## Not covered

- A style re-points tokens. It does not choose another recipe or preset for a kind; the lexicon's wider meaning is open.
- The accent button keeps its glow in every style, and glass blur shows only over something that is not one flat color.
- What the styles look like is proven in a browser run, recorded with the pass. jsdom does not evaluate the cascade.

Each is an item in [the ColdLight parking lot](../parking-lot-coldlight.md).

## Checks

| Must                                                               | Check                                                                                                                   |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| A style holds references only, in the right shape, and is distinct | RF400, RF401, RF402; [`renderforge-section-styles.test.ts`](../../src/test/devtools/renderforge-section-styles.test.ts) |
| The committed blocks hold variables only, the same set in each     | [`src/test/coldlight/generated.test.ts`](../../src/test/coldlight/generated.test.ts)                                    |
| The resolver refuses an unknown style                              | [`src/test/coldlight/resolver.test.ts`](../../src/test/coldlight/resolver.test.ts)                                      |
| A region marks itself; a detached part carries the nearest style   | [`src/test/coldlight/components.test.tsx`](../../src/test/coldlight/components.test.tsx)                                |
| The screen shows each style, and each opened list carries its own  | [`src/test/domain/section-lab.test.tsx`](../../src/test/domain/section-lab.test.tsx)                                    |
