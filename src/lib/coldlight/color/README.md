# src/lib/coldlight/color/

The color maths, once. `chroma.ts` turns a hue into its ramp, palette and ground, fits each color to sRGB and measures contrast. `hue-spacing.ts` lists registered hues that sit too close to a candidate.

The token build and the browser both import `chroma.ts`, so it has no imports and uses only TypeScript that Node can strip. Spec: [ColdLight color](../../../../.ai/specs/coldlight-color.md). Back to [ColdLight](../README.md).
