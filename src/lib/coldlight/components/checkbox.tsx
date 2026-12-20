import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { ICON_BOX, ICONS } from "../generated/icons";
import { CheckboxPrimitive, IconPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  label: "string > 0",
  /** A line under the label, read out after it. */
  "description?": "string > 0",
  /** On or off, held by the caller. Left out, the checkbox keeps its own state. */
  "checked?": "boolean",
  "defaultChecked?": "boolean",
  /** Neither on nor off: some of what it stands for is on. Pressing it turns it on. */
  "indeterminate?": "boolean",
  "onChange?": type("Function").as<(checked: boolean) => void>(),
  "isDisabled?": "boolean",
});

const markLook = renderForge({ kind: "icon", preset: "small" });

/** A checkbox with a label: WAI-ARIA checkbox pattern, Space toggles. */
export const checkboxUi = defineUi({
  name: "Checkbox",
  props: Props,
  render: ({
    label,
    description,
    checked,
    defaultChecked,
    indeterminate,
    onChange,
    isDisabled,
  }) => (
    <CheckboxPrimitive
      look={renderForge({ kind: "checkbox" })}
      boxLook={renderForge({ kind: "checkbox", part: "box" })}
      labelLook={renderForge({ kind: "checkbox", part: "label" })}
      descriptionLook={renderForge({ kind: "checkbox", part: "description" })}
      layout="flex flex-col gap-block-tight"
      label={label}
      description={description}
      mark={(state) => (
        <IconPrimitive
          look={markLook}
          box={ICON_BOX}
          shapes={ICONS[state === "on" ? "check" : "minus"]}
        />
      )}
      checked={checked}
      defaultChecked={defaultChecked}
      indeterminate={indeterminate}
      onChange={onChange}
      isDisabled={isDisabled}
    />
  ),
  examples: [
    { label: "Send me the weekly digest" },
    { label: "Remember this device", defaultChecked: true, description: "For thirty days." },
    { label: "Select all", indeterminate: true },
    { label: "Locked choice", defaultChecked: true, isDisabled: true },
  ],
});
export const Checkbox = checkboxUi.Component;
