import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./page.examples";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** Drawn inside another screen: no page landmark and no full-height surface. */
  "embedded?": "boolean",
});
export type PageProps = typeof Props.infer;

/** The surface a whole screen sits on: page background, text color and base type. */
export const pageUi = defineUi({
  name: "Page",
  props: Props,
  render: ({ children, embedded }) => (
    <Box
      as={embedded ? "div" : "main"}
      look={renderForge({ kind: "page" })}
      layout={embedded ? undefined : "min-h-screen"}
    >
      {children}
    </Box>
  ),
  examples,
});
export const Page = pageUi.Component;
