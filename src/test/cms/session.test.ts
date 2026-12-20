// @vitest-environment node
// Who owns a site: the first person to sign in to a site nobody owns becomes its admin, and
// nobody after them does. The in-memory sign-in provider is refused in production.
import { describe, expect, it } from "vitest";

import { createDbAdapter } from "@/adapters/db";
import { checkAuthProvider } from "@/lib/auth.server";
import { provideDb } from "@/lib/db.server";
import { canEdit, claimFirstAdmin, rolesOf, siteHasOwner } from "@/lib/session.server";

const first = "00000000-0000-4000-8000-000000000001";
const second = "00000000-0000-4000-8000-000000000002";

describe("the first account owns the site", () => {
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
