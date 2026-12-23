import type { ColorWheelProps } from "./color-wheel";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly ColorWheelProps[] = [
  { label: "Hue", hue: 210, valueText: "210°, cyan", onHueChange: () => {} },
];
