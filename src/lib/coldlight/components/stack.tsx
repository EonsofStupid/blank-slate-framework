import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";
import { sampleCards } from "./samples";

export const Gap = type("'tight' | 'snug' | 'base' | 'roomy' | 'loose'");
export const Align = type("'start' | 'center' | 'end' | 'stretch' | 'baseline'");
export const Justify = type("'start' | 'center' | 'end' | 'space-between'");

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** Which way the children flow: down the page (block) or along a line (inline). */
  "direction?": "'block' | 'inline'",
  /** The space between children; it grows with the viewport. */
  "gap?": Gap,
  /** Where children sit across the flow. */
  "align?": Align,
  /** How children share the space along the flow. */
  "justify?": Justify,
  /** What the group is called, read by screen readers. Left out, it is a plain group. */
  "label?": "string > 0",
});

/** Children in one line along one axis, a fluid gap between them. It never wraps. */
export const stackUi = defineUi({
  name: "Stack",
  props: Props,
  render: ({ children, direction = "block", gap = "base", align, justify, label }) => (
    <Box
      look={renderForge({ kind: "stack", variants: { direction, gap, align, justify } })}
      label={label}
    >
      {children}
    </Box>
  ),
  examples: [
    { children: sampleCards(["First", "Second", "Third"]) },
    {
      children: sampleCards(["Start", "Middle", "End"]),
      direction: "inline",
      gap: "loose",
      align: "center",
    },
    { children: sampleCards(["Left", "Right"]), direction: "inline", justify: "space-between" },
  ],
});
export const Stack = stackUi.Component;
