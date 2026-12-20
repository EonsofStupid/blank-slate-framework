import { type } from "arktype";
import { type ReactNode, useId } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** What the figure shows: a picture, a chart, a code sample. */
  children: type("unknown").as<ReactNode>(),
  /** What it is. Screen readers take it as the figure's name. */
  caption: "string > 0",
});

/** Content referred to from the text, with a caption that names it. */
export const figureUi = defineUi({
  name: "Figure",
  props: Props,
  render: ({ children, caption }) => {
    const id = useId();
    return (
      <Box
        as="figure"
        look={renderForge({ kind: "figure" })}
        layout="flex flex-col"
        labelledBy={id}
      >
        {children}
        <Box as="figcaption" id={id} look={renderForge({ kind: "figure", part: "caption" })}>
          {caption}
        </Box>
      </Box>
    );
  },
  examples: [
    { children: "The content the caption describes.", caption: "Figure 1: a captioned block" },
  ],
});
export const Figure = figureUi.Component;
