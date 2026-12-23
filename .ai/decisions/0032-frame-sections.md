<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0032: The frame has named sections and an icon-only rail (ADR-COLDLIGHT-007)

Date: 2026-12-23
Status: accepted, by the owner's approval of the Pass 7a plan on 2026-12-23

## Decision

- The `frame` kind has these parts: `top`, `rail`, `mark`, `main`, `panel`, `bottom`, `overlay`. They replace `header`, `navigation`, `main`, `side`.
- The rail is given as data (`href`, `label`, `mark`, `current`), not as elements, so every frame draws its items the same way. It has two modes, `full` and `icons`.
- The right panel can be hidden. The bottom bar and the overlay slot are optional. The overlay slot is reserved for the chat, which is not built.
- Widths, bar heights and layer order are frame tokens, read by layout classes. A new primitive group, `layer`, holds layer order as numbers.
- The frame is controlled. One choice for every screen is held in global state through the state adapter and kept in the browser; the server and the first draw use the starting state.
- The admin and the developer screens both sit in this frame.

## Why

The owner asked for the frame from the wiredfront projects with its sections defined. Those versions fix their sizes and layer numbers in code and style with classes; here the same sections read tokens, so a section style or a theme can change them.

## What it costs

- No icon set exists, so a mark is the first two letters of a label. Two screens can share a mark.
- `wiredfront-83` could not be read, so nothing in it informed this.
- The state adapter gained a way to keep global state in the browser.
- On a narrow screen the rail stacks above the screen and keeps its side line.

## Checks

`src/test/coldlight/kinds.test.tsx`, `src/test/domain/dev-frame.test.tsx`, `src/test/adapters/state.test.tsx`. Looks and keyboard use: the browser run in [the Pass 7a proof](../plans/pass-7a-proof.md). How it works: [kinds, units and the frame](../specs/coldlight-kinds.md#the-frame).

## Supersedes

The frame's parts and props in [0024](0024-showcase-frame-and-kinds.md); its other choices stand.
