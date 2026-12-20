import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";
import { sampleCards } from "./samples";
import { Align, Gap, Justify } from "./stack";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** The space between children and between lines; it grows with the viewport. */
  "gap?": Gap,
  /** Where children sit within a line. Centred unless asked. */
  "align?": Align,
  /** How a line's children share its space. */
  "justify?": Justify,
  "label?": "string > 0",
});

/** A row of children that wraps onto new lines when it runs out of room: tags, buttons. */
export const clusterUi = defineUi({
  name: "Cluster",
  props: Props,
  render: ({ children, gap = "base", align, justify, label }) => (
    <Box look={renderForge({ kind: "cluster", variants: { gap, align, justify } })} label={label}>
      {children}
    </Box>
  ),
  examples: [
    { children: sampleCards(["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"]) },
    { children: sampleCards(["Save", "Cancel"]), gap: "snug", justify: "end" },
  ],
});
export const Cluster = clusterUi.Component;
