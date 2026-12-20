<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0024: The home page is a showcase template; the frame is a kind (ADR-COLDLIGHT-005)

Date: 2026-12-20
Status: accepted, by the owner's build brief of 2026-12-20

## Decision

- Six kinds are added, each with its component tokens, recipe and component: `heading`, `card`, `link`, `grid`, `frame` (parts: header, navigation, main, side) and `table` (parts: header, sort, cell, empty).
- The home page is the first ColdLight template, `templates/showcase.tsx`: a retro section, a section split retro and glass, and a flat section. The route hands it its words; the template holds no value.
- The developer screens sit inside the frame under `/dev`. Their navigation is generated: a devfactory feature exports a `screen` (path and title) from its `schema.ts`, and `screensOf` reads the feature registry. `/dev` lists the screens; `/dev/kinds` draws every component and pattern from the examples it declares with `defineUi`.
- `Page` and `Frame` take `embedded`, which drops their page landmarks, so they can be drawn inside another screen.
- A ColdLight `Link` is React Aria's link. Inside the app it moves through `NavigationProvider`, which the root route wires to the router's history.
- Layout stays in Tailwind classes: column counts and the frame's regions are classes, and only the gap, the colors, the lines and the padding are tokens.

## Why

The owner opened the app and saw a placeholder. A showcase built only from kinds is the proof that tokens, recipes and section styles reach a real page.

## What it costs

- A ColdLight link takes a plain `href`, so the router's typed paths do not check it. A test checks every screen in the registry has a route.
- A link's underline is a bottom border, because a recipe has no keyword for a text decoration and the keyword list was not widened for it.

## Checks

`src/test/coldlight/kinds.test.tsx`, `src/test/domain/dev-frame.test.tsx`, `src/test/domain/kind-gallery.test.tsx`, `src/test/stage.test.ts`. Looks: the browser run in [Pass 5a](../plans/pass-5a.md).

## Supersedes

The placeholder home page kept by [0001](0001-blank-start.md). Nothing else.
