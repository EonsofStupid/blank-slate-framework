import type { LongTextFieldProps } from "./long-text-field";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly LongTextFieldProps[] = [
  { label: "Text", value: "One line.\nAnother line.", onChange: () => {}, lines: 3 },
];
