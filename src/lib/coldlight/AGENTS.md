# Rules inside src/lib/coldlight/

Adds to the root rules; repeats none of them. Overview: [README.md](README.md).

- Child folders import only from the ones before them: color, generated, resolver, primitives, components, patterns, templates.
- A component takes data through props. It never fetches, and never imports a feature or a route.
- Colors, type, spacing and shadows come from a recipe, never from a class or a `style` prop. Tailwind classes here are for layout only, each named after a token. Check: `style/tailwind-layout-only`.
- A `style` prop is given `clStyle()` and nothing else. Check: `style/inline-style`.
- `color/chroma.ts` has no imports and no TypeScript that Node cannot strip: the token build loads it directly.
- Nothing in `generated/` is edited by hand.
