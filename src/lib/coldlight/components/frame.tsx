import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";
import { sampleCards } from "./samples";

const Node = type("unknown").as<ReactNode>();
const Props = type({
  /** What the header shows: a name, and any controls beside it. */
  header: Node,
  /** The list of screens. */
  navigation: Node,
  /** What the navigation is called, read by screen readers. */
  navigationLabel: "string > 0",
  /** The screen itself. */
  children: Node,
  /** A panel beside the screen. Left out, no panel is drawn. */
  "side?": Node,
  "sideLabel?": "string > 0",
  /** Drawn over the whole frame, against its bottom end corner: notices, a running task. */
  "overlay?": Node,
  "overlayLabel?": "string > 0",
  /** Drawn inside another screen: no page landmarks and no full-height surface. */
  "embedded?": "boolean",
});

/**
 * The app frame: a header, a navigation rail, the screen, an optional side panel and an
 * optional overlay. Its parts sit in named grid areas from the recipe. The frame is its own
 * container: narrower than its fold width, the parts stack in one column.
 */
export const frameUi = defineUi({
  name: "Frame",
  props: Props,
  render: ({
    header,
    navigation,
    navigationLabel,
    children,
    side,
    sideLabel,
    overlay,
    overlayLabel,
    embedded,
  }) => {
    const part = (name: string) => renderForge({ kind: "frame", part: name });
    const plain = embedded === true;
    return (
      <Box
        look={renderForge({ kind: "frame" })}
        layout={plain ? "flex flex-col" : "flex min-h-screen flex-col"}
      >
        <Box look={part("shell")} layout="flex-1">
          <Box
            as={plain ? "div" : "header"}
            look={part("header")}
            layout="flex flex-wrap items-center justify-between gap-inline-base"
          >
            {header}
          </Box>
          <Box
            as={plain ? "div" : "nav"}
            look={part("navigation")}
            layout="flex flex-col gap-block-tight"
            label={navigationLabel}
          >
            {navigation}
          </Box>
          <Box as={plain ? "div" : "main"} look={part("main")} layout="min-w-inline-none">
            {children}
          </Box>
          {side === undefined ? null : (
            <Box
              as={plain ? "div" : "aside"}
              look={part("side")}
              layout="flex flex-col gap-block-base"
              label={sideLabel}
            >
              {side}
            </Box>
          )}
          {overlay === undefined ? null : (
            <Box as={plain ? "div" : "section"} look={part("overlay")} label={overlayLabel}>
              {overlay}
            </Box>
          )}
        </Box>
      </Box>
    );
  },
  examples: [
    {
      header: "A frame",
      navigation: "Navigation",
      navigationLabel: "Example screens",
      children: "The screen",
      side: "A side panel",
      sideLabel: "Example panel",
      overlay: sampleCards(["An overlay"]),
      overlayLabel: "Example overlay",
      embedded: true,
    },
    {
      header: "No side panel",
      navigation: "Navigation",
      navigationLabel: "More example screens",
      children: "The screen",
      embedded: true,
    },
  ],
});
export const Frame = frameUi.Component;
