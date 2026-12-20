// The content service: every read and change of the site's content. It is the only file in
// this domain that talks to the database, and it does so through dbAdapter, so the same code
// runs on Supabase, plain Postgres and the in-memory store.
import { type } from "arktype";
import type { DbAdapter, DbRow, DbWhere } from "@/adapters/db";
import { cell, DbConflictError } from "@/adapters/db";
import { defineService, operation } from "@/core/contracts";
import { getDb } from "@/lib/db.server";
import { canEdit } from "@/lib/session.server";
import {
  Account,
  EditorData,
  EntryDraft,
  EntryKind,
  EntrySummary,
  type EntryView,
  type FieldDef,
  LayoutSections,
  LayoutsData,
  MenuView,
  Overview,
  PageRequest,
  type PageType,
  PageView,
  type PostCard,
  Saved,
  SECTIONS_FOR,
  type SectionView,
  SiteSettings,
  Topic,
  TopicDraft,
  TopicKind,
} from "./schema";
import { fieldProblems, slugify } from "./utils";

const text = (row: DbRow | undefined, column: string) => String(cell(row, column) ?? "");
const now = () => new Date().toISOString();
const byPosition = { orderBy: [{ column: "position" }] } as const;
const refused = (message: string) => ({ ok: false, message, id: "" });
const done = (id: string) => ({ ok: true, message: "", id });

/** The database as this person. Anyone without an editing role is refused here, whatever the store would allow. */
function editing(account: Account): DbAdapter {
  if (!canEdit(account)) throw new Error("This account may not change the site.");
  return getDb({ as: "user", token: account.token });
}

interface Post {
  readonly row: DbRow;
  readonly card: PostCard;
  readonly categories: readonly string[];
  readonly tags: readonly string[];
  readonly view: EntryView;
}

/** What every page needs: the site's name, its menus, and its published posts, newest first. */
async function loadSite(db: DbAdapter) {
  const [settings, menus, items, types, taxonomies, terms, authors] = await Promise.all([
    db.select("cl_settings", { limit: 1 }),
    db.select("cl_menus"),
    db.select("cl_menu_items", byPosition),
    db.select("cl_content_types"),
    db.select("cl_taxonomies"),
    db.select("cl_terms", byPosition),
    db.select("cl_authors"),
  ]);
  const typeId = (slug: string) =>
    text(
      types.find((row) => cell(row, "slug") === slug),
      "id",
    );
  const taxonomyOf = (term: DbRow) =>
    text(
      taxonomies.find((row) => cell(row, "id") === cell(term, "taxonomy_id")),
      "slug",
    );
  const named = (row: DbRow) => ({ name: text(row, "name"), slug: text(row, "slug") });
  const authorOf = (row: DbRow) => {
    const author = authors.find((one) => cell(one, "id") === cell(row, "author_id"));
    return author ? named(author) : null;
  };
  const viewOf = (row: DbRow, kind: "post" | "page", linked: readonly DbRow[]): EntryView => {
    const fields = (cell(row, "fields") ?? {}) as Record<string, unknown>;
    const { subtitle } = fields;
    return {
      kind,
      title: text(row, "title"),
      subtitle: typeof subtitle === "string" ? subtitle : "",
      excerpt: text(row, "excerpt"),
      body: text(row, "body"),
      date: text(row, "published_at"),
      author: authorOf(row),
      categories: linked.filter((term) => taxonomyOf(term) === "category").map(named),
      tags: linked.filter((term) => taxonomyOf(term) === "tag").map(named),
    };
  };
  const postsOf = async (entries: readonly DbRow[]): Promise<Post[]> => {
    const links =
      entries.length > 0
        ? await db.select("cl_entry_terms", {
            where: { entry_id: entries.map((row) => cell(row, "id")) },
          })
        : [];
    return entries.map((row) => {
      const linked = terms.filter((term) =>
        links.some(
          (link) =>
            cell(link, "entry_id") === cell(row, "id") &&
            cell(link, "term_id") === cell(term, "id"),
        ),
      );
      const view = viewOf(row, "post", linked);
      return {
        row,
        view,
        card: {
          slug: text(row, "slug"),
          title: view.title,
          excerpt: view.excerpt,
          date: view.date,
          author: view.author,
          categories: view.categories,
        },
        categories: view.categories.map((term) => term.slug),
        tags: view.tags.map((term) => term.slug),
      };
    });
  };
  const findPosts = async (where: DbWhere, limit: number): Promise<Post[]> =>
    postsOf(
      await db.select("cl_entries", {
        where: { ...where, content_type_id: typeId("post"), status: "published" },
        orderBy: [{ column: "published_at", direction: "desc" }],
        limit,
      }),
    );
  const posts = await findPosts({}, 200);
  const menu = (slug: string) => {
    const id = text(
      menus.find((row) => cell(row, "slug") === slug),
      "id",
    );
    return items
      .filter((item) => cell(item, "menu_id") === id)
      .map((item) => ({ label: text(item, "label"), url: text(item, "url") }));
  };
  const [site] = settings;
  return {
    chrome: {
      siteName: text(site, "site_name") || "Untitled site",
      tagline: text(site, "tagline"),
      footerText: text(site, "footer_text"),
      mainMenu: menu("main"),
      footerMenu: menu("footer"),
    },
    perPage: Number(cell(site, "posts_per_page") ?? 10),
    posts,
    terms,
    taxonomyOf,
    authors,
    typeId,
    viewOf,
    postsOf,
    findPosts,
  };
}

