import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** The code, as text. */
  children: "string",
  /** `inline` sits in a sentence; `block` keeps its lines and scrolls sideways. */
  "standing?": "'inline' | 'block'",
  /** A block's name. With it the block can be reached by Tab, so it scrolls by keyboard. */
  "label?": "string > 0",
});

/** Code: a word in a sentence, or a block of lines kept as written. */
export const codeUi = defineUi({
  name: "Code",
  props: Props,
  render: ({ children, standing = "inline", label }) =>
    standing === "inline" ? (
      <Box as="code" look={renderForge({ kind: "code", variants: { standing } })}>
        {children}
      </Box>
    ) : (
      <Box
        as="pre"
        look={renderForge({ kind: "code", variants: { standing } })}
        layout="overflow-x-auto"
        label={label}
        role={label ? "region" : undefined}
        focusable={label !== undefined}
      >
        <Box as="code" look={renderForge({ kind: "code", part: "text" })}>
          {children}
        </Box>
      </Box>
    ),
  examples: [
    { children: "bun run new kind badge" },
    {
      children: 'renderForge({ kind: "badge", variants: { tone: "accent" } })',
      standing: "block",
      label: "Resolving a badge",
    },
  ],
});
export const Code = codeUi.Component;
