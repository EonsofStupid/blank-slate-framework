# Rules inside src/domain/devfactory/

Adds to the root rules; repeats none of them. Write here only what is true in this domain and nowhere else.

- A screen here is reached in development and staging only: in production its route answers not-found and never loads this domain ([decision 0023](../../../.ai/decisions/0023-stages.md)).
- A screen is listed in the `/dev` navigation by exporting `screen` (a `ScreenLink` from `dev-frame`) from its `schema.ts`, and has a route file at that path.
- A screen is drawn inside the frame, so it adds no page landmark of its own.
- Nothing here writes to `tokens/` or to any file. A screen shows a proposed change for a person to copy.
- A screen arranges ColdLight components and never paints: no color, size or type value of its own.
- A devtools overlay tab is a feature with no `screen`; the overlay lists it in `ACCESS` (`devtools-overlay/schema.ts`), which decides which roles see it.
