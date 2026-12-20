import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a alert is for. Its look is in tokens/recipes/alert.json. */
export const alertUi = defineUi({
  name: "Alert",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "alert" })}>{children}</Box>,
  examples: [{ children: "A alert" }],
});
export const Alert = alertUi.Component;
