// The signed-in person for a request. The session is two cookies the browser cannot read
// from script; who they belong to is always asked of the sign-in provider, never trusted
// from the browser. What the person may do comes from the site's own roles table.
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import type { AuthSession } from "@/adapters/auth";
import { cell, DbConflictError } from "@/adapters/db";
import { getAuth } from "./auth.server";
import { getDb } from "./db.server";

const ACCESS = "cl_access";
const REFRESH = "cl_refresh";
// SameSite=None because Lovable's preview shows the app inside a frame, which drops Lax cookies.
const COOKIE = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
} as const;

export interface Account {
  readonly userId: string;
  readonly email: string;
  readonly roles: readonly string[];
  /** Proves who the person is to the database. Never sent to the browser. */
  readonly token: string;
}

/** Roles that may change the site's content. */
export const EDITING_ROLES: readonly string[] = ["admin", "editor"];

export const canEdit = (account: Pick<Account, "roles"> | null): boolean =>
  account?.roles.some((role) => EDITING_ROLES.includes(role)) ?? false;

/** Starts the session the provider handed out. */
export function openSession(session: AuthSession): void {
  setCookie(ACCESS, session.accessToken, COOKIE);
  setCookie(REFRESH, session.refreshToken, COOKIE);
}

/** Ends the session, with the provider and in the browser. */
export async function closeSession(): Promise<void> {
  const token = getCookie(ACCESS);
  if (token) await getAuth().signOut(token);
  deleteCookie(ACCESS, COOKIE);
  deleteCookie(REFRESH, COOKIE);
}

/** The roles a person holds, read as that person. */
export async function rolesOf(userId: string, token: string): Promise<string[]> {
  const rows = await getDb({ as: "user", token }).select("cl_user_roles", {
    where: { user_id: userId },
  });
  return rows.map((row) => String(cell(row, "role")));
}

/** Who is signed in, or null. A session that has run out is renewed once. */
export async function currentAccount(): Promise<Account | null> {
  const auth = getAuth();
  let token = getCookie(ACCESS);
  let user = token ? await auth.verify(token) : null;
  if (!user) {
    const refresh = getCookie(REFRESH);
    const renewed = refresh ? await auth.refresh(refresh) : null;
    if (!renewed) return null;
    openSession(renewed);
    token = renewed.accessToken;
    user = renewed.user;
  }
  if (!token) return null;
  return { userId: user.id, email: user.email, token, roles: await rolesOf(user.id, token) };
}

/** The signed-in person, when they may change content. Anyone else is refused. */
export async function requireEditor(): Promise<Account> {
  const account = await currentAccount();
  if (!account) throw new Error("Sign in to do this.");
  if (!canEdit(account)) throw new Error("This account may not change the site.");
  return account;
}

/** True once ownership is reserved or somebody already holds a role on this site. */
export async function siteHasOwner(): Promise<boolean> {
  const db = getDb({ as: "server" });
  const [roles, owners] = await Promise.all([
    db.select("cl_user_roles", { limit: 1 }),
    db.select("cl_owner", { where: { id: 1 } }),
  ]);
  return roles.length > 0 || owners.length > 0;
}

/** Makes a person the site's admin when nobody holds a role yet. Resolves whether it did. */
export async function claimFirstAdmin(userId: string): Promise<boolean> {
  const db = getDb({ as: "server" });
  let [owner] = await db.select("cl_owner", { where: { id: 1 } });
  if (!owner) {
    if (await siteHasOwner()) return false;
    try {
      [owner] = await db.insert("cl_owner", [{ id: 1, user_id: userId }]);
    } catch (error) {
      if (!(error instanceof DbConflictError)) throw error;
      [owner] = await db.select("cl_owner", { where: { id: 1 } });
    }
  }
  if (cell(owner, "user_id") !== userId) return false;
  // A failed role write leaves the reservation with its rightful owner, who can retry.
  try {
    await db.insert("cl_user_roles", [
      { user_id: userId, role: "admin", created_at: new Date().toISOString() },
    ]);
  } catch (error) {
    if (error instanceof DbConflictError) return false;
    throw error;
  }
  return true;
}
