<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0016: Color is a derived scale with one copy of its maths (ADR-COLDLIGHT-003)

Date: 2026-12-19
Status: accepted, by the owner's approval of the Pass 3b plan

## Decision

- Color is OKLCH everywhere. A hue is one line in `tokens/scale/chroma.json`; the build writes its 13 steps, its palette, its ground and the wheel's ring.
- The arithmetic lives once, in `src/lib/coldlight/color/chroma.ts`, brought from the owner's ColdLight project unchanged apart from types. The root Style Dictionary config hands it to RenderForge; the browser imports the same file.
- `tokens/scale/` is a fourth tier. Token names carry the prefix `cl`.
- The hex primitives of Pass 3a are removed. Surfaces and text point at the `slate` ground, the accent at `cyan`.
- A palette or ground below 4.5:1 fails the build.

## Why

A preview that ran its own copy of the maths could show a ramp the build would never write. Handing the functions to RenderForge keeps the tool free of the project's source, so it stays extractable.

## Invariants

- No color value is typed by hand outside `tokens/primitive/`, and there it is OKLCH.
- `devtools/renderforge/` imports nothing from `src/`.

## Checks

RF005, RF200; `src/test/coldlight/generated.test.ts`; `src/test/domain/hue-lab-maths.test.tsx`.

## Supersedes

The three-tier wording in 0011: there are now four tiers.
