import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box, LinkPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { Button } from "../button";
import { examples } from "./frame.examples";

const Node = type("unknown").as<ReactNode>();
const RailItem = type({
  /** Where the item goes: a path in this app. */
  href: "string > 0",
  label: "string > 0",
  /** One or two characters drawn in the item's mark. It is all that shows in the icon-only rail. */
  mark: "1 <= string <= 2",
  /** True when the item points at the screen being shown. */
  "current?": "boolean",
});
const RailMode = type("'full' | 'icons'");
type RailMode = typeof RailMode.infer;

const Props = type({
  /** Top bar, left: the name of the product or of this set of screens. */
  title: Node,
  /** Top bar, right: controls that belong to every screen. */
  "actions?": Node,
  /** Left rail: the list of screens. */
  rail: RailItem.array(),
  /** What the rail is called, read by screen readers. */
  railLabel: "string > 0",
  /** `full` shows marks and labels; `icons` shows marks only. */
  "railMode?": RailMode,
  /** Given, the top bar offers a button that switches the rail's mode. */
  "onRailModeChange?": type("Function").as<(mode: RailMode) => void>(),
  /** Main: the screen itself. */
  children: Node,
  /** Right panel. Left out, no panel is drawn. */
  "panel?": Node,
  "panelLabel?": "string > 0",
  /** False hides the right panel without forgetting it. */
  "panelOpen?": "boolean",
  /** Given with a panel, the top bar offers a button that shows or hides it. */
  "onPanelOpenChange?": type("Function").as<(open: boolean) => void>(),
  /** Bottom bar: status that belongs to every screen. Left out, no bar is drawn. */
  "bottom?": Node,
  /** Overlay slot: floats above the screen in the lower corner. Reserved for the chat. */
  "overlay?": Node,
  /** Drawn inside another screen: no page landmarks and no full-height surface. */
  "embedded?": "boolean",
});
export type FrameProps = typeof Props.infer;

/** The mark for a rail item that has no icon of its own: the first two letters of its label. */
export const markOf = (label: string) => label.trim().slice(0, 2);

function FrameView(props: FrameProps) {
  const { railMode = "full", panelOpen = true, onRailModeChange, onPanelOpenChange } = props;
  const plain = props.embedded === true;
  const icons = railMode === "icons";
  const part = (name: "top" | "main" | "panel" | "bottom" | "overlay") =>
    renderForge({ kind: "frame", part: name });
  const mark = renderForge({ kind: "frame", part: "mark" });
  return (
    <Box
      look={renderForge({ kind: "frame" })}
      layout={plain ? "flex flex-col" : "flex min-h-screen flex-col"}
    >
      <Box
        as={plain ? "div" : "header"}
        look={part("top")}
        layout={`flex min-h-(--cl-frame-bar-height) flex-wrap items-center justify-between gap-3 ${plain ? "" : "sticky top-0 z-(--cl-frame-layer-bar)"}`}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          {onRailModeChange ? (
            <Button onPress={() => onRailModeChange(icons ? "full" : "icons")}>
              {icons ? "Show labels" : "Icons only"}
            </Button>
          ) : null}
          {props.title}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {props.actions}
          {props.panel !== undefined && onPanelOpenChange ? (
            <Button onPress={() => onPanelOpenChange(!panelOpen)}>
              {panelOpen ? "Hide panel" : "Show panel"}
            </Button>
          ) : null}
        </div>
      </Box>
      <div className="grid min-w-0 flex-1 grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)_auto]">
        <Box
          as={plain ? "div" : "nav"}
          look={renderForge({ kind: "frame", part: "rail", variants: { mode: railMode } })}
          layout={`flex flex-row flex-wrap gap-1 md:flex-col md:flex-nowrap ${icons ? "md:w-(--cl-frame-rail-width-icons)" : "md:w-(--cl-frame-rail-width)"}`}
          label={props.railLabel}
        >
          {props.rail.map((item) => (
            <LinkPrimitive
              key={item.href}
              look={renderForge({ kind: "link", preset: "navigation" })}
              layout="flex min-w-0 items-center gap-3"
              href={item.href}
              current={item.current}
            >
              <span
                {...mark.dataAttrs}
                aria-hidden="true"
                className="inline-flex shrink-0 items-center justify-center"
                // With the label off screen, resting the pointer on the mark shows it.
                {...(icons ? { title: item.label } : {})}
              >
                {item.mark}
              </span>
              <span className={icons ? "sr-only" : "min-w-0 truncate"}>{item.label}</span>
            </LinkPrimitive>
          ))}
        </Box>
        <Box as={plain ? "div" : "main"} look={part("main")} layout="min-w-0">
          {props.children}
        </Box>
        {props.panel === undefined || !panelOpen ? null : (
          <Box
            as={plain ? "div" : "aside"}
            look={part("panel")}
            layout="flex flex-col gap-3 md:w-(--cl-frame-panel-width)"
            label={props.panelLabel}
          >
            {props.panel}
          </Box>
        )}
      </div>
      {props.bottom === undefined ? null : (
        <Box
          as={plain ? "div" : "footer"}
          look={part("bottom")}
          layout="flex min-h-(--cl-frame-bottom-height) flex-wrap items-center justify-between gap-3"
        >
          {props.bottom}
        </Box>
      )}
      {props.overlay === undefined ? null : (
        <Box
          look={part("overlay")}
          layout={
            plain
              ? "flex justify-end"
              : "fixed right-(--cl-frame-overlay-gap) bottom-(--cl-frame-overlay-gap) z-(--cl-frame-layer-overlay)"
          }
        >
          {props.overlay}
        </Box>
      )}
    </Box>
  );
}

/**
 * The app frame. Its sections, in order: a top bar, a left rail that can shrink to marks only,
 * the main screen, a right panel that can be hidden, a bottom bar and an overlay slot.
 */
export const frameUi = defineUi({
  name: "Frame",
  props: Props,
  render: FrameView,
  examples,
});
export const Frame = frameUi.Component;
