# devfactory/kind-gallery

Job: show every ColdLight kind. A table lists what each generated recipe declares (parts, variants, states) and can be filtered and sorted; below it every component and pattern is drawn from the examples it declares with `defineUi`, so a new kind appears here without this screen changing. Used by whoever builds or reviews a kind.

Authored here: `feature.ts`, `schema.ts` and the unit files this feature needs. `index.ts` is generated; run `bun run gen` after adding or removing a file.
