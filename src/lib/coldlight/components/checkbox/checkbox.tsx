import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { CheckboxPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./checkbox.examples";

const Props = type({
  label: "string > 0",
  "isSelected?": "boolean",
  "isDisabled?": "boolean",
  "onChange?": type("Function").as<(selected: boolean) => void>(),
  "isIndeterminate?": "boolean",
  "isInvalid?": "boolean",
  "value?": "string",
});
export type CheckboxProps = typeof Props.infer;
export const checkboxUi = defineUi({
  name: "Checkbox",
  props: Props,
  render: (props) => (
    <CheckboxPrimitive
      {...props}
      looks={{
        root: renderForge({ kind: "checkbox", part: "root" }),
        box: renderForge({ kind: "checkbox", part: "box" }),
        mark: renderForge({ kind: "checkbox", part: "mark" }),
        label: renderForge({ kind: "checkbox", part: "label" }),
      }}
    >
      {props.label}
    </CheckboxPrimitive>
  ),
  examples,
});
export const Checkbox = checkboxUi.Component;
