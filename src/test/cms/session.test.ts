// @vitest-environment node
// Who owns a site: the first person to sign in to a site nobody owns becomes its admin, and
// nobody after them does. The in-memory sign-in provider is refused in production.
import { afterEach, describe, expect, it } from "vitest";

import { createDbAdapter } from "@/adapters/db";
import { checkAuthProvider } from "@/lib/auth.server";
import { provideDb } from "@/lib/db.server";
import { canEdit, claimFirstAdmin, rolesOf, siteHasOwner } from "@/lib/session.server";

const first = "00000000-0000-4000-8000-000000000001";
const second = "00000000-0000-4000-8000-000000000002";

afterEach(() => provideDb(undefined));

describe("the first account owns the site", () => {
  it("grants only one admin when two different accounts claim at once", async () => {
    const db = createDbAdapter("memory");
    provideDb(db);
    const claims = await Promise.all([claimFirstAdmin(first), claimFirstAdmin(second)]);
    expect(claims.filter(Boolean)).toHaveLength(1);
    expect(await db.select("cl_user_roles")).toHaveLength(1);
    expect(await rolesOf(claims[0] ? first : second, "t")).toEqual(["admin"]);
    expect(await rolesOf(claims[0] ? second : first, "t")).toEqual([]);
  });

  it("makes the first person admin and nobody after them", async () => {
    provideDb(createDbAdapter("memory"));
    expect(await siteHasOwner()).toBe(false);
    expect(await claimFirstAdmin(first)).toBe(true);
    expect(await siteHasOwner()).toBe(true);
    expect(await claimFirstAdmin(second)).toBe(false);
    expect(await rolesOf(first, "t")).toEqual(["admin"]);
    expect(await rolesOf(second, "t")).toEqual([]);
    provideDb(undefined);
  });

  it("lets admins and editors change the site, and nobody else", () => {
    expect(canEdit({ roles: ["admin"] })).toBe(true);
    expect(canEdit({ roles: ["editor"] })).toBe(true);
    expect(canEdit({ roles: ["reader"] })).toBe(false);
    expect(canEdit({ roles: [] })).toBe(false);
    expect(canEdit(null)).toBe(false);
  });
});

describe("the in-memory sign-in provider", () => {
  it("is refused in production and allowed elsewhere", () => {
    expect(() => checkAuthProvider("memory", "production")).toThrow(/cannot run in production/);
    expect(() => checkAuthProvider("memory", "staging")).not.toThrow();
    expect(() => checkAuthProvider("supabase", "production")).not.toThrow();
  });
});
