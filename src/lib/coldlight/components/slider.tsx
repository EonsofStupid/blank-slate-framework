import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { SliderPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  label: "string > 0",
  /** The value, held by the caller. Left out, the slider keeps its own. */
  "value?": "number",
  "defaultValue?": "number",
  "onChange?": type("Function").as<(value: number) => void>(),
  "min?": "number",
  "max?": "number",
  "step?": "number > 0",
  /** How far Page Up and Page Down move. A tenth of the range unless given. */
  "pageStep?": "number > 0",
  /** The value as words, read out in place of the number: "40 percent". */
  "valueText?": type("Function").as<(value: number) => string>(),
  "isDisabled?": "boolean",
});

/** A slider over a range: WAI-ARIA slider pattern. */
export const sliderUi = defineUi({
  name: "Slider",
  props: Props,
  render: ({
    label,
    value,
    defaultValue,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    pageStep,
    valueText,
    isDisabled,
  }) => (
    <SliderPrimitive
      look={renderForge({ kind: "slider" })}
      labelLook={renderForge({ kind: "slider", part: "label" })}
      outputLook={renderForge({ kind: "slider", part: "output" })}
      trackLook={renderForge({ kind: "slider", part: "track" })}
      fillLook={renderForge({ kind: "slider", part: "fill" })}
      thumbLook={renderForge({ kind: "slider", part: "thumb" })}
      restLook={renderForge({ kind: "slider", part: "rest" })}
      layout="flex flex-col gap-block-snug"
      label={label}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      min={min}
      max={max}
      step={step}
      pageStep={pageStep ?? Math.max(step, Math.round((max - min) / 10 / step) * step)}
      valueText={valueText}
      isDisabled={isDisabled}
    />
  ),
  examples: [
    { label: "Volume", defaultValue: 40 },
    {
      label: "Opacity",
      defaultValue: 0.5,
      min: 0,
      max: 1,
      step: 0.05,
      valueText: (value: number) => `${Math.round(value * 100)} percent`,
    },
    { label: "Locked", defaultValue: 70, isDisabled: true },
  ],
});
export const Slider = sliderUi.Component;
