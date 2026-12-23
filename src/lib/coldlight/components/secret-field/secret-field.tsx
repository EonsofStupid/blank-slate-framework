import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { SecretFieldPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./secret-field.examples";

const Props = type({
  label: "string > 0",
  value: "string",
  onChange: type("Function").as<(value: string) => void>(),
  "isDisabled?": "boolean",
  "isInvalid?": "boolean",
  "note?": "string",
});
export type SecretFieldProps = typeof Props.infer;
export const secretFieldUi = defineUi({
  name: "SecretField",
  props: Props,
  render: (props) => (
    <SecretFieldPrimitive
      {...props}
      looks={{
        root: renderForge({ kind: "secret-field", part: "root" }),
        label: renderForge({ kind: "secret-field", part: "label" }),
        control: renderForge({ kind: "secret-field", part: "control" }),
        reveal: renderForge({ kind: "secret-field", part: "reveal" }),
      }}
    />
  ),
  examples,
});
export const SecretField = secretFieldUi.Component;
