# tokens/scale/

Scales: a formula, not a list. `chroma.json` holds one line per hue; the build writes every step, palette and ground from it. Nobody types a color here.

`fluid/steps.json` holds the fluid space and type scales: each step's smallest and largest length and the viewport range, as plain values. The build writes every step once per axis, `<scale>.inline.<step>` and `<scale>.block.<step>`; the CSS platform's `renderforge/fluid-clamp` transform turns each into `clamp()`. A platform without that transform gets the smallest value.

Fields, outputs and the contrast rule: [ColdLight color](../../.ai/specs/coldlight-color.md). Back to [tokens](../README.md).
