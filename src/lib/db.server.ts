// The one place server code gets its database. The provider is named by configuration:
// DB_PROVIDER, one of the ids the adapter registers. Left unset it is the in-memory provider,
// which holds nothing between restarts.
import { createDbAdapter, type DbAdapter, dbProviderIds } from "@/adapters/db";

/** The setting that names the provider. */
export const DB_PROVIDER_SETTING = "DB_PROVIDER";

let db: DbAdapter | undefined;

/** The provider id configuration asks for. An id that is not registered is refused by the adapter. */
export function configuredDbProvider(): string {
  return process.env[DB_PROVIDER_SETTING] || "memory";
}

/** The database for this server process, created on first use. */
export function getDb(): DbAdapter {
  db ??= createDbAdapter(configuredDbProvider());
  return db;
}

export { dbProviderIds };
