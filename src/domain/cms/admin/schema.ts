import { type } from "arktype";
import type { LayoutSection, LayoutsData, SectionKind, SectionStyle } from "../content";

/** The screens in the admin navigation, in order. */
export const ADMIN_SCREENS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/content/posts", label: "Posts" },
  { href: "/admin/content/pages", label: "Pages" },
  { href: "/admin/topics/categories", label: "Categories" },
  { href: "/admin/topics/tags", label: "Tags" },
  { href: "/admin/menus", label: "Menus" },
  { href: "/admin/layouts", label: "Layouts" },
  { href: "/admin/settings", label: "Settings" },
] as const;

/** The words for each kind of content and each kind of topic, and the address segment it lives under. */
export const CONTENT_WORDS = {
  post: { segment: "posts", one: "post", many: "Posts" },
  page: { segment: "pages", one: "page", many: "Pages" },
} as const;
export const TOPIC_WORDS = {
  category: { segment: "categories", one: "category", many: "Categories" },
  tag: { segment: "tags", one: "tag", many: "Tags" },
} as const;

/** What each kind of section is called on the layouts screen. */
export const SECTION_WORDS = {
  "featured-grid": "Top stories",
  "latest-list": "Latest posts",
  "category-block": "Posts from one category",
  "post-header": "Headline",
  "post-body": "The text",
  "post-details": "Story details",
  "related-posts": "More like this",
  "archive-header": "Name and description",
  "archive-list": "The list of posts",
  "search-form": "Search box",
  message: "Message",
} as const;

export const STYLE_CHOICES = [
  { id: "none", label: "Plain" },
  { id: "retro", label: "Retro" },
  { id: "glass", label: "Glass" },
  { id: "flat", label: "Flat" },
];

/** A callback a screen is handed. */
export const Callback = type("Function");

/** A section as it starts out when an editor adds it. */
export const newSection = (
  id: string,
  kind: SectionKind,
  more: Partial<LayoutSection>,
): LayoutSection => ({ id, kind, style: "none", ...more });

/** The same section in another style. */
export const restyled = (section: LayoutSection, style: string): LayoutSection => ({
  ...section,
  style: style as SectionStyle,
});

/** What the layouts screen shows in its example. */
export const EXAMPLE_LAYOUTS: LayoutsData = {
  layouts: [
    {
      pageType: "home",
      name: "Front page",
      sections: [
        { id: "top", kind: "featured-grid", style: "retro", title: "Top stories", count: 3 },
        { id: "news", kind: "category-block", style: "flat", term: "news", count: 3 },
      ],
    },
  ],
  categories: [{ slug: "news", name: "News" }],
};
