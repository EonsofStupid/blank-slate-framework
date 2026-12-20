// The signed-in person for a request. The session is two cookies the browser cannot read
// from script; who they belong to is always asked of the sign-in provider, never trusted
// from the browser. What the person may do comes from the site's own roles table.
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import type { AuthSession } from "@/adapters/auth";
import { cell } from "@/adapters/db";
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

/** True once somebody holds a role on this site. */
export async function siteHasOwner(): Promise<boolean> {
  const rows = await getDb({ as: "server" }).select("cl_user_roles", { limit: 1 });
  return rows.length > 0;
}

/** Makes a person the site's admin when nobody holds a role yet. Resolves whether it did. */
export async function claimFirstAdmin(userId: string): Promise<boolean> {
  if (await siteHasOwner()) return false;
  await getDb({ as: "server" }).insert("cl_user_roles", [
    { user_id: userId, role: "admin", created_at: new Date().toISOString() },
  ]);
  return true;
}
