import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a code is for. Its look is in tokens/recipes/code.json. */
export const codeUi = defineUi({
  name: "Code",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "code" })}>{children}</Box>,
  examples: [{ children: "A code" }],
});
export const Code = codeUi.Component;
