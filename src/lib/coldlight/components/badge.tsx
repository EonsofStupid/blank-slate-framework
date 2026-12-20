import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a badge is for. Its look is in tokens/recipes/badge.json. */
export const badgeUi = defineUi({
  name: "Badge",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "badge" })}>{children}</Box>,
  examples: [{ children: "A badge" }],
});
export const Badge = badgeUi.Component;
