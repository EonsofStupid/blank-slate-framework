import type { TextFieldProps } from "./text-field";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly TextFieldProps[] = [
  { label: "Name", value: "", onChange: () => {} },
  { label: "Amount", value: "0.2", onChange: () => {}, numeric: true, min: 0, max: 1, step: 0.1 },
];
