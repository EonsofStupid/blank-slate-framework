# cms/admin

Job: the screens editors use. Each is a form or a list built from ColdLight components that is handed what to show and told what to do when something is saved; none of them reads or writes data itself. The routes under `/admin` do that and pass the results in.

Authored here: `feature.ts`, `schema.ts` and one unit per screen in `ui/`. `index.ts` is generated; run `bun run gen` after adding or removing a file.
