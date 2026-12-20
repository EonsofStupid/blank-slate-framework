import { describe, expect, it } from "vitest";

import { cell, type DbAdapter, DbConflictError, DbSchemaError } from "@/adapters/db";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = (day: number) => new Date(Date.UTC(2026, 0, day)).toISOString();
const author = (n: number, slug: string, name = slug) => ({
  id: id(n),
  slug,
  name,
  bio: `About ${name}`,
  created_at: at(n),
});

/** Every dbAdapter provider must pass this suite. */
export function describeDbContract(provider: string, create: () => DbAdapter) {
  describe(`dbAdapter contract: ${provider}`, () => {
    it("reports its provider id", () => {
      expect(create().provider).toBe(provider);
    });

    it("stores rows and reads them back unchanged, times as ISO text", async () => {
      const db = create();
      const inserted = await db.insert("cl_authors", [author(1, "ada"), author(2, "bo")]);
      expect(inserted).toEqual([author(1, "ada"), author(2, "bo")]);
      expect(await db.select("cl_authors", { where: { slug: "bo" } })).toEqual([author(2, "bo")]);
      expect(await db.select("cl_authors", { where: { slug: "nobody" } })).toEqual([]);
    });

    it("keeps JSON, numbers, booleans and null as they were given", async () => {
      const db = create();
      const sections = [{ id: "a", kind: "latest-list", style: "retro", count: 3 }];
      const layout = { id: id(1), page_type: "home", name: "Front", sections, updated_at: at(1) };
      expect(await db.insert("cl_layouts", [layout])).toEqual([layout]);
      const type = { id: id(2), slug: "post", name: "Post", plural: "Posts", created_at: at(1) };
      await db.insert("cl_content_types", [type]);
      const entry = {
        id: id(3),
        content_type_id: id(2),
        slug: "one",
        title: "One",
        excerpt: "",
        body: "",
        status: "draft",
        author_id: null,
        media_id: null,
        featured: true,
        fields: { minutes: 4, paid: false, note: null },
        published_at: null,
        created_at: at(1),
        updated_at: at(1),
      };
      await db.insert("cl_entries", [entry]);
      expect(await db.select("cl_entries", { where: { published_at: null } })).toEqual([entry]);
      expect(await db.select("cl_entries", { where: { featured: false } })).toEqual([]);
    });

    it("rejects a row that repeats a key or a unique value, and keeps the first", async () => {
      const db = create();
      await db.insert("cl_authors", [author(1, "ada", "First")]);
      await expect(db.insert("cl_authors", [author(1, "other")])).rejects.toBeInstanceOf(
        DbConflictError,
      );
      await expect(db.insert("cl_authors", [author(2, "ada")])).rejects.toBeInstanceOf(
        DbConflictError,
      );
      expect(await db.select("cl_authors")).toEqual([author(1, "ada", "First")]);
    });

    it("filters by a list of values, orders, limits and skips", async () => {
      const db = create();
      await db.insert("cl_authors", [
        author(1, "c"),
        author(2, "a"),
        author(3, "b"),
        author(4, "d"),
      ]);
      const slugs = async (query: Parameters<DbAdapter["select"]>[1]) =>
        (await db.select("cl_authors", query)).map((row) => cell(row, "slug"));
      expect(await slugs({ orderBy: [{ column: "slug" }] })).toEqual(["a", "b", "c", "d"]);
      expect(await slugs({ orderBy: [{ column: "created_at", direction: "desc" }] })).toEqual([
        "d",
        "b",
        "a",
        "c",
      ]);
      expect(
        await slugs({ where: { id: [id(1), id(4), id(9)] }, orderBy: [{ column: "slug" }] }),
      ).toEqual(["c", "d"]);
      expect(await slugs({ where: { id: [] } })).toEqual([]);
      expect(await slugs({ orderBy: [{ column: "slug" }], limit: 2, offset: 1 })).toEqual([
        "b",
        "c",
      ]);
    });

    it("searches text in any of the named columns, whatever its case", async () => {
      const db = create();
      await db.insert("cl_authors", [
        author(1, "ada", "Ada Lovelace"),
        author(2, "bo", "Bo"),
        { ...author(3, "cy", "Cy"), bio: "Knows LOVELACE well" },
      ]);
      const found = await db.select("cl_authors", {
        search: { columns: ["name", "bio"], text: "lovelace" },
        orderBy: [{ column: "slug" }],
      });
      expect(found.map((row) => cell(row, "slug"))).toEqual(["ada", "cy"]);
      const none = { columns: ["name"], text: "%_'\"()" };
      expect(await db.select("cl_authors", { search: none })).toEqual([]);
    });

    it("changes only the named columns of the matching rows", async () => {
      const db = create();
      await db.insert("cl_authors", [author(1, "ada"), author(2, "bo")]);
      const changed = await db.update("cl_authors", { id: id(1) }, { name: "Ada L." });
      expect(changed).toEqual([{ ...author(1, "ada"), name: "Ada L." }]);
      expect(await db.update("cl_authors", { id: id(9) }, { name: "Nobody" })).toEqual([]);
      expect(await db.select("cl_authors", { where: { id: id(2) } })).toEqual([author(2, "bo")]);
      await expect(db.update("cl_authors", { id: id(2) }, { slug: "ada" })).rejects.toBeInstanceOf(
        DbConflictError,
      );
    });

    it("removes the matching rows and says how many", async () => {
      const db = create();
      await db.insert("cl_authors", [author(1, "ada"), author(2, "bo"), author(3, "cy")]);
      expect(await db.remove("cl_authors", { id: [id(1), id(2)] })).toBe(2);
      expect(await db.remove("cl_authors", { id: id(1) })).toBe(0);
      expect((await db.select("cl_authors")).map((row) => cell(row, "slug"))).toEqual(["cy"]);
    });

    it("refuses a table, column or value the schema does not have, and a change with no condition", async () => {
      const db = create();
      const refused = async (work: () => Promise<unknown>) =>
        expect(work()).rejects.toBeInstanceOf(DbSchemaError);
      await refused(() => db.select("users; drop table cl_authors" as "cl_authors"));
      await refused(() => db.select("cl_authors", { where: { "1=1; --": "x" } }));
      await refused(() => db.select("cl_authors", { orderBy: [{ column: "nope" }] }));
      await refused(() => db.insert("cl_authors", [{ id: id(1), slug: "ada" }]));
      await refused(() => db.insert("cl_authors", [{ ...author(1, "ada"), id: "not-an-id" }]));
      await refused(() => db.update("cl_authors", {}, { name: "Everyone" }));
      await refused(() => db.remove("cl_authors", {}));
      expect(await db.select("cl_authors")).toEqual([]);
    });

    it("stores text that looks like SQL as text", async () => {
      const db = create();
      const hostile = "'); drop table cl_authors; --";
      await db.insert("cl_authors", [author(1, hostile, hostile)]);
      expect(await db.select("cl_authors", { where: { slug: hostile } })).toEqual([
        author(1, hostile, hostile),
      ]);
    });

    it("does not let callers change stored data through returned or passed objects", async () => {
      const db = create();
      const sections = [{ id: "a" }];
      const layout = { id: id(1), page_type: "home", name: "Front", sections, updated_at: at(1) };
      await db.insert("cl_layouts", [layout]);
      sections.push({ id: "leaked-in" });
      const [read] = await db.select("cl_layouts");
      ((cell(read, "sections") ?? []) as { id: string }[]).push({ id: "leaked-out" });
      const [again] = await db.select("cl_layouts");
      expect(cell(again, "sections")).toEqual([{ id: "a" }]);
    });

    it("answers a ping, and is the same store whoever it is reached as", async () => {
      const db = create();
      expect(await db.ping()).toBe(true);
      await db.insert("cl_authors", [author(1, "ada")]);
      expect(await db.withAccess({ as: "server" }).select("cl_authors")).toHaveLength(1);
    });

    it("gives each instance its own data", async () => {
      await create().insert("cl_authors", [author(1, "ada")]);
      expect(await create().select("cl_authors")).toEqual([]);
    });
  });
}
