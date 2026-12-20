// The one place server code gets its sign-in provider. AUTH_PROVIDER names it; left unset it
// is Supabase when its address is set and otherwise the in-memory provider, which forgets
// every account when the process ends and is therefore refused in production.
import { type AuthAdapter, authProviderIds, createAuthAdapter } from "@/adapters/auth";
import { stage } from "./stage";

/** The setting that names the provider. */
export const AUTH_PROVIDER_SETTING = "AUTH_PROVIDER";

let auth: AuthAdapter | undefined;

/** The provider id configuration asks for. */
export function configuredAuthProvider(): string {
  const { AUTH_PROVIDER: named, SUPABASE_URL: supabase } = process.env;
  return named || (supabase ? "supabase" : "memory");
}

/** Refuses the in-memory provider where real people sign in. */
export function checkAuthProvider(provider: string, runningAs: string): void {
  if (provider === "memory" && runningAs === "production")
    throw new Error(
      "AUTH_PROVIDER is memory, which forgets every account on restart. It cannot run in production.",
    );
}

/** The sign-in provider for this server process, created on first use. */
export function getAuth(): AuthAdapter {
  if (!auth) {
    const provider = configuredAuthProvider();
    checkAuthProvider(provider, stage);
    auth = createAuthAdapter(provider);
  }
  return auth;
}

/** Hands this process a sign-in provider built elsewhere, or none to build it from configuration again. Tests use it. */
export function provideAuth(adapter: AuthAdapter | undefined): void {
  auth = adapter;
}

export { authProviderIds };
