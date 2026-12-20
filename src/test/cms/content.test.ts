// @vitest-environment node
// The content service, whole chain: the real migrations and the demo content go into a
// database; whole pages and the editor's changes come out, through dbAdapter only.
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { content } from "@/domain/cms/content/content.server";
import { provideDb } from "@/lib/db.server";

import { createPgliteDbAdapter } from "../adapters/postgres.harness";

const { operations } = content;
const editor = { userId: "u1", email: "ed@example.com", roles: ["editor"], token: "t" };
const reader = { ...editor, roles: [] };
const blank = {
  kind: "post" as const,
  title: "A brand new story",
  slug: "",
  excerpt: "Fresh off the press.",
  body: "First paragraph.\n\n## Then\n\nSecond paragraph about zeppelins.",
  status: "published" as const,
  authorId: "",
  featured: false,
  fields: { kind: "News" },
  termIds: [] as string[],
};

beforeAll(() => provideDb(createPgliteDbAdapter({ seed: true })));
afterAll(() => provideDb(undefined));

describe("public pages come from layout rows", () => {
  it("lays the front page out as the home layout says, each section in its own style", async () => {
    const page = await operations.page({ type: "home" });
    expect(page.title).toBe("The Tidewater Ledger");
    expect(page.mainMenu.map((item) => item.label)).toEqual([
      "Home",
      "News",
      "Business",
      "Culture",
      "Food",
      "Outdoors",
      "Search",
    ]);
    expect(page.sections.map((s) => [s.kind, s.style, s.title, s.posts.length])).toEqual([
      ["featured-grid", "retro", "Top stories", 3],
      ["latest-list", "none", "Latest", 6],
      ["category-block", "flat", "News", 3],
      ["category-block", "glass", "Food", 2],
      ["category-block", "flat", "Outdoors", 2],
    ]);
    const [featured, latest, news] = page.sections;
    expect(featured?.posts.map((post) => post.slug)).toEqual([
      "ferry-returns-to-the-island",
      "oyster-season-opens-early",
      "the-bakery-that-never-closes",
    ]);
    expect(latest?.posts[0]?.slug).toBe("ferry-returns-to-the-island");
    expect(news?.more).toBe("/category/news");
    expect(news?.posts.every((post) => post.categories[0]?.slug === "news")).toBe(true);
  });

  it("shows a post with its author, topics and custom field values", async () => {
    const page = await operations.page({ type: "post", slug: "oyster-season-opens-early" });
    expect(page.found).toBe(true);
    expect(page.title).toBe("Oyster season opens two weeks early · The Tidewater Ledger");
    const [header, body, details, related] = page.sections;
    expect(header?.entry?.subtitle).toBe("The best survey counts in a decade");
    expect(header?.entry?.author).toEqual({ name: "Daniel Reyes", slug: "daniel-reyes" });
    expect(body?.entry?.tags.map((tag) => tag.slug)).toEqual(["waterfront", "oysters"]);
    expect(details?.details).toEqual([
      { label: "Minutes to read", value: "3" },
      { label: "Kind of story", value: "News" },
      { label: "Paid for by a sponsor", value: "No" },
    ]);
    expect(related?.posts.map((post) => post.slug)).toEqual([
      "ferry-returns-to-the-island",
      "school-board-backs-later-start",
    ]);
  });

  it("lists a category, a tag and an author, and finds posts by a word in their text", async () => {
    const list = async (request: Parameters<typeof operations.page>[0]) => {
      const page = await operations.page(request);
      return page.sections.flatMap((section) => section.posts.map((post) => post.slug));
    };
    expect(await list({ type: "category", slug: "food" })).toEqual([
      "the-bakery-that-never-closes",
      "crab-cakes-ranked",
    ]);
    expect(await list({ type: "tag", slug: "oysters" })).toEqual(["oyster-season-opens-early"]);
    expect(await list({ type: "author", slug: "priya-nair" })).toHaveLength(4);
    expect(await list({ type: "search", query: "LIGHTHOUSE" })).toEqual([
      "the-lighthouse-keepers-log",
    ]);
    const nothing = await operations.page({ type: "search", query: "zzzz" });
    expect(nothing.sections[0]?.lead).toBe('0 posts for "zzzz"');
  });

  it("answers the not-found layout for a post, page or topic that is not there", async () => {
    for (const request of [
      { type: "post", slug: "no-such-post" },
      { type: "page", slug: "no-such-page" },
      { type: "category", slug: "oysters" },
    ] as const) {
      const page = await operations.page(request);
      expect(page.found).toBe(false);
      expect(page.sections.map((section) => section.kind)).toEqual(["message", "latest-list"]);
      expect(page.sections[0]?.title).toBe("We could not find that page");
    }
    expect((await operations.page({ type: "page", slug: "about" })).found).toBe(true);
  });
});

