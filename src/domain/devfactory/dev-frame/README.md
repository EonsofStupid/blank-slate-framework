# devfactory/dev-frame

Job: draw the app frame (header, navigation, screen, side panel) around every developer screen, and the overview at `/dev`. The navigation is not written by hand: `screensOf` reads the feature registry and lists every devfactory feature that exports a `screen` from its `schema.ts`. Whether the side panel is open is global state, so it stays put from screen to screen.

Authored here: `feature.ts`, `schema.ts` and the unit files this feature needs. `index.ts` is generated; run `bun run gen` after adding or removing a file.
