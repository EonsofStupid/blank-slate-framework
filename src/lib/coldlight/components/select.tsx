import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { SelectPrimitive, useSectionStyle } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  label: "string > 0",
  options: type({ id: "string > 0", label: "string > 0" }).array().atLeastLength(1),
  /** The id of the chosen option. */
  selected: "string",
  onSelect: type("Function").as<(id: string) => void>(),
});

function SelectView({ label, options, selected, onSelect }: typeof Props.infer) {
  // The list is drawn outside the section the select sits in, so it carries the style itself.
  const sectionStyle = useSectionStyle();
  return (
    <SelectPrimitive
      look={renderForge({ kind: "select" })}
      labelLook={renderForge({ kind: "select", part: "label" })}
      controlLook={renderForge({ kind: "select", part: "control" })}
      popoverLook={renderForge({ kind: "select", part: "popover", sectionStyle })}
      itemLook={renderForge({ kind: "select", part: "item" })}
      layout="flex flex-col gap-block-tight"
      label={label}
      options={options}
      selected={selected}
      onSelect={onSelect}
    />
  );
}

/** A labelled list to pick one option from. */
export const selectUi = defineUi({
  name: "Select",
  props: Props,
  render: SelectView,
  examples: [
    {
      label: "Curve",
      options: [
        { id: "brand", label: "brand" },
        { id: "neutral", label: "neutral" },
      ],
      selected: "brand",
      onSelect: () => {},
    },
  ],
});
export const Select = selectUi.Component;
