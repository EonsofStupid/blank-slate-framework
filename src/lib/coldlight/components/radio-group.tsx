import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { RadioGroupPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  label: "string > 0",
  options: type({ id: "string > 0", label: "string > 0", "disabled?": "boolean" })
    .array()
    .atLeastLength(2),
  /** The checked option's id, held by the caller. Left out, the group keeps its own. */
  "value?": "string",
  "defaultValue?": "string",
  "onChange?": type("Function").as<(id: string) => void>(),
  /** How the radios are laid out; the arrows work in both directions either way. */
  "orientation?": "'horizontal' | 'vertical'",
  "isDisabled?": "boolean",
});

/** A group of radios, one Tab stop: WAI-ARIA radio group pattern. */
export const radioGroupUi = defineUi({
  name: "RadioGroup",
  props: Props,
  render: ({
    label,
    options,
    value,
    defaultValue,
    onChange,
    orientation = "vertical",
    isDisabled,
  }) => (
    <RadioGroupPrimitive
      look={renderForge({ kind: "radio-group" })}
      labelLook={renderForge({ kind: "radio-group", part: "label" })}
      itemLook={renderForge({ kind: "radio-group", part: "item" })}
      dotLook={renderForge({ kind: "radio-group", part: "dot" })}
      textLook={renderForge({ kind: "radio-group", part: "text" })}
      layout="flex flex-col gap-block-snug"
      itemsLayout={
        orientation === "vertical"
          ? "flex flex-col gap-block-snug"
          : "flex flex-wrap gap-inline-base"
      }
      label={label}
      options={options}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      orientation={orientation}
      isDisabled={isDisabled}
    />
  ),
  examples: [
    {
      label: "Delivery",
      defaultValue: "standard",
      options: [
        { id: "standard", label: "Standard" },
        { id: "express", label: "Express" },
        { id: "pickup", label: "Pick up", disabled: true },
      ],
    },
    {
      label: "Size",
      orientation: "horizontal",
      options: [
        { id: "small", label: "Small" },
        { id: "medium", label: "Medium" },
        { id: "large", label: "Large" },
      ],
    },
  ],
});
export const RadioGroup = radioGroupUi.Component;
