<!-- kind: spec | parent: coldlight-recipes.md | owner: project | status: enforced -->

# Recipe values

Split from [recipes and the resolver](coldlight-recipes.md) to keep each file under its size cap.

A recipe value is one of four things, and nothing else:

1. A reference to a component token of the same kind: `{button.background}`.
2. A keyword from the list in [`recipes.ts`](../../devtools/renderforge/recipes.ts): `none`, `solid`, `transparent`, `pointer` and a few more.
3. A function from the same file whose arguments are all references: `blur(a)`, `mix(color, strength)`, `glow(color, spread)`, and `depth(edge, light, dark, x, y, blur, color)` for two inner edges and a cast shadow.

4. A layout function from [`layout.ts`](../../devtools/renderforge/layout.ts): `areas(a b / c d)` and `area(a)` name grid areas, `tracks(...)` lists tracks as references, `fill` or `fit`, `fit(floor)` and `columns(count, floor, gap)` write auto-fitting columns, `whole()` spans an axis.

A part or a variant may also hold `queries`: `{ "narrow": { "below": "{kind.token}", "base": { ... } } }` restyles it while the nearest container is narrower than that token. A query cannot read a variable, so the build writes the token's resolved length, which must be in rem. A component is never given a viewport breakpoint.

A number, a length, a color, a token of another kind or tier, or an unknown word fails with RF300. CSS syntax such as `color-mix` is written by the build, never stored in `tokens/`.

Motion is the one exception to "one value": `transition-property` holds property names separated by commas, each one a property the same part sets somewhere in the recipe (RF302). `transition-duration` and `transition-delay` read a `duration` token and `transition-timing-function` a `cubicBezier` token (RF303). A raw time or curve is RF300.
