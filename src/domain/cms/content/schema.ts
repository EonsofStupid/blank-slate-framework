import { type } from "arktype";

/** The style a section is drawn in. `none` leaves it as the page around it. */
export const SectionStyle = type("'none' | 'retro' | 'glass' | 'flat'");
export type SectionStyle = typeof SectionStyle.infer;

export const PAGE_TYPES = [
  "home",
  "post",
  "page",
  "category",
  "tag",
  "author",
  "search",
  "not-found",
] as const;
export const PageType = type.enumerated(...PAGE_TYPES);
export type PageType = typeof PageType.infer;

export const SECTION_KINDS = [
  "featured-grid",
  "latest-list",
  "category-block",
  "post-header",
  "post-body",
  "post-details",
  "related-posts",
  "archive-header",
  "archive-list",
  "search-form",
  "message",
] as const;
export const SectionKind = type.enumerated(...SECTION_KINDS);
export type SectionKind = typeof SectionKind.infer;

/** Which sections each kind of page may hold. */
export const SECTIONS_FOR: Readonly<Record<PageType, readonly SectionKind[]>> = {
  home: ["featured-grid", "latest-list", "category-block"],
  post: ["post-header", "post-body", "post-details", "related-posts", "latest-list"],
  page: ["post-header", "post-body", "latest-list"],
  category: ["archive-header", "archive-list"],
  tag: ["archive-header", "archive-list"],
  author: ["archive-header", "archive-list"],
  search: ["search-form", "archive-list"],
  "not-found": ["message", "latest-list"],
};

/** One section of a page type's layout, as it is stored. */
export const LayoutSection = type({
  id: "string > 0",
  kind: SectionKind,
  style: SectionStyle,
  "title?": "string",
  /** The category a category block shows. */
  "term?": "string",
  /** How many posts the section shows. */
  "count?": "1 <= number.integer <= 24",
}).onUndeclaredKey("reject");
export type LayoutSection = typeof LayoutSection.infer;
export const LayoutSections = LayoutSection.array();

const Named = type({ name: "string", slug: "string" });

/** A post as a list shows it. */
export const PostCard = type({
  slug: "string",
  title: "string",
  excerpt: "string",
  /** When it was published, as ISO text. */
  date: "string",
  author: Named.or("null"),
  categories: Named.array(),
});
export type PostCard = typeof PostCard.infer;

/** A whole post or page. */
export const EntryView = type({
  kind: "'post' | 'page'",
  title: "string",
  subtitle: "string",
  excerpt: "string",
  body: "string",
  date: "string",
  author: Named.or("null"),
  categories: Named.array(),
  tags: Named.array(),
});
export type EntryView = typeof EntryView.infer;

/** A section with everything it needs to be drawn. */
export const SectionView = type({
  id: "string",
  kind: SectionKind,
  style: SectionStyle,
  title: "string",
  lead: "string",
  posts: PostCard.array(),
  entry: EntryView.or("null"),
  details: type({ label: "string", value: "string" }).array(),
  /** Where "more" leads, or empty. */
  more: "string",
  query: "string",
});
export type SectionView = typeof SectionView.infer;

const MenuLink = type({ label: "string", url: "string" });

/** A whole public page: the site's name and menus, and its sections in order. */
export const PageView = type({
  found: "boolean",
  title: "string",
  description: "string",
  siteName: "string",
  tagline: "string",
  footerText: "string",
  mainMenu: MenuLink.array(),
  footerMenu: MenuLink.array(),
  sections: SectionView.array(),
});
export type PageView = typeof PageView.infer;

export const PageRequest = type({
  type: PageType,
  "slug?": "string",
  "query?": "string",
});
export type PageRequest = typeof PageRequest.infer;

/** The signed-in person, as the server knows them. */
export const Account = type({
  userId: "string > 0",
  email: "string",
  roles: "string[]",
  token: "string > 0",
});
export type Account = typeof Account.infer;

export const EntryKind = type("'post' | 'page'");
export type EntryKind = typeof EntryKind.infer;

export const EntrySummary = type({
  id: "string",
  title: "string",
  slug: "string",
  status: "'draft' | 'published'",
  updated: "string",
  author: "string",
});
export type EntrySummary = typeof EntrySummary.infer;

/** A custom field an editor fills in. */
export const FieldDef = type({
  key: "string",
  label: "string",
  type: "'text' | 'long_text' | 'number' | 'yes_no' | 'choice' | 'link'",
  required: "boolean",
  options: "string[]",
  help: "string",
  group: "string",
});
export type FieldDef = typeof FieldDef.infer;

/** A post or page as the editor holds it. */
export const EntryDraft = type({
  "id?": "string",
  kind: EntryKind,
  title: "string",
  slug: "string",
  excerpt: "string",
  body: "string",
  status: "'draft' | 'published'",
  authorId: "string",
  featured: "boolean",
  /** Custom field values by field key. */
  fields: "Record<string, string | number | boolean | null>",
  termIds: "string[]",
});
export type EntryDraft = typeof EntryDraft.infer;

const Choice = type({ id: "string", name: "string" });

export const EditorData = type({
  draft: EntryDraft,
  authors: Choice.array(),
  categories: Choice.array(),
  tags: Choice.array(),
  fields: FieldDef.array(),
});
export type EditorData = typeof EditorData.infer;

export const TopicKind = type("'category' | 'tag'");
export type TopicKind = typeof TopicKind.infer;

export const Topic = type({
  id: "string",
  name: "string",
  slug: "string",
  description: "string",
  posts: "number",
});
export type Topic = typeof Topic.infer;

export const TopicDraft = type({
  "id?": "string",
  kind: TopicKind,
  name: "string",
  slug: "string",
  description: "string",
});
export type TopicDraft = typeof TopicDraft.infer;

export const MenuView = type({ slug: "string", name: "string", items: MenuLink.array() });
export type MenuView = typeof MenuView.infer;

export const SiteSettings = type({
  siteName: "string",
  tagline: "string",
  footerText: "string",
  postsPerPage: "number",
});
export type SiteSettings = typeof SiteSettings.infer;

export const LayoutView = type({
  pageType: PageType,
  name: "string",
  sections: LayoutSections,
});
export type LayoutView = typeof LayoutView.infer;

export const LayoutsData = type({
  layouts: LayoutView.array(),
  categories: type({ slug: "string", name: "string" }).array(),
});
export type LayoutsData = typeof LayoutsData.infer;

export const Overview = type({
  posts: "number",
  drafts: "number",
  pages: "number",
  categories: "number",
  tags: "number",
});
export type Overview = typeof Overview.infer;

/** What a change answers: done, or a sentence saying why not. */
export const Saved = type({ ok: "boolean", message: "string", id: "string" });
export type Saved = typeof Saved.infer;

/** Who is signed in, as the browser may know it. */
export const AccountView = type({
  email: "string",
  canEdit: "boolean",
  /** False until somebody owns the site; the first account to sign in becomes its admin. */
  hasOwner: "boolean",
});
export type AccountView = typeof AccountView.infer;

export const Credentials = type({ email: "string > 3", password: "string > 0" });
export type Credentials = typeof Credentials.infer;
