# cms/site

Job: draw a public page. It takes a whole page from `cms/content` (the site's name and menus, and the page's sections in order) and arranges ColdLight components for each section, inside the section style the layout gave it. Visitors see nothing else.

Authored here: `feature.ts`, `schema.ts` and `ui/SitePage.tsx`. `index.ts` is generated; run `bun run gen` after adding or removing a file.
