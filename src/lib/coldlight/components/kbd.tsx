import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a kbd is for. Its look is in tokens/recipes/kbd.json. */
export const kbdUi = defineUi({
  name: "Kbd",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "kbd" })}>{children}</Box>,
  examples: [{ children: "A kbd" }],
});
export const Kbd = kbdUi.Component;
