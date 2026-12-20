import { describe, expect, it } from "vitest";

import { type DbAdapter, DbConflictError } from "@/adapters/db";

/** Every dbAdapter provider must pass this suite. */
export function describeDbContract(provider: string, create: () => DbAdapter) {
  describe(`dbAdapter contract: ${provider}`, () => {
    it("reports its provider id", () => {
      expect(create().provider).toBe(provider);
    });

    it("stores a record and reads it back unchanged", async () => {
      const db = create();
      const inserted = await db.insert("notes", { id: "n1", title: "First", done: false });
      expect(inserted).toEqual({ id: "n1", title: "First", done: false });
      expect(await db.get("notes", "n1")).toEqual({ id: "n1", title: "First", done: false });
    });

    it("resolves null for a record that does not exist", async () => {
      expect(await create().get("notes", "missing")).toBeNull();
    });

    it("rejects a second insert with the same id and keeps the first record", async () => {
      const db = create();
      await db.insert("notes", { id: "n1", title: "First" });
      await expect(db.insert("notes", { id: "n1", title: "Second" })).rejects.toBeInstanceOf(
        DbConflictError,
      );
      expect(await db.get("notes", "n1")).toEqual({ id: "n1", title: "First" });
    });

    it("lists records in insertion order and keeps collections separate", async () => {
      const db = create();
      await db.insert("notes", { id: "b", n: 1 });
      await db.insert("notes", { id: "a", n: 2 });
      await db.insert("tags", { id: "t", n: 3 });
      expect((await db.list("notes")).map((record) => record.id)).toEqual(["b", "a"]);
      expect((await db.list("tags")).map((record) => record.id)).toEqual(["t"]);
      expect(await db.list("empty")).toEqual([]);
    });

    it("merges a patch, never changes the id, and resolves null when missing", async () => {
      const db = create();
      await db.insert("notes", { id: "n1", title: "First", done: false });
      const updated = await db.update("notes", "n1", { done: true, id: "hijack" });
      expect(updated).toEqual({ id: "n1", title: "First", done: true });
      expect(await db.get("notes", "n1")).toEqual({ id: "n1", title: "First", done: true });
      expect(await db.get("notes", "hijack")).toBeNull();
      expect(await db.update("notes", "missing", { done: true })).toBeNull();
    });

    it("removes a record once", async () => {
      const db = create();
      await db.insert("notes", { id: "n1" });
      expect(await db.remove("notes", "n1")).toBe(true);
      expect(await db.get("notes", "n1")).toBeNull();
      expect(await db.remove("notes", "n1")).toBe(false);
    });

    it("does not let callers mutate stored data through returned or passed objects", async () => {
      const db = create();
      const input = { id: "n1", tags: ["a"] };
      await db.insert("notes", input);
      input.tags.push("leaked-in");
      const read = (await db.get("notes", "n1")) as { tags: string[] } | null;
      read?.tags.push("leaked-out");
      expect(await db.get("notes", "n1")).toEqual({ id: "n1", tags: ["a"] });
    });

    it("answers a ping when its store can be reached", async () => {
      expect(await create().ping()).toBe(true);
    });

    it("gives each instance its own data", async () => {
      const first = create();
      await first.insert("notes", { id: "n1" });
      expect(await create().get("notes", "n1")).toBeNull();
    });
  });
}
