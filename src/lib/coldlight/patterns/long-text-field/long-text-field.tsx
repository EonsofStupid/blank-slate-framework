// A field the text-field kind does not cover yet: text of several lines. It is drawn as the
// text-field kind, the closest there is, so it takes its look from the same recipe. It belongs
// in components once a kind exists for it.
import { type } from "arktype";
import { AriaLabel, AriaTextArea, AriaTextField } from "@/adapters/aria";
import { defineUi } from "@/core/contracts";
import { paint } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./long-text-field.examples";

const Props = type({
  label: "string > 0",
  value: "string",
  onChange: type("Function").as<(value: string) => void>(),
  /** How many lines tall the field is. */
  "lines?": "2 <= number.integer <= 40",
});
export type LongTextFieldProps = typeof Props.infer;

/** A labelled field for text of several lines. */
export const longTextFieldUi = defineUi({
  name: "LongTextField",
  props: Props,
  render: ({ label, value, onChange, lines = 4 }) => (
    <AriaTextField
      {...paint(renderForge({ kind: "text-field" }))}
      className="flex w-full flex-col gap-1"
      value={value}
      onChange={onChange}
    >
      <AriaLabel {...renderForge({ kind: "text-field", part: "label" }).dataAttrs}>
        {label}
      </AriaLabel>
      <AriaTextArea
        {...renderForge({ kind: "text-field", part: "control" }).dataAttrs}
        className="w-full"
        rows={lines}
      />
    </AriaTextField>
  ),
  examples,
});
export const LongTextField = longTextFieldUi.Component;
