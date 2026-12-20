# devfactory/devtools-overlay

Job: the ColdLight devtools overlay. Ctrl+Shift+Q (Cmd+Shift+Q on macOS) opens and closes it over any page, in development and staging only, for a role the permission model lets in. Each tab is its own devfactory feature; this one holds the permission model, the shortcut, the role seam and the tab strip.

- Permission model: `ACCESS` in `schema.ts`; `tabsFor`, `mayOpen` and `roleFromRows` in `utils.ts`.
- Role: `useViewerRole` in `hooks.ts`. Until sign-in exists the development source answers (admin in development, previewable through the `coldlight:devtools-role` browser-storage key; nobody in staging). The real source reads `cl_user_roles` and passes the rows to `roleFromRows`.
- To swap at merge: the tab strip (`ui/DevtoolsTabs.tsx`) is written here until the Tabs kind lands; focus handling in `ui/DevtoolsOverlay.tsx` is kept simple until the overlay primitives land.

Authored here: `feature.ts`, `schema.ts`, `utils.ts`, `hooks.ts` and `ui/`. `index.ts` is generated; run `bun run gen` after adding or removing a file.
