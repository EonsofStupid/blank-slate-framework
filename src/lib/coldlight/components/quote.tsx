import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a quote is for. Its look is in tokens/recipes/quote.json. */
export const quoteUi = defineUi({
  name: "Quote",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "quote" })}>{children}</Box>,
  examples: [{ children: "A quote" }],
});
export const Quote = quoteUi.Component;
