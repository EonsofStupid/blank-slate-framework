# devfactory/pattern-library

Job: show what every pattern and every kind looks like in each section style. Each unit is drawn from the examples it declares with `defineUi`, once per style, so a new pattern or kind appears here without this screen changing, and a style that leaves a unit unreadable is seen before it ships. Used by whoever builds or reviews a pattern, a kind or a section style.

Authored here: `feature.ts`, `schema.ts` and the unit files this feature needs. `index.ts` is generated; run `bun run gen` after adding or removing a file.
