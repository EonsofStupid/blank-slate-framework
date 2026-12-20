import { createRegistry } from "../shared";
import type { DbAdapter } from "./contract";
import { createMemoryDbAdapter } from "./providers/memory";
import { createPostgresDbAdapter } from "./providers/postgres";
import { createSupabaseDbAdapter } from "./providers/supabase";

export type { DbAccess, DbAdapter, DbQuery, DbRow, DbWhere } from "./contract";
export { cell, DbAccessError, DbConflictError, DbSchemaError } from "./contract";
export type { TableName } from "./schema";
export { TABLES, tableNames } from "./schema";

const registry = createRegistry<DbAdapter>("db", {
  memory: createMemoryDbAdapter,
  postgres: createPostgresDbAdapter,
  supabase: createSupabaseDbAdapter,
});

/** Ids accepted by createDbAdapter. */
export const dbProviderIds = registry.ids;

/** Builds the dbAdapter for the provider named by configuration. */
export function createDbAdapter(provider: string): DbAdapter {
  return registry.create(provider);
}