describe("only an editor changes the site", () => {
  it("refuses every change and every admin read from an account with no editing role", async () => {
    const refused = /may not change the site/;
    await expect(operations.saveEntry({ account: reader, draft: blank })).rejects.toThrow(refused);
    await expect(operations.entries({ account: reader, kind: "post" })).rejects.toThrow(refused);
    await expect(operations.removeTopic({ account: reader, id: "x" })).rejects.toThrow(refused);
    await expect(
      operations.saveSettings({
        account: reader,
        settings: { siteName: "Mine", tagline: "", footerText: "", postsPerPage: 5 },
      }),
    ).rejects.toThrow(refused);
    expect((await operations.page({ type: "home" })).siteName).toBe("The Tidewater Ledger");
  });
});

describe("an editor writes a post", () => {
  it("keeps a draft off the site, then publishes it into its category and the search", async () => {
    const options = await operations.editor({ account: editor, kind: "post" });
    const food = options?.categories.find((choice) => choice.name === "Food");
    const draft = { ...blank, status: "draft" as const, termIds: [food?.id ?? ""] };
    const saved = await operations.saveEntry({ account: editor, draft });
    expect(saved.ok).toBe(true);
    const slugs = async (request: Parameters<typeof operations.page>[0]) =>
      (await operations.page(request)).sections.flatMap((s) => s.posts.map((post) => post.slug));
    expect(await slugs({ type: "category", slug: "food" })).not.toContain("a-brand-new-story");
    expect((await operations.page({ type: "post", slug: "a-brand-new-story" })).found).toBe(false);

    const again = await operations.editor({ account: editor, kind: "post", id: saved.id });
    expect(again?.draft).toMatchObject({ title: "A brand new story", slug: "a-brand-new-story" });
    const published = await operations.saveEntry({
      account: editor,
      draft: { ...draft, id: saved.id, status: "published" },
    });
    expect(published).toEqual({ ok: true, message: "", id: saved.id });
    expect((await slugs({ type: "category", slug: "food" }))[0]).toBe("a-brand-new-story");
    expect(await slugs({ type: "search", query: "zeppelins" })).toEqual(["a-brand-new-story"]);
    const page = await operations.page({ type: "post", slug: "a-brand-new-story" });
    expect(page.sections[1]?.entry?.body).toContain("## Then");

    expect((await operations.removeEntry({ account: editor, id: saved.id })).ok).toBe(true);
    expect((await operations.page({ type: "post", slug: "a-brand-new-story" })).found).toBe(false);
  });

  it("says in plain words why a post cannot be saved, and saves nothing", async () => {
    const before = (await operations.entries({ account: editor, kind: "post" })).length;
    const save = (draft: typeof blank) => operations.saveEntry({ account: editor, draft });
    expect((await save({ ...blank, title: "  " })).message).toBe("Give it a title.");
    expect((await save({ ...blank, slug: "crab-cakes-ranked" })).message).toBe(
      'The address "crab-cakes-ranked" is already used. Choose another.',
    );
    expect((await save({ ...blank, fields: {} as typeof blank.fields })).message).toBe(
      "Kind of story is needed.",
    );
    expect((await save({ ...blank, fields: { kind: "Gossip" } })).message).toBe(
      "Kind of story must be one of: News, Feature, Opinion.",
    );
    expect((await operations.entries({ account: editor, kind: "post" })).length).toBe(before);
  });
});

