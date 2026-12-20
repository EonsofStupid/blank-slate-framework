# cms/content

Job: read and change what the site is made of. Visitors get whole pages, already laid out from the layout rows; editors list, create, change and remove posts, pages, categories, tags, menus, layouts and settings. Custom field values are checked against their field definitions before they are stored.

Authored here: `feature.ts`, `schema.ts`, `utils.ts`, `content.server.ts` (the service) and `content.functions.ts` (what the browser may call). `index.ts` is generated; run `bun run gen` after adding or removing a file.
