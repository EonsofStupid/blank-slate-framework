import type { ButtonProps } from "./button";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly ButtonProps[] = [
  { children: "Save" },
  { children: "Publish", tone: "accent" },
  { children: "Disabled save", isDisabled: true },
];
