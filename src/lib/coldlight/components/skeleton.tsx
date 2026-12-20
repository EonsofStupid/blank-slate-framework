import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** The shape of what is loading: a line of text, a block such as a picture, or a round avatar. */
  "shape?": "'line' | 'block' | 'round'",
});

/**
 * A stand-in drawn where content is still loading. It is hidden from screen readers: the region
 * that is loading says so itself, by being busy or by a status message.
 */
export const skeletonUi = defineUi({
  name: "Skeleton",
  props: Props,
  render: ({ shape = "line" }) => (
    <Box
      look={renderForge({ kind: "skeleton", variants: { shape } })}
      layout={shape === "round" ? "shrink-0" : "w-full"}
      hidden
    />
  ),
  examples: [{}, { shape: "block" }, { shape: "round" }],
});
export const Skeleton = skeletonUi.Component;
