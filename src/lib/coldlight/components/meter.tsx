import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a meter is for. Its look is in tokens/recipes/meter.json. */
export const meterUi = defineUi({
  name: "Meter",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "meter" })}>{children}</Box>,
  examples: [{ children: "A meter" }],
});
export const Meter = meterUi.Component;
