import { type } from "arktype";
import { PageView, type PostCard } from "../content";

/** What the public page needs: the page, and what to do when a visitor searches. */
export const SitePageProps = type({
  page: PageView,
  "onSearch?": type("Function").as<(query: string) => void>(),
});
export type SitePageProps = typeof SitePageProps.infer;

/** What a section is called when its layout gives it no heading. */
export const SECTION_NAMES = {
  "featured-grid": "Top stories",
  "latest-list": "Latest",
  "category-block": "From a category",
  "post-header": "Headline",
  "post-body": "Story",
  "post-details": "Story details",
  "related-posts": "More like this",
  "archive-header": "About this list",
  "archive-list": "Posts",
  "search-form": "Search",
  message: "Message",
} as const;

const post: PostCard = {
  slug: "a-post",
  title: "A post",
  excerpt: "What the post is about.",
  date: "2026-12-20T12:00:00.000Z",
  author: { name: "A Writer", slug: "a-writer" },
  categories: [{ name: "News", slug: "news" }],
};
const blank = { lead: "", posts: [], entry: null, details: [], more: "", query: "" };

/** What the public page shows in its example. */
export const EXAMPLE_PAGE: PageView = {
  found: true,
  title: "A magazine",
  description: "An example page.",
  siteName: "A magazine",
  tagline: "An example",
  footerText: "The footer",
  mainMenu: [{ label: "Home", url: "/" }],
  footerMenu: [{ label: "About", url: "/about" }],
  sections: [
    { ...blank, id: "top", kind: "featured-grid", style: "retro", title: "Top", posts: [post] },
    { ...blank, id: "find", kind: "search-form", style: "flat", title: "Search", lead: "Type." },
    { ...blank, id: "list", kind: "archive-list", style: "none", title: "" },
  ],
};
