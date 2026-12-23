import type { LeadStoryProps } from "./lead-story";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly LeadStoryProps[] = [
  {
    title: "The ferry returns to the island",
    subtitle: "After two winters, the crossing runs again",
    topics: [
      { label: "News", href: "/category/news" },
      { label: "By Ada Lovelace", href: "/author/ada-lovelace" },
    ],
    note: "12 March 2026",
  },
  { title: "About this paper" },
];
