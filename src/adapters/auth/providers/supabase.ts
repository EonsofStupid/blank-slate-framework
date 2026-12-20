// Supabase provider for authAdapter: Supabase Auth over plain fetch, so it runs on any host
// and loads no SDK. Decision: 0029.
import { type AuthAdapter, AuthRefusedError, type AuthSession, type AuthUser } from "../contract";

export interface SupabaseAuthSettings {
  /** The project address, without a trailing slash. */
  readonly url: string;
  readonly publishableKey: string;
  readonly fetch?: typeof fetch | undefined;
}

type Json = Readonly<Record<string, unknown>>;

function userOf(value: unknown): AuthUser | null {
  const { id, email } = (value ?? {}) as { id?: unknown; email?: unknown };
  return typeof id === "string" && typeof email === "string" ? { id, email } : null;
}

function sessionOf(value: unknown): AuthSession | null {
  const body = (value ?? {}) as Json;
  const {
    access_token: accessToken,
    refresh_token: refreshToken,
    user: who,
  } = body as { access_token?: unknown; refresh_token?: unknown; user?: unknown };
  const user = userOf(who);
  return typeof accessToken === "string" && typeof refreshToken === "string" && user
    ? { accessToken, refreshToken, user }
    : null;
}

export function createSupabaseAuthAdapterOn(settings: SupabaseAuthSettings): AuthAdapter {
  const send = settings.fetch ?? fetch;
  const call = async (method: string, path: string, body?: Json, token?: string) => {
    const response = await send(`${settings.url}/auth/v1/${path}`, {
      method,
      headers: {
        apikey: settings.publishableKey,
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const payload: unknown = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, payload };
  };

  return {
    provider: "supabase",
    async signUp(email, password) {
      const { ok, status, payload } = await call("POST", "signup", { email, password });
      if (!ok) {
        const { msg, message } = (payload ?? {}) as { msg?: string; message?: string };
        if (status === 400 || status === 422 || status === 429)
          throw new AuthRefusedError(msg ?? message ?? "That account could not be made.");
        throw new Error(`Supabase Auth answered ${status}.`);
      }
      const session = sessionOf(payload);
      return session ? { status: "signed-in", session } : { status: "confirm-email" };
    },
    async signIn(email, password) {
      const { ok, status, payload } = await call("POST", "token?grant_type=password", {
        email,
        password,
      });
      if (ok) return sessionOf(payload);
      if (status === 400 || status === 401 || status === 422) return null;
      throw new Error(`Supabase Auth answered ${status}.`);
    },
    async verify(accessToken) {
      const { ok, payload } = await call("GET", "user", undefined, accessToken);
      return ok ? userOf(payload) : null;
    },
    async refresh(refreshToken) {
      const { ok, payload } = await call("POST", "token?grant_type=refresh_token", {
        refresh_token: refreshToken,
      });
      return ok ? sessionOf(payload) : null;
    },
    async signOut(accessToken) {
      await call("POST", "logout", undefined, accessToken).catch(() => undefined);
    },
  };
}

/** Built from configuration: SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. */
export function createSupabaseAuthAdapter(): AuthAdapter {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: publishableKey } = process.env;
  if (!url || !publishableKey)
    throw new Error("The supabase provider needs SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.");
  return createSupabaseAuthAdapterOn({ url: url.replace(/\/+$/, ""), publishableKey });
}
