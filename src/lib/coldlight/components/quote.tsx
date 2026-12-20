import { type } from "arktype";
import { type ReactNode, useId } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** Who said it, or where it was written. Shown under the quotation. */
  "source?": "string > 0",
  /** The address the quotation comes from. */
  "cite?": "string > 0",
});

/** A quotation set apart from the text, with its source as the figure's caption. */
export const quoteUi = defineUi({
  name: "Quote",
  props: Props,
  render: ({ children, source, cite }) => {
    const id = useId();
    return (
      <Box
        as="figure"
        look={renderForge({ kind: "quote" })}
        layout="flex flex-col"
        labelledBy={source ? id : undefined}
      >
        <Box as="blockquote" look={renderForge({ kind: "quote", part: "body" })} cite={cite}>
          {children}
        </Box>
        {source ? (
          <Box as="figcaption" id={id} look={renderForge({ kind: "quote", part: "source" })}>
            {source}
          </Box>
        ) : null}
      </Box>
    );
  },
  examples: [
    { children: "Simplicity is prerequisite for reliability.", source: "Edsger W. Dijkstra" },
    { children: "A quotation with no source given." },
  ],
});
export const Quote = quoteUi.Component;
