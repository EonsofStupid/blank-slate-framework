import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a progress is for. Its look is in tokens/recipes/progress.json. */
export const progressUi = defineUi({
  name: "Progress",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "progress" })}>{children}</Box>,
  examples: [{ children: "A progress" }],
});
export const Progress = progressUi.Component;
