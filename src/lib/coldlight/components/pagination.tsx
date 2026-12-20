import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a pagination is for. Its look is in tokens/recipes/pagination.json. */
export const paginationUi = defineUi({
  name: "Pagination",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "pagination" })}>{children}</Box>,
  examples: [{ children: "A pagination" }],
});
export const Pagination = paginationUi.Component;
