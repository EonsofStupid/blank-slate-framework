import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a figure is for. Its look is in tokens/recipes/figure.json. */
export const figureUi = defineUi({
  name: "Figure",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "figure" })}>{children}</Box>,
  examples: [{ children: "A figure" }],
});
export const Figure = figureUi.Component;
