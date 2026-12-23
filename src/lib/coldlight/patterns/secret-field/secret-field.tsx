// A field the text-field kind does not cover yet: text that is hidden as it is typed. It is
// drawn as the text-field kind, the closest there is, so it takes its look from the same recipe.
// It belongs in components once a kind exists for it.
import { type } from "arktype";
import { AriaInput, AriaLabel, AriaTextField } from "@/adapters/aria";
import { defineUi } from "@/core/contracts";
import { paint } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./secret-field.examples";

const Props = type({
  label: "string > 0",
  value: "string",
  onChange: type("Function").as<(value: string) => void>(),
});
export type SecretFieldProps = typeof Props.infer;

/** A labelled field whose text is hidden as it is typed. */
export const secretFieldUi = defineUi({
  name: "SecretField",
  props: Props,
  render: ({ label, value, onChange }) => (
    <AriaTextField
      {...paint(renderForge({ kind: "text-field" }))}
      className="flex flex-col gap-1"
      value={value}
      onChange={onChange}
    >
      <AriaLabel {...renderForge({ kind: "text-field", part: "label" }).dataAttrs}>
        {label}
      </AriaLabel>
      <AriaInput
        {...renderForge({ kind: "text-field", part: "control" }).dataAttrs}
        className="w-full"
        type="password"
      />
    </AriaTextField>
  ),
  examples,
});
export const SecretField = secretFieldUi.Component;