describe("an editor manages topics, menus, layouts and settings", () => {
  it("adds, renames and removes a category, taking it off its posts", async () => {
    const added = await operations.saveTopic({
      account: editor,
      draft: { kind: "category", name: "Sport", slug: "", description: "Games." },
    });
    const topics = await operations.topics({ account: editor, kind: "category" });
    expect(topics.at(-1)).toEqual({
      id: added.id,
      name: "Sport",
      slug: "sport",
      description: "Games.",
      posts: 0,
    });
    expect(
      (
        await operations.saveTopic({
          account: editor,
          draft: { kind: "category", name: "News again", slug: "news", description: "" },
        })
      ).message,
    ).toBe('The address "news" is already used. Choose another.');
    const food = topics.find((topic) => topic.slug === "food");
    expect(food?.posts).toBe(2);
    await operations.removeTopic({ account: editor, id: food?.id ?? "" });
    expect((await operations.page({ type: "category", slug: "food" })).found).toBe(false);
    const bakery = await operations.page({ type: "post", slug: "the-bakery-that-never-closes" });
    expect(bakery.sections[0]?.entry?.categories).toEqual([]);
  });

  it("saves a menu in the order given and refuses a link with no address", async () => {
    const [main] = await operations.menus({ account: editor });
    expect(main?.slug).toBe("main");
    const items = [
      { label: "Front page", url: "/" },
      { label: "Elsewhere", url: "https://example.com" },
    ];
    expect(
      (await operations.saveMenu({ account: editor, menu: { slug: "main", name: "", items } })).ok,
    ).toBe(true);
    expect((await operations.page({ type: "home" })).mainMenu).toEqual(items);
    const bad = { slug: "main", name: "", items: [{ label: "Broken", url: "nowhere" }] };
    expect((await operations.saveMenu({ account: editor, menu: bad })).ok).toBe(false);
    expect((await operations.page({ type: "home" })).mainMenu).toEqual(items);
  });

  it("changes a layout's sections and styles, and refuses a section that does not belong", async () => {
    const sections = [
      {
        id: "latest",
        kind: "latest-list" as const,
        style: "glass" as const,
        title: "Fresh",
        count: 2,
      },
    ];
    expect((await operations.saveLayout({ account: editor, pageType: "home", sections })).ok).toBe(
      true,
    );
    const page = await operations.page({ type: "home" });
    expect(page.sections.map((s) => [s.kind, s.style, s.title, s.posts.length])).toEqual([
      ["latest-list", "glass", "Fresh", 2],
    ]);
    const wrong = [{ id: "body", kind: "post-body" as const, style: "none" as const }];
    expect(
      (await operations.saveLayout({ account: editor, pageType: "home", sections: wrong })).message,
    ).toBe("One of those sections cannot go on this kind of page.");
    expect((await operations.page({ type: "home" })).sections).toHaveLength(1);
  });

  it("renames the site everywhere and refuses a setting that makes no sense", async () => {
    const settings = {
      siteName: "The Bay Courier",
      tagline: "New name",
      footerText: "",
      postsPerPage: 5,
    };
    expect((await operations.saveSettings({ account: editor, settings })).ok).toBe(true);
    const page = await operations.page({ type: "author", slug: "maya-okafor" });
    expect(page.title).toBe("Maya Okafor · The Bay Courier");
    expect(page.sections[1]?.posts).toHaveLength(4);
    expect(
      (
        await operations.saveSettings({
          account: editor,
          settings: { ...settings, postsPerPage: 0 },
        })
      ).message,
    ).toBe("Posts on a page must be a whole number from 1 to 50.");
    expect(await operations.settings({ account: editor })).toEqual(settings);
  });
});
