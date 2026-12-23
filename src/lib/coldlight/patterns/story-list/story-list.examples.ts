import type { StoryListProps } from "./story-list";

const stories = [
  {
    title: "The ferry returns to the island",
    href: "/posts/ferry-returns",
    excerpt: "After two winters, the crossing runs again.",
    topics: [{ label: "News", href: "/category/news" }],
    note: "Ada Lovelace · 12 March 2026",
  },
  {
    title: "A market under the old roof",
    href: "/posts/market-roof",
    excerpt: "Forty stalls and one very loud bell.",
    topics: [{ label: "Culture", href: "/category/culture" }],
    note: "Grace Hopper · 10 March 2026",
  },
];

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly StoryListProps[] = [
  {
    title: "Latest",
    stories,
    columns: "two",
    more: { label: "More in Latest", href: "/category/news" },
  },
  { title: "Search results", stories: [], columns: "two", empty: "Nothing matched." },
];
