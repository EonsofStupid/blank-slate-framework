import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { SelectPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  label: "string > 0",
  options: type({ id: "string > 0", label: "string > 0" }).array().atLeastLength(1),
  /** The id of the chosen option. */
  selected: "string",
  onSelect: type("Function").as<(id: string) => void>(),
});

/** A labelled list to pick one option from. */
export const selectUi = defineUi({
  name: "Select",
  props: Props,
  render: ({ label, options, selected, onSelect }) => (
    <SelectPrimitive
      look={renderForge({ kind: "select" })}
      labelLook={renderForge({ kind: "select", part: "label" })}
      controlLook={renderForge({ kind: "select", part: "control" })}
      popoverLook={renderForge({ kind: "select", part: "popover" })}
      itemLook={renderForge({ kind: "select", part: "item" })}
      layout="flex flex-col gap-1"
      label={label}
      options={options}
      selected={selected}
      onSelect={onSelect}
    />
  ),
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
