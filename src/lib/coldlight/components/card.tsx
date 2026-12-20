import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** The card's name, read by screen readers. */
  "label?": "string > 0",
});

/** A raised block that groups a few things. Its shape and depth follow the section. */
export const cardUi = defineUi({
  name: "Card",
  props: Props,
  render: ({ children, label }) => (
    <Box
      as="article"
      look={renderForge({ kind: "card" })}
      layout="flex min-w-inline-none flex-col items-start gap-block-base"
      label={label}
    >
      {children}
    </Box>
  ),
  examples: [{ children: "A card" }, { children: "A named card", label: "Named card" }],
});
export const Card = cardUi.Component;
