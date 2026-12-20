import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { TextFieldPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  label: "string > 0",
  value: "string",
  onChange: type("Function").as<(value: string) => void>(),
  /** A number field shows a decimal keypad and takes min, max and step. */
  "numeric?": "boolean",
  "min?": "number",
  "max?": "number",
  "step?": "number > 0",
});

/** A labelled single-line field. */
export const textFieldUi = defineUi({
  name: "TextField",
  props: Props,
  render: ({ label, value, onChange, numeric, min, max, step }) => (
    <TextFieldPrimitive
      look={renderForge({ kind: "text-field" })}
      labelLook={renderForge({ kind: "text-field", part: "label" })}
      controlLook={renderForge({ kind: "text-field", part: "control" })}
      layout="flex flex-col gap-block-tight"
      label={label}
      value={value}
      onChange={onChange}
      type={numeric ? "number" : "text"}
      inputMode={numeric ? "decimal" : "text"}
      min={min}
      max={max}
      step={step}
    />
  ),
  examples: [
    { label: "Name", value: "", onChange: () => {} },
    { label: "Amount", value: "0.2", onChange: () => {}, numeric: true, min: 0, max: 1, step: 0.1 },
  ],
});
export const TextField = textFieldUi.Component;
