import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  "level?": "'body' | 'title' | 'heading' | 'label' | 'caption' | 'code'",
  "tone?": "'muted' | 'warning'",
  /** Announced to screen readers when it changes. */
  "live?": "boolean",
});

const ELEMENT = {
  body: "p",
  title: "h1",
  heading: "h2",
  label: "span",
  caption: "span",
  code: "pre",
} as const;

/** Running text at one of the type levels. */
export const textUi = defineUi({
  name: "Text",
  props: Props,
  render: ({ children, level = "body", tone, live }) => {
    const look = renderForge({ kind: "text-block", variants: { level, tone } });
    const layout = level === "code" ? "overflow-x-auto whitespace-pre-wrap" : undefined;
    const text = (
      <Box as={ELEMENT[level]} look={look} layout={layout}>
        {children}
      </Box>
    );
    return live ? <div role="status">{text}</div> : text;
  },
  examples: [
    { children: "Body text" },
    { children: "A title", level: "title" },
    { children: "Careful", level: "label", tone: "warning", live: true },
  ],
});
export const Text = textUi.Component;
