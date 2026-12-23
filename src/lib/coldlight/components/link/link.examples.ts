import type { LinkProps } from "./link";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly LinkProps[] = [
  { children: "Read more", href: "/" },
  { children: "This screen", href: "/", standing: "navigation", current: true },
  { children: "Another screen", href: "/", standing: "navigation" },
];
