import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { SwitchPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./switch.examples";

const Props = type({
  label: "string > 0",
  "isSelected?": "boolean",
  "isDisabled?": "boolean",
  "onChange?": type("Function").as<(selected: boolean) => void>(),
});
export type SwitchProps = typeof Props.infer;
export const switchUi = defineUi({
  name: "Switch",
  props: Props,
  render: (props) => (
    <SwitchPrimitive
      {...props}
      looks={{
        root: renderForge({ kind: "switch", part: "root" }),
        track: renderForge({ kind: "switch", part: "track" }),
        thumb: renderForge({ kind: "switch", part: "thumb" }),
        label: renderForge({ kind: "switch", part: "label" }),
      }}
    >
      {props.label}
    </SwitchPrimitive>
  ),
  examples,
});
export const Switch = switchUi.Component;
