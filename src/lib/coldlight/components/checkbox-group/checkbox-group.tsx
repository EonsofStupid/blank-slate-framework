import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { RECIPES } from "../../generated/recipes";
import { CheckboxGroupPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { Checkbox } from "../checkbox";
import { examples } from "./checkbox-group.examples";

const Direction = type.enumerated(...RECIPES["checkbox-group"].axes.direction);
const Props = type({
  label: "string > 0",
  options: type({ id: "string > 0", label: "string > 0" }).array(),
  value: "string[]",
  onChange: type("Function").as<(value: string[]) => void>(),
  "note?": "string",
  "direction?": Direction,
  "isDisabled?": "boolean",
  "isInvalid?": "boolean",
});
export type CheckboxGroupProps = typeof Props.infer;
export const checkboxGroupUi = defineUi({
  name: "CheckboxGroup",
  props: Props,
  render: (props) => (
    <CheckboxGroupPrimitive
      {...props}
      direction={props.direction ?? "column"}
      looks={{
        root: renderForge({ kind: "checkbox-group", part: "root" }),
        label: renderForge({ kind: "checkbox-group", part: "label" }),
        items: renderForge({
          kind: "checkbox-group",
          part: "items",
          variants: { direction: props.direction ?? "column" },
        }),
        note: renderForge({ kind: "checkbox-group", part: "note" }),
      }}
    >
      {props.options.map((option) => (
        <Checkbox key={option.id} value={option.id} label={option.label} />
      ))}
    </CheckboxGroupPrimitive>
  ),
  examples,
});
export const CheckboxGroup = checkboxGroupUi.Component;
