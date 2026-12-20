import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { SwitchPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  label: "string > 0",
  /** On or off, held by the caller. Left out, the switch keeps its own state. */
  "checked?": "boolean",
  "defaultChecked?": "boolean",
  "onChange?": type("Function").as<(checked: boolean) => void>(),
  "isDisabled?": "boolean",
});

/** An on and off switch: WAI-ARIA switch pattern, Space or Enter toggles. */
export const switchUi = defineUi({
  name: "Switch",
  props: Props,
  render: ({ label, checked, defaultChecked, onChange, isDisabled }) => (
    <SwitchPrimitive
      look={renderForge({ kind: "switch" })}
      trackLook={renderForge({ kind: "switch", part: "track" })}
      thumbLook={renderForge({ kind: "switch", part: "thumb" })}
      labelLook={renderForge({ kind: "switch", part: "label" })}
      layout="inline-flex items-center gap-inline-base"
      label={label}
      checked={checked}
      defaultChecked={defaultChecked}
      onChange={onChange}
      isDisabled={isDisabled}
    />
  ),
  examples: [
    { label: "Dark mode" },
    { label: "Notifications", defaultChecked: true },
    { label: "Managed by your organisation", defaultChecked: true, isDisabled: true },
  ],
});
export const Switch = switchUi.Component;