type Site = Awaited<ReturnType<typeof loadSite>>;

/** What a page is about: the entry, topic, author or search it was asked for. */
interface Subject {
  readonly title: string;
  readonly lead: string;
  readonly entry: EntryView | null;
  readonly entryRow: DbRow | null;
  readonly list: readonly Post[];
  readonly query: string;
}

async function subjectOf(db: DbAdapter, site: Site, request: PageRequest): Promise<Subject | null> {
  const slug = request.slug ?? "";
  const none = { entry: null, entryRow: null, query: "" };
  switch (request.type) {
    case "home":
      return { ...none, title: site.chrome.siteName, lead: site.chrome.tagline, list: site.posts };
    case "post": {
      const [post] = await site.findPosts({ slug }, 1);
      if (!post) return null;
      const related = site.posts.filter(
        (one) =>
          one.card.slug !== slug && one.categories.some((term) => post.categories.includes(term)),
      );
      return {
        title: post.view.title,
        lead: post.view.excerpt,
        entry: post.view,
        entryRow: post.row,
        list: related,
        query: "",
      };
    }
    case "page": {
      const [row] = await db.select("cl_entries", {
        where: { content_type_id: site.typeId("page"), slug, status: "published" },
      });
      if (!row) return null;
      const entry = site.viewOf(row, "page", []);
      return {
        title: entry.title,
        lead: entry.excerpt,
        entry,
        entryRow: row,
        list: site.posts,
        query: "",
      };
    }
    case "category":
    case "tag": {
      const term = site.terms.find(
        (row) => cell(row, "slug") === slug && site.taxonomyOf(row) === request.type,
      );
      if (!term) return null;
      const links = await db.select("cl_entry_terms", { where: { term_id: cell(term, "id") } });
      const list =
        links.length > 0
          ? await site.findPosts({ id: links.map((link) => cell(link, "entry_id")) }, 200)
          : [];
      return { ...none, title: text(term, "name"), lead: text(term, "description"), list };
    }
    case "author": {
      const author = site.authors.find((row) => cell(row, "slug") === slug);
      if (!author) return null;
      const list = await site.findPosts({ author_id: cell(author, "id") }, 200);
      return { ...none, title: text(author, "name"), lead: text(author, "bio"), list };
    }
    case "search": {
      const query = (request.query ?? "").trim();
      const hits = query
        ? await db.select("cl_entries", {
            where: { content_type_id: site.typeId("post"), status: "published" },
            search: { columns: ["title", "excerpt", "body"], text: query },
            orderBy: [{ column: "published_at", direction: "desc" }],
            limit: 200,
          })
        : [];
      const list = await site.postsOf(hits);
      const lead = query
        ? `${list.length} ${list.length === 1 ? "post" : "posts"} for "${query}"`
        : "Type a word or two to find posts.";
      return { ...none, title: "Search", lead, list, query };
    }
    default:
      return {
        ...none,
        title: "Page not found",
        lead: "The page you asked for is not here. It may have moved.",
        list: site.posts,
      };
  }
}

