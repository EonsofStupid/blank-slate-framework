import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./{{name}}.examples";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});
export type {{Name}}Props = typeof Props.infer;

/** The {{name}} kind. Its look is in tokens/recipes/{{name}}.json; say here what it is for. */
export const {{camel}}Ui = defineUi({
  name: "{{Name}}",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "{{name}}" })}>{children}</Box>,
  examples,
});
export const {{Name}} = {{camel}}Ui.Component;
