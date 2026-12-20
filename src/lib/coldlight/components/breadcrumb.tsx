import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a breadcrumb is for. Its look is in tokens/recipes/breadcrumb.json. */
export const breadcrumbUi = defineUi({
  name: "Breadcrumb",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "breadcrumb" })}>{children}</Box>,
  examples: [{ children: "A breadcrumb" }],
});
export const Breadcrumb = breadcrumbUi.Component;
