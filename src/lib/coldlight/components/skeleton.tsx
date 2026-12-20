import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a skeleton is for. Its look is in tokens/recipes/skeleton.json. */
export const skeletonUi = defineUi({
  name: "Skeleton",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "skeleton" })}>{children}</Box>,
  examples: [{ children: "A skeleton" }],
});
export const Skeleton = skeletonUi.Component;
