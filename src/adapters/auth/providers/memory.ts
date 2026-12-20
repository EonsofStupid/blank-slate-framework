import { type AuthAdapter, AuthRefusedError, type AuthSession, type AuthUser } from "../contract";

const hex = (bytes: ArrayBuffer) =>
  [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const digest = async (text: string) =>
  hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));

/** The same id for the same email every time, shaped like the ids the tables expect. */
async function idFor(email: string) {
  const h = await digest(`auth:${email}`);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/**
 * In-process reference provider. Accounts live in memory and are gone when the process ends,
 * so it is for tests and local work only; the app refuses to use it in production.
 */
export function createMemoryAuthAdapter(): AuthAdapter {
  const accounts = new Map<string, { user: AuthUser; salt: string; hash: string }>();
  const access = new Map<string, AuthUser>();
  const refreshes = new Map<string, AuthUser>();
  const open = (user: AuthUser): AuthSession => {
    const session = { accessToken: crypto.randomUUID(), refreshToken: crypto.randomUUID(), user };
    access.set(session.accessToken, user);
    refreshes.set(session.refreshToken, user);
    return session;
  };
  const clean = (email: string) => email.trim().toLowerCase();

  return {
    provider: "memory",
    async signUp(rawEmail, password) {
      const email = clean(rawEmail);
      if (!/^[^@\s]+@[^@\s]+$/.test(email))
        throw new AuthRefusedError("That is not an email address.");
      if (password.length < 8)
        throw new AuthRefusedError("Use a password of at least 8 characters.");
      if (accounts.has(email)) throw new AuthRefusedError("That email already has an account.");
      const user = { id: await idFor(email), email };
      const salt = crypto.randomUUID();
      accounts.set(email, { user, salt, hash: await digest(`${salt}:${password}`) });
      return { status: "signed-in", session: open(user) };
    },
    async signIn(rawEmail, password) {
      const account = accounts.get(clean(rawEmail));
      if (!account || account.hash !== (await digest(`${account.salt}:${password}`))) return null;
      return open(account.user);
    },
    async verify(accessToken) {
      return access.get(accessToken) ?? null;
    },
    async refresh(refreshToken) {
      const user = refreshes.get(refreshToken);
      if (!user) return null;
      refreshes.delete(refreshToken);
      return open(user);
    },
    async signOut(accessToken) {
      access.delete(accessToken);
    },
  };
}
