import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { TextFieldPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./text-field.examples";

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
export type TextFieldProps = typeof Props.infer;

/** A labelled single-line field. */
export const textFieldUi = defineUi({
  name: "TextField",
  props: Props,
  render: ({ label, value, onChange, numeric, min, max, step }) => (
    <TextFieldPrimitive
      look={renderForge({ kind: "text-field" })}
      labelLook={renderForge({ kind: "text-field", part: "label" })}
      controlLook={renderForge({ kind: "text-field", part: "control" })}
      layout="flex flex-col gap-1"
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
  examples,
});
export const TextField = textFieldUi.Component;
