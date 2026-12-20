import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a divider is for. Its look is in tokens/recipes/divider.json. */
export const dividerUi = defineUi({
  name: "Divider",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "divider" })}>{children}</Box>,
  examples: [{ children: "A divider" }],
});
export const Divider = dividerUi.Component;
