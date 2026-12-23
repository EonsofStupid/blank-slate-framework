import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { RECIPES } from "../../generated/recipes";
import { TextAreaPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./text-area.examples";

const Size = type.enumerated(...RECIPES["text-area"].axes.size);
const Props = type({
  label: "string > 0",
  value: "string",
  onChange: type("Function").as<(value: string) => void>(),
  "isDisabled?": "boolean",
  "isInvalid?": "boolean",
  "note?": "string",
  "size?": Size,
});
export type TextAreaProps = typeof Props.infer;
export const textAreaUi = defineUi({
  name: "TextArea",
  props: Props,
  render: (props) => (
    <TextAreaPrimitive
      {...props}
      looks={{
        root: renderForge({ kind: "text-area", part: "root" }),
        label: renderForge({ kind: "text-area", part: "label" }),
        control: renderForge({
          kind: "text-area",
          part: "control",
          variants: { size: props.size ?? "short" },
        }),
        note: renderForge({ kind: "text-area", part: "note" }),
      }}
    />
  ),
  examples,
});
export const TextArea = textAreaUi.Component;
