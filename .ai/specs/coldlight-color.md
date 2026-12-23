<!-- kind: spec | parent: coldlight.md | owner: owner | status: enforced -->

# ColdLight color

Color is a derived scale. A person authors a hue; the build writes every color that follows from it. Part of [the ColdLight spec](coldlight.md). Decision: [0016](../decisions/0016-chroma-scale.md). Source: the owner's `chroma.js` and colour wheel brief of 2026-12-19.

## The chroma scale

[`tokens/scale/chroma.json`](../../tokens/scale/chroma.json) holds `$chromaScale.hues`: one line per hue.

| Field       | Holds                                                      | Default         |
| ----------- | ---------------------------------------------------------- | --------------- |
| `hue`       | The OKLCH angle, 0 up to 360                               | required        |
| `maxChroma` | The most chroma the hue reaches, at step 500               | required        |
| `lightness` | Which lightness curve: `brand`, `neutral`, `high-contrast` | `brand`         |
| `chroma`    | Which chroma curve: `linear-to-500`, `flat`                | `linear-to-500` |

From each hue the build writes:

| Output                                | What it is                                                                                |
| ------------------------------------- | ----------------------------------------------------------------------------------------- |
| `color.<hue>.<step>`                  | 13 steps, 25 to 975. Chroma is reduced until the color fits sRGB, so the hue never shifts |
| `palette.<hue>.*`                     | Six bindings from one recipe: accent base, hover and pressed, text on accent, focus, glow |
| `ground.<hue>.<step>`                 | Nine low-chroma steps for surfaces and text                                               |
| `wheel.ring`                          | A conic gradient with one stop per chromatic hue, at its angle and step 500               |
| `HUE_REGISTRY` in `generated/hues.ts` | The authored hues, sorted by name, for code to read                                       |

Semantic tokens point at a palette and a ground. Today the accent is `cyan` and the ground is `slate`; changing either is one reference in [`tokens/semantic/surface.json`](../../tokens/semantic/surface.json).

A raw color anywhere is written `oklch(L C H)`. Hex, rgb and hsl fail with RF005.

## One copy of the maths

The arithmetic lives once, in [`src/lib/coldlight/color/chroma.ts`](../../src/lib/coldlight/color/chroma.ts). The root [Style Dictionary config](../../style-dictionary.config.mjs) imports it and hands it to RenderForge's chroma scale; the browser imports the same file. A preview therefore cannot show a color the build would not write.

The file uses only TypeScript that can be stripped (no enums, no namespaces) and has no imports, because Node loads it directly. RenderForge itself still imports nothing from `src/`: it receives the functions as an argument.

## Contrast

The build measures two pairs for every hue and fails with RF200 below 4.5:1: the accent against its text, and muted text against the lightest and darkest ground. The text on an accent is whichever end of the ramp reads best, so no hue inside the field ranges of the hue lab fails today; the rule guards a change to the curves.

## Hue spacing

[`hue-spacing.ts`](../../src/lib/coldlight/color/hue-spacing.ts): `nearHues()` lists registered hues on the same curves closer than 10 degrees, nearest first. Any angle is allowed. The result is a warning for a person, never a failure.

## The hue lab

[`/dev/hues`](../../src/routes/dev.hues.tsx), development only ([0019](../decisions/0019-development-only-screens.md)), from [`src/domain/devfactory/hue-lab/`](../../src/domain/devfactory/hue-lab/README.md). It previews a hue with the pattern [`HuePreview`](../../src/lib/coldlight/patterns/hue-preview/hue-preview.tsx), which computes the ramp in the browser and sets it as ColdLight variables on its root. It writes nothing: it shows the entry to copy into the scale.

React Aria's wheel is an HSL wheel. Only its angle is used, read as the OKLCH hue; its ring and thumb colors are removed and its spoken value is replaced, in [the adapter](../../src/adapters/aria/README.md).

## Departures

- DTCG has no conic gradient. `wheel.ring` is a string with `$type: "gradient"`, written by the build, never by hand.
- The ring starts at 90 degrees because React Aria puts angle 0 at three o'clock.
- The wheel's radii are numbers in pixels, because React Aria takes numbers. They are tokens, read from `generated/numbers.ts`.

## Checks

| Must                                                              | Check                                                                                              |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Every generated color equals what the color module computes       | [`src/test/coldlight/generated.test.ts`](../../src/test/coldlight/generated.test.ts)               |
| The maths is right: gamut, contrast, ramps, grounds               | [`src/test/coldlight/chroma.test.ts`](../../src/test/coldlight/chroma.test.ts)                     |
| A raw color is OKLCH; an illegible palette fails                  | RF005, RF200; [`renderforge-recipes.test.ts`](../../src/test/devtools/renderforge-recipes.test.ts) |
| The preview has no second copy of the maths                       | [`src/test/domain/hue-lab-maths.test.tsx`](../../src/test/domain/hue-lab-maths.test.tsx)           |
| The hue lab's chain: input, preview, warning, proposal, clipboard | [`src/test/domain/hue-lab.test.tsx`](../../src/test/domain/hue-lab.test.tsx)                       |
| Spacing: 355 and 5 are 10 apart; exactly 10 does not warn         | [`src/test/coldlight/hue-spacing.test.ts`](../../src/test/coldlight/hue-spacing.test.ts)           |
