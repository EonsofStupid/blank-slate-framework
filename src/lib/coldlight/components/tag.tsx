import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** The tag's colour, by meaning. */
  "tone?": "'neutral' | 'accent' | 'success' | 'warning' | 'danger'",
});

/** A keyword that files something under a topic. Static: removing or choosing tags is a control. */
export const tagUi = defineUi({
  name: "Tag",
  props: Props,
  render: ({ children, tone = "neutral" }) => (
    <Box
      as="span"
      look={renderForge({ kind: "tag", variants: { tone } })}
      layout="inline-flex items-center"
    >
      {children}
    </Box>
  ),
  examples: [
    { children: "design" },
    { children: "tokens", tone: "accent" },
    { children: "shipped", tone: "success" },
    { children: "needs review", tone: "warning" },
    { children: "blocked", tone: "danger" },
  ],
});
export const Tag = tagUi.Component;
