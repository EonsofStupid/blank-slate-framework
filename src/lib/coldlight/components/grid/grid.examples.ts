import type { GridProps } from "./grid";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly GridProps[] = [
  { children: "Two columns" },
  { children: "Three snug columns", columns: "three", density: "snug" },
];
