import type { TextBlockProps } from "./text-block";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly TextBlockProps[] = [
  { children: "Body text" },
  { children: "A title", level: "title" },
  { children: "Careful", level: "label", tone: "warning", live: true },
  { children: "Caption text", level: "caption", tone: "muted" },
  { children: "Heading text", level: "heading" },
  { children: "Code text", level: "code" },
];
