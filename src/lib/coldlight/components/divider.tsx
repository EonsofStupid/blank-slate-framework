import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** `horizontal` separates blocks stacked down the page; `vertical` separates items in a row. */
  "orientation?": "'horizontal' | 'vertical'",
});

/** A line between two groups. Screen readers hear a separator; it cannot be focused or moved. */
export const dividerUi = defineUi({
  name: "Divider",
  props: Props,
  render: ({ orientation = "horizontal" }) => (
    <Box
      as="hr"
      look={renderForge({ kind: "divider", variants: { orientation } })}
      orientation={orientation === "vertical" ? "vertical" : undefined}
    />
  ),
  examples: [{}, { orientation: "vertical" }],
});
export const Divider = dividerUi.Component;