async function fieldsOf(db: DbAdapter, typeId: string): Promise<FieldDef[]> {
  const groups = await db.select("cl_field_groups", {
    where: { content_type_id: typeId },
    ...byPosition,
  });
  if (groups.length === 0) return [];
  const fields = await db.select("cl_fields", {
    where: { group_id: groups.map((group) => cell(group, "id")) },
    ...byPosition,
  });
  return groups.flatMap((group) =>
    fields
      .filter((field) => cell(field, "group_id") === cell(group, "id"))
      .map((field) => ({
        key: text(field, "key"),
        label: text(field, "label"),
        type: text(field, "type") as FieldDef["type"],
        required: cell(field, "required") === true,
        options: ((cell(field, "options") ?? []) as unknown[]).map(String),
        help: text(field, "help"),
        group: text(group, "name"),
      })),
  );
}

const shown = (value: unknown) =>
  value === true
    ? "Yes"
    : value === false
      ? "No"
      : value === undefined || value === null
        ? ""
        : String(value);

async function readPage(request: PageRequest): Promise<PageView> {
  const db = getDb();
  const site = await loadSite(db);
  const found = await subjectOf(db, site, request);
  const pageType: PageType = found ? request.type : "not-found";
  const subject = found ?? (await subjectOf(db, site, { type: "not-found" }));
  if (!subject) throw new Error("The not-found page has no subject.");
  const [layout] = await db.select("cl_layouts", { where: { page_type: pageType } });
  const parsed = LayoutSections(cell(layout, "sections") ?? []);
  const stored = parsed instanceof type.errors ? [] : parsed;
  const values = (cell(subject.entryRow, "fields") ?? {}) as Record<string, unknown>;
  const details =
    subject.entry?.kind === "post"
      ? (await fieldsOf(db, site.typeId("post")))
          .filter((field) => field.key !== "subtitle")
          .map((field) => ({ label: field.label, value: shown(values[field.key]) }))
          .filter((detail) => detail.value !== "")
      : [];
  const cards = (posts: readonly Post[], count: number) =>
    posts.slice(0, count).map((post) => post.card);
  const sections: SectionView[] = stored.map((section) => {
    const count = section.count ?? site.perPage;
    const base: SectionView = {
      id: section.id,
      kind: section.kind,
      style: section.style,
      title: section.title ?? "",
      lead: "",
      posts: [],
      entry: null,
      details: [],
      more: "",
      query: subject.query,
    };
    switch (section.kind) {
      case "featured-grid": {
        const featured = site.posts.filter((post) => cell(post.row, "featured") === true);
        return { ...base, posts: cards(featured.length > 0 ? featured : site.posts, count) };
      }
      case "latest-list":
        return { ...base, posts: cards(site.posts, count) };
      case "category-block": {
        const term = site.terms.find(
          (row) => cell(row, "slug") === section.term && site.taxonomyOf(row) === "category",
        );
        const list = site.posts.filter((post) => post.categories.includes(section.term ?? ""));
        return {
          ...base,
          title: section.title || text(term, "name"),
          posts: cards(list, count),
          more: term ? `/category/${text(term, "slug")}` : "",
        };
      }
      case "post-header":
      case "post-body":
        return { ...base, entry: subject.entry };
      case "post-details":
        return { ...base, details };
      case "related-posts":
        return { ...base, posts: cards(subject.list, count) };
      case "archive-list":
        return { ...base, posts: cards(subject.list, count) };
      default:
        return { ...base, title: section.title || subject.title, lead: subject.lead };
    }
  });
  const { siteName } = site.chrome;
  return {
    found: found !== null,
    title: pageType === "home" ? siteName : `${subject.title} · ${siteName}`,
    description: subject.lead || site.chrome.tagline,
    ...site.chrome,
    sections,
  };
}

