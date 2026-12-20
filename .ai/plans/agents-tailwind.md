<!-- kind: plan | parent: README.md | owner: project | status: proposed -->

# Agents: Tailwind on ColdLight tokens

Built on 2026-12-20 on branch `agents/tailwind`, beside parallel branches. Scope: Tailwind on its latest version, its theme written from the tokens, and the "layout only" rule enforced. Not an approved pass: no decision was written and [`AGENTS.md`](../../AGENTS.md) was not touched. The spec is [Tailwind on ColdLight tokens](../specs/coldlight-tailwind.md).

## What was built

| #   | Asked                | Built                                                                                                                                                                                                                                                                                                                                                          |
| --- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Latest Tailwind      | `npm view` on 2026-12-20: `tailwindcss` 4.3.5 and `@tailwindcss/vite` 4.3.5, the versions installed. No upgrade, so `package.json`, `bun.lock` and [`dependencies.plan.json`](../../dependencies.plan.json) are unchanged. The Lovable Vite wrapper already registers the plugin; [`vite.config.ts`](../../vite.config.ts) does not, and was left alone.       |
| 2   | `@theme` from tokens | Format `renderforge/tailwind-theme` writes [`src/styles/theme.css`](../../src/styles/README.md), imported once by the entry. `@theme inline`, defaults cleared with `--*: initial`, each namespace mapped by the `tailwind` option in the config. RF500 guards the mapping; RF900 covers the file like every other output.                                     |
| 3   | Layout-only check    | Fitness rule `style/tailwind-layout-only` with a registry entry, fix text and tests. Every class in ColdLight and domain code was moved onto token-named utilities (`gap-block-base`, `max-w-wide`, `min-w-inline-none`); the three viewport breakpoints and the one arbitrary value were replaced with the `Grid` kind (`columns="two"`, `template="media"`). |
| 4   | No default palette   | The reset removes every Tailwind default. A test compiles the real entry and proves `bg-blue-500`, `gap-4`, `max-w-5xl`, `shadow-md` and `md:flex` make nothing, and that every class the code writes makes a rule.                                                                                                                                            |

Token added: `container.wide` (64rem) in [`tokens/primitive/layout.json`](../../tokens/primitive/layout.json), for the page width `max-w-5xl` gave.

## Proposed decisions

1. **Tailwind's theme is generated from tokens and its defaults are cleared.** A class that names no token makes nothing; the test that every written class makes a rule catches the dead ones.
2. **Only semantic colours reach Tailwind.** Hue steps stay behind semantic tokens, so no class can pick `amber-500`.
3. **The check refuses more than colour, type and shadow:** also borders, radius, opacity, filters and motion, because each of those is a look a recipe owns. Only layout is left.
4. **Layout utilities stay allowed in ColdLight components for now, and move into recipes kind by kind.** Recommended end state: a kind's own arrangement (button content row, card column, field label stack, frame header) is its recipe, as the layout kinds already are; a component then passes no `layout` string, and the rule can be narrowed to `src/lib/coldlight/` with no Tailwind at all. Not done here because those files belong to the component and form-control work running in parallel; doing it now would collide. Domain and route code keep layout utilities, preferring layout kinds.
5. **Routes** are not checked yet (only `__root.tsx` writes classes, all layout). Adding `src/routes` to the rule's roots is one line once agreed.
6. A ledger row for RF500, `style/tailwind-layout-only` and the generated `theme.css` (the ledger was outside this branch's reach).

## Rough

- Gap steps were mapped by size: Tailwind 1→tight, 2→snug, 3 and 4→base, 5 and 6→roomy, 8→loose; `flex-col` gaps use the block scale, rows and grids the inline scale. Spacing is now fluid, so pages breathe slightly differently.
- `min-w-0` became `min-w-inline-none`. A `--spacing-none` key was tried and dropped: it overrides Tailwind's static `max-w-none`.
- The hue lab's controls sit in the grid's `figure` area (16rem, was 20rem); the name fits the layout, not the content.
- The check reads string literals after `className` and `layout`; a class list built in a variable or a template with `${}` is not seen. The compile test reads only double-quoted strings.
- `--text-*` holds both the fixed `font-size.*` steps and the fluid `text-size.*` scale; the two may deserve one name scheme.

## Not verified

- The app in a browser after the change; only Tailwind's compiler output was checked.
- Lovable's preview with the new import order.
- Merging with the other agent branches: the class edits touch `primitives/index.tsx`, `select.tsx`, `text-field.tsx`, `frame.tsx`, `card.tsx`, `region.tsx`, `table.tsx`, `motion-stack.tsx`, `hue-preview.tsx` and `showcase.tsx`, which other branches may also change.
