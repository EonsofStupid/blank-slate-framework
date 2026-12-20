import { createRegistry } from "../shared";
import type { AuthAdapter } from "./contract";
import { createMemoryAuthAdapter } from "./providers/memory";
import { createSupabaseAuthAdapter } from "./providers/supabase";

export type { AuthAdapter, AuthSession, AuthUser, SignUpResult } from "./contract";
export { AuthRefusedError } from "./contract";

const registry = createRegistry<AuthAdapter>("auth", {
  memory: createMemoryAuthAdapter,
  supabase: createSupabaseAuthAdapter,
});

/** Ids accepted by createAuthAdapter. */
export const authProviderIds = registry.ids;

/** Builds the authAdapter for the provider named by configuration. */
export function createAuthAdapter(provider: string): AuthAdapter {
  return registry.create(provider);
}
