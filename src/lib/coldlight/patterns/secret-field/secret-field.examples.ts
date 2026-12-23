import type { SecretFieldProps } from "./secret-field";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly SecretFieldProps[] = [
  { label: "Password", value: "", onChange: () => {} },
];
