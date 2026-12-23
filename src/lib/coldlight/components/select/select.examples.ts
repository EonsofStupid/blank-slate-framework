import type { SelectProps } from "./select";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly SelectProps[] = [
  {
    label: "Curve",
    options: [
      { id: "brand", label: "brand" },
      { id: "neutral", label: "neutral" },
    ],
    selected: "brand",
    onSelect: () => {},
  },
];