async function saveEntry(account: Account, draft: EntryDraft) {
  const db = editing(account);
  const title = draft.title.trim();
  if (!title) return refused("Give it a title.");
  const slug = slugify.fn(draft.slug || title);
  if (!slug) return refused("The address needs at least one letter or number.");
  const [kind] = await db.select("cl_content_types", { where: { slug: draft.kind } });
  if (!kind) return refused("That kind of content does not exist.");
  const typeId = text(kind, "id");
  const problems = fieldProblems.fn(await fieldsOf(db, typeId), draft.fields);
  if (problems.length > 0) return refused(problems.join(" "));
  const id = draft.id ?? crypto.randomUUID();
  const [existing] = draft.id ? await db.select("cl_entries", { where: { id } }) : [];
  if (draft.id && !existing) return refused("That post is no longer there.");
  const stamp = now();
  const published = draft.status === "published";
  const changes = {
    slug,
    title,
    excerpt: draft.excerpt.trim(),
    body: draft.body,
    status: draft.status,
    author_id: draft.authorId || null,
    featured: draft.featured,
    fields: draft.fields,
    published_at: published ? text(existing, "published_at") || stamp : null,
    updated_at: stamp,
  };
  try {
    if (existing) await db.update("cl_entries", { id }, changes);
    else
      await db.insert("cl_entries", [
        { id, content_type_id: typeId, media_id: null, created_at: stamp, ...changes },
      ]);
  } catch (error) {
    if (error instanceof DbConflictError)
      return refused(`The address "${slug}" is already used. Choose another.`);
    throw error;
  }
  await db.remove("cl_entry_terms", { entry_id: id });
  const termIds = [...new Set(draft.termIds)];
  if (termIds.length > 0)
    await db.insert(
      "cl_entry_terms",
      termIds.map((termId) => ({ entry_id: id, term_id: termId })),
    );
  return done(id);
}

async function topicsOf(db: DbAdapter, kind: string) {
  const [taxonomy] = await db.select("cl_taxonomies", { where: { slug: kind } });
  const taxonomyId = text(taxonomy, "id");
  const terms = taxonomy
    ? await db.select("cl_terms", { where: { taxonomy_id: taxonomyId }, ...byPosition })
    : [];
  return { taxonomyId, terms };
}

