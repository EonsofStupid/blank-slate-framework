import { createRegistry } from "../shared";
import type { DbAdapter } from "./contract";
import { createMemoryDbAdapter } from "./providers/memory";
import { createPostgresDbAdapter } from "./providers/postgres";

export type { DbAdapter, DbRecord } from "./contract";
export { DbConflictError } from "./contract";

const registry = createRegistry<DbAdapter>("db", {
  memory: createMemoryDbAdapter,
  postgres: createPostgresDbAdapter,
});

/** Ids accepted by createDbAdapter. */
export const dbProviderIds = registry.ids;

/** Builds the dbAdapter for the provider named by configuration. */
export function createDbAdapter(provider: string): DbAdapter {
  return registry.create(provider);
}
