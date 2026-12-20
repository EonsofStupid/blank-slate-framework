import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { ValuePrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** What is in progress, shown above the bar and read as its name. */
  label: "string > 0",
  /** How far along, from 0 to `max`. Left out, the work is busy for an unknown time. */
  "value?": "number >= 0",
  /** The value that means done. */
  "max?": "number > 0",
  /** Read in place of the number, such as "3 of 8 files". */
  "valueText?": "string > 0",
});

/** The share of `value` in `max`, held between 0 and 1. */
export const shareOf = (value: number, min: number, max: number) =>
  max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;

/** How far a task has come, or that it is busy when nobody knows how far. Role `progressbar`. */
export const progressUi = defineUi({
  name: "Progress",
  props: Props,
  render: ({ label, value, max = 100, valueText }) => {
    const known = value !== undefined;
    const part = (name: string) => renderForge({ kind: "progress", part: name });
    return (
      <ValuePrimitive
        role="progressbar"
        look={renderForge({ kind: "progress" })}
        labelLook={part("label")}
        trackLook={part("track")}
        fillLook={renderForge({
          kind: "progress",
          part: "fill",
          variants: { mode: known ? "determinate" : "indeterminate" },
        })}
        label={label}
        value={known ? Math.min(value, max) : undefined}
        min={0}
        max={max}
        valueText={valueText}
        amount={{ "--cl-progress-amount": String(known ? shareOf(value, 0, max) : 1) }}
      />
    );
  },
  examples: [
    { label: "Uploading", value: 40 },
    { label: "Copying files", value: 3, max: 8, valueText: "3 of 8 files" },
    { label: "Waiting for the server" },
  ],
});
export const Progress = progressUi.Component;
