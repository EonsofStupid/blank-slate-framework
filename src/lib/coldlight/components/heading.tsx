import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  "level?": "'display' | 'title' | 'section'",
});

const ELEMENT = { display: "h1", title: "h2", section: "h3" } as const;

/** A heading. Its typeface follows the section it sits in. */
export const headingUi = defineUi({
  name: "Heading",
  props: Props,
  render: ({ children, level = "title" }) => (
    <Box as={ELEMENT[level]} look={renderForge({ kind: "heading", preset: level })}>
      {children}
    </Box>
  ),
  examples: [
    { children: "A display heading", level: "display" },
    { children: "A title" },
    { children: "A section heading", level: "section" },
  ],
});
export const Heading = headingUi.Component;
