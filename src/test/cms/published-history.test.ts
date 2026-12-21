// Older published entries must remain reachable independently of the home page's window.
import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cell } from "@/adapters/db";
import { site } from "@/domain/cms";
import { content } from "@/domain/cms/content/content.server";
import { provideDb } from "@/lib/db.server";
import { createPgliteDbAdapter } from "../adapters/postgres.harness";

const db = createPgliteDbAdapter({ seed: true });
const page = content.operations.page;

beforeAll(async () => {
  provideDb(db);
  const [post] = await db.select("cl_content_types", { where: { slug: "post" } });
  const stamp = "2026-12-20T00:00:00.000Z";
  await db.insert(
    "cl_entries",
    Array.from({ length: 201 }, (_, index) => ({
      id: crypto.randomUUID(),
      content_type_id: cell(post, "id"),
      slug: `newer-${index}`,
      title: `Newer story ${index}`,
      excerpt: "Newer than every demo story.",
      body: "Newer text.",
      status: "published",
      author_id: null,
      media_id: null,
      featured: false,
      fields: {},
      published_at: stamp,
      created_at: stamp,
      updated_at: stamp,
    })),
  );
});
afterAll(() => provideDb(undefined));

describe("published history beyond the newest 200 entries", () => {
  it("opens an older post with its text, author, categories and tags", async () => {
    const result = await page({ type: "post", slug: "oyster-season-opens-early" });
    expect(result.found).toBe(true);
    expect(result.sections[0]?.entry).toMatchObject({
      title: "Oyster season opens two weeks early",
      author: { slug: "daniel-reyes" },
      categories: [{ slug: "news" }],
    });
    expect(result.sections[1]?.entry?.body).not.toBe("");
    expect(result.sections[1]?.entry?.tags.map((tag) => tag.slug)).toContain("oysters");
    render(createElement(site.SitePage.Component, { page: result }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Oyster season opens two weeks early",
    );
    expect(screen.getByRole("link", { name: "By Daniel Reyes" }).getAttribute("href")).toBe(
      "/author/daniel-reyes",
    );
  });

  it.each([
    { type: "category" as const, slug: "news" },
    { type: "tag" as const, slug: "oysters" },
    { type: "author" as const, slug: "daniel-reyes" },
    { type: "search" as const, query: "oyster season" },
  ])(
    "queries older matching entries for $type instead of filtering the home window",
    async (request) => {
      const result = await page(request);
      expect(
        result.sections.flatMap((section) => section.posts.map((post) => post.slug)),
      ).toContain("oyster-season-opens-early");
      render(createElement(site.SitePage.Component, { page: result }));
      expect(
        screen
          .getByRole("link", { name: "Oyster season opens two weeks early" })
          .getAttribute("href"),
      ).toBe("/posts/oyster-season-opens-early");
    },
  );
});
