import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a {{kind}} is for. Its look is in tokens/recipes/{{kind}}.json. */
export const {{camel}}Ui = defineUi({
  name: "{{Pascal}}",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "{{kind}}" })}>{children}</Box>,
  examples: [{ children: "A {{kind}}" }],
});
export const {{Pascal}} = {{camel}}Ui.Component;
