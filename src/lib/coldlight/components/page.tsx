import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({ children: type("unknown").as<ReactNode>() });

/** The surface a whole screen sits on: page background, text color and base type. */
export const pageUi = defineUi({
  name: "Page",
  props: Props,
  render: ({ children }) => (
    <Box as="main" look={renderForge({ kind: "page" })} layout="min-h-screen">
      {children}
    </Box>
  ),
  examples: [{ children: "A page" }],
});
export const Page = pageUi.Component;
