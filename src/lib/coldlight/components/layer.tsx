import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";
import { sampleCards } from "./samples";

const Node = type("unknown").as<ReactNode>();
const Overlay = type({
  /** A name for the overlay, unique within the layer. */
  id: "string > 0",
  /** Which corner or edge of the content it is drawn against. */
  anchor: "'top-start' | 'top-end' | 'bottom-start' | 'bottom-end' | 'center' | 'fill'",
  content: Node,
  /** What it is called, read by screen readers. */
  "label?": "string > 0",
});

const Props = type({
  /** What the overlays sit on. */
  children: Node,
  overlays: Overlay.array(),
});

/**
 * Content with overlays drawn on top of it. Every child shares one grid cell, so an overlay
 * is placed by alignment, never by a measured offset, and the layer is as big as its largest child.
 */
export const layerUi = defineUi({
  name: "Layer",
  props: Props,
  render: ({ children, overlays }) => (
    <Box look={renderForge({ kind: "layer" })}>
      <Box look={renderForge({ kind: "layer", part: "content" })}>{children}</Box>
      {overlays.map((overlay) => (
        <Box
          key={overlay.id}
          look={renderForge({
            kind: "layer",
            part: "overlay",
            variants: { anchor: overlay.anchor },
          })}
          label={overlay.label}
        >
          {overlay.content}
        </Box>
      ))}
    </Box>
  ),
  examples: [
    {
      children: sampleCards(["The content underneath, a card wide enough to hold its overlays"]),
      overlays: [
        { id: "badge", anchor: "top-end", content: sampleCards(["Badge"]), label: "Badge" },
        { id: "caption", anchor: "bottom-start", content: sampleCards(["Caption"]) },
      ],
    },
    {
      children: sampleCards(["Centred over this card"]),
      overlays: [{ id: "middle", anchor: "center", content: sampleCards(["Over"]) }],
    },
  ],
});
export const Layer = layerUi.Component;