export const content = defineService({
  name: "content",
  operations: {
    /** A whole public page, laid out from its page type's layout row. */
    page: operation({ input: PageRequest, output: PageView, run: readPage }),

    overview: operation({
      input: type({ account: Account }),
      output: Overview,
      run: async ({ account }) => {
        const db = editing(account);
        const [types, entries, taxonomies, terms] = await Promise.all([
          db.select("cl_content_types"),
          db.select("cl_entries"),
          db.select("cl_taxonomies"),
          db.select("cl_terms"),
        ]);
        const idOf = (rows: readonly DbRow[], slug: string) =>
          text(
            rows.find((row) => cell(row, "slug") === slug),
            "id",
          );
        const of = (slug: string) =>
          entries.filter((row) => cell(row, "content_type_id") === idOf(types, slug));
        const topics = (slug: string) =>
          terms.filter((row) => cell(row, "taxonomy_id") === idOf(taxonomies, slug)).length;
        return {
          posts: of("post").length,
          drafts: of("post").filter((row) => cell(row, "status") === "draft").length,
          pages: of("page").length,
          categories: topics("category"),
          tags: topics("tag"),
        };
      },
    }),

    entries: operation({
      input: type({ account: Account, kind: EntryKind }),
      output: EntrySummary.array(),
      run: async ({ account, kind }) => {
        const db = editing(account);
        const [[type_], authors] = await Promise.all([
          db.select("cl_content_types", { where: { slug: kind } }),
          db.select("cl_authors"),
        ]);
        const rows = await db.select("cl_entries", {
          where: { content_type_id: text(type_, "id") },
          orderBy: [{ column: "updated_at", direction: "desc" }],
        });
        return rows.map((row) => ({
          id: text(row, "id"),
          title: text(row, "title"),
          slug: text(row, "slug"),
          status: cell(row, "status") === "published" ? ("published" as const) : ("draft" as const),
          updated: text(row, "updated_at"),
          author: text(
            authors.find((author) => cell(author, "id") === cell(row, "author_id")),
            "name",
          ),
        }));
      },
    }),

    /** Everything the editor screen needs: the post (or a blank one) and what can be picked. */
    editor: operation({
      input: type({ account: Account, kind: EntryKind, "id?": "string" }),
      output: EditorData.or("null"),
      run: async ({ account, kind, id }) => {
        const db = editing(account);
        const [[type_], authors, categories, tags] = await Promise.all([
          db.select("cl_content_types", { where: { slug: kind } }),
          db.select("cl_authors", { orderBy: [{ column: "name" }] }),
          topicsOf(db, "category"),
          topicsOf(db, "tag"),
        ]);
        const typeId = text(type_, "id");
        const [row] = id
          ? await db.select("cl_entries", { where: { id, content_type_id: typeId } })
          : [];
        if (id && !row) return null;
        const links = row ? await db.select("cl_entry_terms", { where: { entry_id: id } }) : [];
        const choices = (rows: readonly DbRow[]) =>
          rows.map((one) => ({ id: text(one, "id"), name: text(one, "name") }));
        return {
          draft: {
            ...(row ? { id: text(row, "id") } : {}),
            kind,
            title: text(row, "title"),
            slug: text(row, "slug"),
            excerpt: text(row, "excerpt"),
            body: text(row, "body"),
            status:
              cell(row, "status") === "published" ? ("published" as const) : ("draft" as const),
            authorId: text(row, "author_id"),
            featured: cell(row, "featured") === true,
            fields: (cell(row, "fields") ?? {}) as EntryDraft["fields"],
            termIds: links.map((link) => text(link, "term_id")),
          },
          authors: choices(authors),
          categories: kind === "post" ? choices(categories.terms) : [],
          tags: kind === "post" ? choices(tags.terms) : [],
          fields: await fieldsOf(db, typeId),
        };
      },
    }),

    saveEntry: operation({
      input: type({ account: Account, draft: EntryDraft }),
      output: Saved,
      run: ({ account, draft }) => saveEntry(account, draft),
    }),

    removeEntry: operation({
      input: type({ account: Account, id: "string > 0" }),
      output: Saved,
      run: async ({ account, id }) => {
        const db = editing(account);
        await db.remove("cl_entry_terms", { entry_id: id });
        const removed = await db.remove("cl_entries", { id });
        return removed > 0 ? done(id) : refused("That post is no longer there.");
      },
    }),

    topics: operation({
      input: type({ account: Account, kind: TopicKind }),
      output: Topic.array(),
      run: async ({ account, kind }) => {
        const db = editing(account);
        const { terms } = await topicsOf(db, kind);
        const links =
          terms.length > 0
            ? await db.select("cl_entry_terms", {
                where: { term_id: terms.map((row) => cell(row, "id")) },
              })
            : [];
        return terms.map((row) => ({
          id: text(row, "id"),
          name: text(row, "name"),
          slug: text(row, "slug"),
          description: text(row, "description"),
          posts: links.filter((link) => cell(link, "term_id") === cell(row, "id")).length,
        }));
      },
    }),

    saveTopic: operation({
      input: type({ account: Account, draft: TopicDraft }),
      output: Saved,
      run: async ({ account, draft }) => {
        const db = editing(account);
        const name = draft.name.trim();
        if (!name) return refused("Give it a name.");
        const slug = slugify.fn(draft.slug || name);
        if (!slug) return refused("The address needs at least one letter or number.");
        const { taxonomyId, terms } = await topicsOf(db, draft.kind);
        if (!taxonomyId) return refused("That kind of topic does not exist.");
        const id = draft.id ?? crypto.randomUUID();
        const changes = { slug, name, description: draft.description.trim() };
        try {
          if (draft.id) {
            const changed = await db.update("cl_terms", { id, taxonomy_id: taxonomyId }, changes);
            if (changed.length === 0) return refused("That one is no longer there.");
          } else
            await db.insert("cl_terms", [
              { id, taxonomy_id: taxonomyId, position: terms.length, ...changes },
            ]);
        } catch (error) {
          if (error instanceof DbConflictError)
            return refused(`The address "${slug}" is already used. Choose another.`);
          throw error;
        }
        return done(id);
      },
    }),

    removeTopic: operation({
      input: type({ account: Account, id: "string > 0" }),
      output: Saved,
      run: async ({ account, id }) => {
        const db = editing(account);
        await db.remove("cl_entry_terms", { term_id: id });
        const removed = await db.remove("cl_terms", { id });
        return removed > 0 ? done(id) : refused("That one is no longer there.");
      },
    }),

    menus: operation({
      input: type({ account: Account }),
      output: MenuView.array(),
      run: async ({ account }) => {
        const db = editing(account);
        const [menus, items] = await Promise.all([
          db.select("cl_menus", { orderBy: [{ column: "name", direction: "desc" }] }),
          db.select("cl_menu_items", byPosition),
        ]);
        return menus.map((menu) => ({
          slug: text(menu, "slug"),
          name: text(menu, "name"),
          items: items
            .filter((item) => cell(item, "menu_id") === cell(menu, "id"))
            .map((item) => ({ label: text(item, "label"), url: text(item, "url") })),
        }));
      },
    }),

    saveMenu: operation({
      input: type({ account: Account, menu: MenuView }),
      output: Saved,
      run: async ({ account, menu }) => {
        const db = editing(account);
        const [row] = await db.select("cl_menus", { where: { slug: menu.slug } });
        if (!row) return refused("That menu does not exist.");
        const items = menu.items.map((item) => ({
          label: item.label.trim(),
          url: item.url.trim(),
        }));
        if (items.some((item) => !item.label || !/^(\/|https?:\/\/)/.test(item.url)))
          return refused("Every link needs a name and an address that starts with / or https://.");
        const menuId = text(row, "id");
        await db.remove("cl_menu_items", { menu_id: menuId });
        if (items.length > 0)
          await db.insert(
            "cl_menu_items",
            items.map((item, position) => ({
              id: crypto.randomUUID(),
              menu_id: menuId,
              position,
              ...item,
            })),
          );
        return done(menuId);
      },
    }),

    settings: operation({
      input: type({ account: Account }),
      output: SiteSettings,
      run: async ({ account }) => {
        const [row] = await editing(account).select("cl_settings", { limit: 1 });
        return {
          siteName: text(row, "site_name"),
          tagline: text(row, "tagline"),
          footerText: text(row, "footer_text"),
          postsPerPage: Number(cell(row, "posts_per_page") ?? 10),
        };
      },
    }),

    saveSettings: operation({
      input: type({ account: Account, settings: SiteSettings }),
      output: Saved,
      run: async ({ account, settings }) => {
        const db = editing(account);
        const siteName = settings.siteName.trim();
        if (!siteName) return refused("The site needs a name.");
        if (
          !Number.isInteger(settings.postsPerPage) ||
          settings.postsPerPage < 1 ||
          settings.postsPerPage > 50
        )
          return refused("Posts on a page must be a whole number from 1 to 50.");
        const values = {
          site_name: siteName,
          tagline: settings.tagline.trim(),
          footer_text: settings.footerText.trim(),
          posts_per_page: settings.postsPerPage,
          updated_at: now(),
        };
        const changed = await db.update("cl_settings", { id: 1 }, values);
        if (changed.length === 0) await db.insert("cl_settings", [{ id: 1, ...values }]);
        return done("1");
      },
    }),

    layouts: operation({
      input: type({ account: Account }),
      output: LayoutsData,
      run: async ({ account }) => {
        const db = editing(account);
        const [rows, categories] = await Promise.all([
          db.select("cl_layouts", { orderBy: [{ column: "name" }] }),
          topicsOf(db, "category"),
        ]);
        return {
          layouts: rows.map((row) => {
            const sections = LayoutSections(cell(row, "sections"));
            return {
              pageType: text(row, "page_type") as PageType,
              name: text(row, "name"),
              sections: sections instanceof type.errors ? [] : sections,
            };
          }),
          categories: categories.terms.map((row) => ({
            slug: text(row, "slug"),
            name: text(row, "name"),
          })),
        };
      },
    }),

    saveLayout: operation({
      input: type({ account: Account, pageType: "string", sections: LayoutSections }),
      output: Saved,
      run: async ({ account, pageType, sections }) => {
        const db = editing(account);
        const allowed = Object.hasOwn(SECTIONS_FOR, pageType)
          ? SECTIONS_FOR[pageType as PageType]
          : undefined;
        if (!allowed) return refused("That kind of page does not exist.");
        if (sections.some((section) => !allowed.includes(section.kind)))
          return refused("One of those sections cannot go on this kind of page.");
        if (new Set(sections.map((section) => section.id)).size !== sections.length)
          return refused("Two sections have the same name.");
        const changed = await db.update(
          "cl_layouts",
          { page_type: pageType },
          { sections, updated_at: now() },
        );
        return changed.length > 0 ? done(pageType) : refused("That layout does not exist.");
      },
    }),
  },
});
