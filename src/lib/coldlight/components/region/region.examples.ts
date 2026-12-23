import type { RegionProps } from "./region";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly RegionProps[] = [
  { children: "Flat", label: "Flat region" },
  { children: "Glass", label: "Glass region", material: "glass" },
  { children: "Retro", label: "Retro section", sectionStyle: "retro" },
];
