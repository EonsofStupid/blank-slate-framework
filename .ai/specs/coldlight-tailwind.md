<!-- kind: spec | parent: coldlight.md | owner: project | status: enforced -->

# Tailwind on ColdLight tokens

Tailwind stays, on its latest v4, as a layout tool whose every class names a token. Part of [the ColdLight spec](coldlight.md). Plan that built it: [agents-tailwind](../plans/agents-tailwind.md).

## Theme

RenderForge writes Tailwind's theme. Format `renderforge/tailwind-theme` in [`tailwind.ts`](../../devtools/renderforge/tailwind.ts) writes [`src/styles/theme.css`](../../src/styles/README.md), which the stylesheet entry imports once, straight after Tailwind.

- The block is `@theme inline` and starts with `--*: initial`: Tailwind's palette, spacing, type, shadow, breakpoint and container defaults are gone, so `bg-blue-500`, `gap-4`, `shadow-md` and `md:` make nothing.
- Each namespace is filled from tokens by the `tailwind` option in [`style-dictionary.config.mjs`](../../style-dictionary.config.mjs): a list of `{ pattern, namespace, tier?, type?, static? }`. A `*` in the pattern becomes the key: `space.*` makes `--spacing-inline-base`, so `gap-inline-base`.
- A value is the token's own variable, `var(--cl-…)`, so a section style or theme that re-points the token reaches the utility. A `static` mapping writes the resolved rem length instead, for container queries, which cannot read a variable.
- Colours are the semantic tier only: `bg-surface-page`, `text-text-muted`. A hue step is reached through a semantic token, never named in a class.

| Namespace                     | From                                  | Example class                       |
| ----------------------------- | ------------------------------------- | ----------------------------------- |
| `color`                       | semantic colour tokens                | `bg-surface-raised`                 |
| `spacing`                     | `space.inline.*`, `space.block.*`     | `gap-inline-base`, `py-block-roomy` |
| `text`                        | `text-size.*`, `font-size.*`          | `text-inline-body`                  |
| `font`, `font-weight`         | `font-family.*`, `font-weight.*`      | `font-mono`                         |
| `leading`, `radius`, `blur`   | primitives; `shape.corner-*` as radii | `rounded-control`                   |
| `transition-duration`, `ease` | `duration.*`, `easing.*`, `motion.*`  | `duration-enter`                    |
| `aspect`                      | `ratio.*`                             | `aspect-wide`                       |
| `container` (static)          | `container.*`                         | `max-w-wide`, `@compact:flex-row`   |
| `default-*`                   | `type.family`, base duration, easing  | (preflight)                         |

No viewport breakpoint and no shadow is mapped: no token defines one. A component folds by container ([recipes](coldlight-recipes.md#values)).

## Layout only

In `src/lib/coldlight/` and `src/domain/`, a class in a `className` or `layout` string is a layout utility. Fitness rule `style/tailwind-layout-only` ([`style.ts`](../../devtools/fitness/checks/style.ts)) refuses a class that sets a colour, type, shadow, other look (border, outline, ring, radius, opacity, filter) or motion, and any class with an arbitrary value in brackets, behind any variant. `text-left`, `border-collapse` and `outline-hidden` are layout and allowed. Routes are not checked yet.

## Checks

| Must                                                           | Check                                                                                                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Every mapping matches a token, once, and statics are rem       | RF500; [`renderforge-tailwind.test.ts`](../../src/test/devtools/renderforge-tailwind.test.ts)          |
| `theme.css` equals what the build writes                       | RF900, same test                                                                                       |
| Tailwind's own scales make nothing; token classes resolve      | [`tailwind.test.ts`](../../src/test/coldlight/tailwind.test.ts), which compiles the real entry         |
| Every class the code writes makes a rule                       | same test                                                                                              |
| No look, motion or arbitrary value in ColdLight or domain code | `style/tailwind-layout-only`; [`fitness-style.test.ts`](../../src/test/devtools/fitness-style.test.ts) |
