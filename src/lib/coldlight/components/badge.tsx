import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** What the badge says about its subject: plain, the accent, or a status. */
  "tone?": "'neutral' | 'accent' | 'success' | 'warning' | 'danger'",
  /** Read in place of the text when the text alone does not say enough, such as a bare count. */
  "label?": "string > 0",
});

/** A short status or count attached to something else. Static: it is never a control. */
export const badgeUi = defineUi({
  name: "Badge",
  props: Props,
  render: ({ children, tone = "neutral", label }) => (
    <Box
      as="span"
      look={renderForge({ kind: "badge", variants: { tone } })}
      layout="inline-flex items-center"
      label={label}
      role={label ? "img" : undefined}
    >
      {children}
    </Box>
  ),
  examples: [
    { children: "Draft" },
    { children: "New", tone: "accent" },
    { children: "Passing", tone: "success" },
    { children: "Stale", tone: "warning" },
    { children: "3", tone: "danger", label: "3 failures" },
  ],
});
export const Badge = badgeUi.Component;
