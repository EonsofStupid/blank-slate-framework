import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { RECIPES } from "../../generated/recipes";
import { ListPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./list.examples";

const Density = type.enumerated(...RECIPES.list.axes.density);
const Props = type({
  label: "string > 0",
  items: type({
    id: "string > 0",
    label: "string > 0",
    "lead?": "string",
    "trail?": "string",
    "body?": type("unknown").as<ReactNode>(),
  }).array(),
  "selected?": "string",
  "onSelect?": type("Function").as<(id: string) => void>(),
  "density?": Density,
});
export type ListProps = typeof Props.infer;
export const listUi = defineUi({
  name: "List",
  props: Props,
  render: (props) => (
    <ListPrimitive
      {...props}
      looks={{
        root: renderForge({ kind: "list", part: "root" }),
        item: renderForge({
          kind: "list",
          part: "item",
          variants: { density: props.density ?? "roomy" },
        }),
        lead: renderForge({ kind: "list", part: "lead" }),
        body: renderForge({ kind: "list", part: "body" }),
        trail: renderForge({ kind: "list", part: "trail" }),
      }}
    />
  ),
  examples,
});
export const List = listUi.Component;
