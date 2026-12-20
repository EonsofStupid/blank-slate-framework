import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { DURATIONS } from "../generated/numbers";
import { TooltipPrimitive, useSectionStyle } from "../primitives";
import { renderForge } from "../resolver";
import { Button } from "./button";

const Props = type({
  /** The description shown. Plain words: a tooltip holds nothing a person can press. */
  text: "string > 0",
  /** The element described; its first focusable element gets the description. */
  children: type("unknown").as<ReactNode>(),
  "side?": "'top' | 'bottom'",
});

function TooltipView({ text, children, side }: typeof Props.infer) {
  const sectionStyle = useSectionStyle();
  return (
    <TooltipPrimitive
      look={renderForge({ kind: "tooltip", sectionStyle })}
      anchorLook={renderForge({ kind: "tooltip", part: "anchor" })}
      text={text}
      delay={DURATIONS["cl-tooltip-delay"]}
      grace={DURATIONS["cl-tooltip-exit-duration"]}
      side={side}
    >
      {children}
    </TooltipPrimitive>
  );
}

/** Describes the element inside it on hover, after the hint delay, and at once on focus. */
export const tooltipUi = defineUi({
  name: "Tooltip",
  props: Props,
  render: TooltipView,
  examples: [{ text: "Saves the page and keeps it as a draft", children: <Button>Save</Button> }],
});
export const Tooltip = tooltipUi.Component;
