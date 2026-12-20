import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { PopoverPrimitive, useSectionStyle } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  trigger: "string > 0",
  title: "string > 0",
  "children?": type("unknown").as<ReactNode>(),
  "closeLabel?": "string > 0",
  /** Which side of the button it opens on when there is room. */
  "side?": "'top' | 'bottom'",
  "open?": "boolean",
  "defaultOpen?": "boolean",
  "onOpenChange?": type("Function").as<(open: boolean) => void>(),
});

function PopoverView({ closeLabel = "Close", ...props }: typeof Props.infer) {
  const sectionStyle = useSectionStyle();
  const part = (name: string) => renderForge({ kind: "popover", part: name });
  return (
    <PopoverPrimitive
      look={renderForge({ kind: "popover", sectionStyle })}
      titleLook={part("title")}
      triggerLook={part("trigger")}
      closeLook={part("close")}
      closeLabel={closeLabel}
      {...props}
    />
  );
}

/** A small non-modal panel placed against the button that opens it. */
export const popoverUi = defineUi({
  name: "Popover",
  props: Props,
  render: PopoverView,
  examples: [
    { trigger: "Details", title: "Details", children: "Built from tokens, placed by the browser." },
  ],
});
export const Popover = popoverUi.Component;
