import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./card.examples";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** The card's name, read by screen readers. */
  "label?": "string > 0",
});
export type CardProps = typeof Props.infer;

/** A raised block that groups a few things. Its shape and depth follow the section. */
export const cardUi = defineUi({
  name: "Card",
  props: Props,
  render: ({ children, label }) => (
    <Box
      as="article"
      look={renderForge({ kind: "card" })}
      layout="flex min-w-0 flex-col items-start gap-3"
      label={label}
    >
      {children}
    </Box>
  ),
  examples,
});
export const Card = cardUi.Component;
