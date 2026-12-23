import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { RECIPES } from "../../generated/recipes";
import { Box } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./badge.examples";

const Tone = type.enumerated(...RECIPES.badge.axes.tone);
const Props = type({ children: "string", "tone?": Tone });
export type BadgeProps = typeof Props.infer;
export const badgeUi = defineUi({
  name: "Badge",
  props: Props,
  render: (props) => (
    <Box
      as="span"
      layout="inline-flex self-start"
      look={renderForge({ kind: "badge", preset: props.tone ?? "neutral" })}
    >
      {props.children}
    </Box>
  ),
  examples,
});
export const Badge = badgeUi.Component;
