import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { ValuePrimitive } from "../primitives";
import { renderForge } from "../resolver";
import { shareOf } from "./progress";

const Props = type({
  /** What is measured, shown above the bar and read as its name. */
  label: "string > 0",
  value: "number",
  "min?": "number",
  "max?": "number",
  /** Below this the value is low. */
  "low?": "number",
  /** Above this the value is high. */
  "high?": "number",
  /** The best value. Which side of `low` and `high` it sits on says whether low or high is good. */
  "optimum?": "number",
  /** Read in place of the number, such as "72% used". */
  "valueText?": "string > 0",
});

type Standing = "good" | "fair" | "poor";

/** The HTML meter's rule: good in the optimum's region, fair one region away, poor two away. */
export function standingOf(input: {
  value: number;
  min: number;
  max: number;
  low?: number | undefined;
  high?: number | undefined;
  optimum?: number | undefined;
}): Standing {
  const low = input.low ?? input.min;
  const high = input.high ?? input.max;
  const optimum = input.optimum ?? (input.min + input.max) / 2;
  const region = (value: number) => (value < low ? 0 : value > high ? 2 : 1);
  const distance = Math.abs(region(input.value) - region(optimum));
  return distance === 0 ? "good" : distance === 1 ? "fair" : "poor";
}

/** A measurement within a known range, such as disk use. Role `meter`. Not for progress. */
export const meterUi = defineUi({
  name: "Meter",
  props: Props,
  render: ({ label, value, min = 0, max = 100, low, high, optimum, valueText }) => {
    const shown = Math.min(max, Math.max(min, value));
    const standing = standingOf({ value: shown, min, max, low, high, optimum });
    const part = (name: string) => renderForge({ kind: "meter", part: name });
    return (
      <ValuePrimitive
        role="meter"
        look={renderForge({ kind: "meter" })}
        labelLook={part("label")}
        trackLook={part("track")}
        fillLook={renderForge({ kind: "meter", part: "fill", variants: { standing } })}
        label={label}
        value={shown}
        min={min}
        max={max}
        valueText={valueText}
        amount={{ "--cl-meter-amount": String(shareOf(shown, min, max)) }}
      />
    );
  },
  examples: [
    { label: "Battery", value: 80, low: 20, high: 60, optimum: 100 },
    { label: "Disk used", value: 72, low: 50, high: 80, optimum: 0, valueText: "72% used" },
    { label: "Disk used", value: 93, low: 50, high: 80, optimum: 0 },
  ],
});
export const Meter = meterUi.Component;
