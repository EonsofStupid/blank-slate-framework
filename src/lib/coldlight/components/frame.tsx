import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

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
  /** Drawn inside another screen: no page landmarks and no full-height surface. */
  "embedded?": "boolean",
});

/** The app frame: a header, a navigation rail, the screen and an optional side panel. */
export const frameUi = defineUi({
  name: "Frame",
  props: Props,
  render: ({ header, navigation, navigationLabel, children, side, sideLabel, embedded }) => {
    const part = (name: string) => renderForge({ kind: "frame", part: name });
    const plain = embedded === true;
    return (
      <Box
        look={renderForge({ kind: "frame" })}
        layout={plain ? "flex flex-col" : "flex min-h-screen flex-col"}
      >
        <Box
          as={plain ? "div" : "header"}
          look={part("header")}
          layout="flex flex-wrap items-center justify-between gap-3"
        >
          {header}
        </Box>
        <div className="grid min-w-0 flex-1 grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Box
            as={plain ? "div" : "nav"}
            look={part("navigation")}
            layout="flex flex-col gap-1 md:w-56"
            label={navigationLabel}
          >
            {navigation}
          </Box>
          <Box as={plain ? "div" : "main"} look={part("main")} layout="min-w-0">
            {children}
          </Box>
          {side === undefined ? null : (
            <Box
              as={plain ? "div" : "aside"}
              look={part("side")}
              layout="flex flex-col gap-3 md:w-72"
              label={sideLabel}
            >
              {side}
            </Box>
          )}
        </div>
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
