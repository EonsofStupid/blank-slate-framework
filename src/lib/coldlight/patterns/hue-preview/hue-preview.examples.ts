import type { HuePreviewProps } from "./hue-preview";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly HuePreviewProps[] = [
  { name: "cyan", spec: { hue: 210, maxChroma: 0.15 } },
  { name: "phosphor", spec: { hue: 210, maxChroma: 0.18, lightness: "high-contrast" } },
];
