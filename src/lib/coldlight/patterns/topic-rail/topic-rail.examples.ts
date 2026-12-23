import type { TopicRailProps } from "./topic-rail";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly TopicRailProps[] = [
  {
    topics: [
      { label: "News", href: "/category/news" },
      { label: "Culture", href: "/category/culture" },
    ],
    note: "Ada Lovelace · 12 March 2026",
  },
  {
    label: "Tags",
    topics: [
      { label: "ferry", href: "/tag/ferry" },
      { label: "harbour", href: "/tag/harbour" },
    ],
  },
];
