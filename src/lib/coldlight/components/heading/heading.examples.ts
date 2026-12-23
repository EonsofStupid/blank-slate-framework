import type { HeadingProps } from "./heading";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly HeadingProps[] = [
  { children: "A display heading", level: "display" },
  { children: "A title" },
  { children: "A section heading", level: "section" },
];
