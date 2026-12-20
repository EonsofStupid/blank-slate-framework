// What one hue becomes: its 13 steps, and an accent button on glass and on a flat surface.
// Every color here is computed by the same module the token build runs, then handed down as
// ColdLight variables, so the preview cannot show a color the build would not write.
import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import {
  CHROMA,
  checkPaletteContrast,
  css,
  LIGHTNESS,
  onAccentStep,
  RECIPE,
  ramp,
  STEPS,
} from "../color/chroma";
import { Button, Grid, Region, Text } from "../components";
import type { TokenName } from "../generated/token-names";
import { Box } from "../primitives";
import { type ClVars, renderForge } from "../resolver";

const keys = <T extends object>(table: T) => Object.keys(table) as (keyof T & string)[];

export const HueSpecProps = type({
  hue: "0 <= number <= 360",
  maxChroma: "0 <= number <= 0.37",
  "lightness?": type.enumerated(...keys(LIGHTNESS)),
  "chroma?": type.enumerated(...keys(CHROMA)),
});

const Props = type({ name: "string > 0", spec: HueSpecProps });

const cssVar = (name: TokenName) => `--${name}` as const;

/** The variables a hue sets: its steps, and the six bindings the palette recipe owns. */
export function hueVars(spec: typeof HueSpecProps.infer): ClVars {
  const steps = ramp(spec);
  const vars: ClVars = {};
  for (const step of STEPS) vars[cssVar(`cl-hue-preview-step-${step}`)] = css(steps[step]);
  vars[cssVar("cl-accent-base")] = css(steps[RECIPE["accent.base"]]);
  vars[cssVar("cl-accent-hover")] = css(steps[RECIPE["accent.hover"]]);
  vars[cssVar("cl-accent-pressed")] = css(steps[RECIPE["accent.pressed"]]);
  vars[cssVar("cl-text-on-accent")] = css(steps[onAccentStep(steps)]);
  vars[cssVar("cl-focus-color")] = css(steps[RECIPE["focus.color"]]);
  vars[cssVar("cl-glow-color")] = css(steps[RECIPE["glow.color"]]);
  return vars;
}

export const huePreviewUi = defineUi({
  name: "HuePreview",
  props: Props,
  render: ({ name, spec }) => {
    const steps = ramp(spec);
    const failure = checkPaletteContrast(name, steps);
    return (
      <Box
        as="section"
        look={renderForge({ kind: "hue-preview" })}
        vars={hueVars(spec)}
        layout="flex flex-col gap-block-base"
        label={`Preview of ${name}`}
      >
        <ul className="grid grid-cols-13 gap-inline-tight" aria-label="Ramp">
          {STEPS.map((step) => (
            <li key={step} className="flex flex-col gap-block-tight">
              <Box
                look={renderForge({
                  kind: "hue-preview",
                  part: "swatch",
                  bind: { "cl-hue-preview-swatch-color": `cl-hue-preview-step-${step}` },
                })}
                role="img"
                label={`Step ${step}: ${css(steps[step])}`}
                title={css(steps[step])}
              />
              <Text level="caption">{step}</Text>
            </li>
          ))}
        </ul>
        <Box look={renderForge({ kind: "hue-preview", part: "stage" })}>
          <Grid columns="two" density="snug">
            <Region label="Glass" material="glass">
              <Text level="label">Glass</Text>
              <Button tone="accent">Accent on glass</Button>
            </Region>
            <Region label="Flat" material="flat">
              <Text level="label">Flat</Text>
              <Button tone="accent">Accent on flat</Button>
            </Region>
          </Grid>
        </Box>
        {failure ? (
          <Text level="label" tone="warning" live>
            {`AA contrast fails: ${failure.ratio}:1`}
          </Text>
        ) : (
          <Text level="label" live>
            AA contrast: pass
          </Text>
        )}
      </Box>
    );
  },
  examples: [
    { name: "cyan", spec: { hue: 210, maxChroma: 0.15 } },
    { name: "phosphor", spec: { hue: 210, maxChroma: 0.18, lightness: "high-contrast" } },
  ],
});
export const HuePreview = huePreviewUi.Component;
