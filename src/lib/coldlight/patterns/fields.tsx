// Two fields the text-field kind does not cover yet: text of several lines, and text that is
// hidden as it is typed. Both are drawn as the text-field kind, the closest there is, so they
// take its look from the same recipe. They belong in components once a kind exists for them.
import { type } from "arktype";
import { AriaInput, AriaLabel, AriaTextArea, AriaTextField } from "@/adapters/aria";
import { defineUi } from "@/core/contracts";
import { paint } from "../primitives";
import { renderForge } from "../resolver";

const looks = () => ({
  field: renderForge({ kind: "text-field" }),
  label: renderForge({ kind: "text-field", part: "label" }),
  control: renderForge({ kind: "text-field", part: "control" }),
});

const LongProps = type({
  label: "string > 0",
  value: "string",
  onChange: type("Function").as<(value: string) => void>(),
  /** How many lines tall the field is. */
  "lines?": "2 <= number.integer <= 40",
});

/** A labelled field for text of several lines. */
export const longTextFieldUi = defineUi({
  name: "LongTextField",
  props: LongProps,
  render: ({ label, value, onChange, lines = 4 }) => {
    const look = looks();
    return (
      <AriaTextField
        {...paint(look.field)}
        className="flex w-full flex-col gap-block-tight"
        value={value}
        onChange={onChange}
      >
        <AriaLabel {...look.label.dataAttrs}>{label}</AriaLabel>
        <AriaTextArea {...look.control.dataAttrs} className="w-full" rows={lines} />
      </AriaTextField>
    );
  },
  examples: [{ label: "Text", value: "One line.\nAnother line.", onChange: () => {}, lines: 3 }],
});
export const LongTextField = longTextFieldUi.Component;

const SecretProps = type({
  label: "string > 0",
  value: "string",
  onChange: type("Function").as<(value: string) => void>(),
});

/** A labelled field whose text is hidden as it is typed. */
export const secretFieldUi = defineUi({
  name: "SecretField",
  props: SecretProps,
  render: ({ label, value, onChange }) => {
    const look = looks();
    return (
      <AriaTextField
        {...paint(look.field)}
        className="flex flex-col gap-block-tight"
        value={value}
        onChange={onChange}
      >
        <AriaLabel {...look.label.dataAttrs}>{label}</AriaLabel>
        <AriaInput {...look.control.dataAttrs} className="w-full" type="password" />
      </AriaTextField>
    );
  },
  examples: [{ label: "Password", value: "", onChange: () => {} }],
});
export const SecretField = secretFieldUi.Component;
