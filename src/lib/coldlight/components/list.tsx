import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a list is for. Its look is in tokens/recipes/list.json. */
export const listUi = defineUi({
  name: "List",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "list" })}>{children}</Box>,
  examples: [{ children: "A list" }],
});
export const List = listUi.Component;
