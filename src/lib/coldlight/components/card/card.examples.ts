import type { CardProps } from "./card";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly CardProps[] = [
  { children: "A card" },
  { children: "A named card", label: "Named card" },
];
