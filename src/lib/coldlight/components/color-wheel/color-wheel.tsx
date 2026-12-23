import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { NUMBERS } from "../../generated/numbers";
import { ColorWheelPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./color-wheel.examples";

const Props = type({
  label: "string > 0",
  /** The OKLCH hue angle. */
  hue: "0 <= number <= 360",
  /** What a screen reader says for the current angle. */
  valueText: "string > 0",
  onHueChange: type("Function").as<(hue: number) => void>(),
});
export type ColorWheelProps = typeof Props.infer;

/** A hue wheel. Its ring is the generated OKLCH gradient, one stop per registered hue. */
export const colorWheelUi = defineUi({
  name: "ColorWheel",
  props: Props,
  render: ({ label, hue, valueText, onHueChange }) => (
    <ColorWheelPrimitive
      look={renderForge({ kind: "color-wheel" })}
      track={renderForge({ kind: "color-wheel", part: "track" })}
      thumb={renderForge({ kind: "color-wheel", part: "thumb" })}
      label={label}
      angle={hue}
      valueText={valueText}
      outerRadius={NUMBERS["cl-color-wheel-outer-radius"]}
      innerRadius={NUMBERS["cl-color-wheel-inner-radius"]}
      onAngleChange={onHueChange}
    />
  ),
  examples,
});
export const ColorWheel = colorWheelUi.Component;
