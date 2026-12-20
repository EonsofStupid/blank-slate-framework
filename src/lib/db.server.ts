// The one place server code gets its database. The provider is named by configuration:
// DB_PROVIDER, one of the ids the adapter registers. Left unset it follows what the host
// offers: Supabase when its address is set, Postgres when a connection string is, and
// otherwise the in-memory provider, which holds nothing between restarts.
import { createDbAdapter, type DbAccess, type DbAdapter, dbProviderIds } from "@/adapters/db";

/** The setting that names the provider. */
export const DB_PROVIDER_SETTING = "DB_PROVIDER";

let db: DbAdapter | undefined;

/** The provider id configuration asks for. An id that is not registered is refused by the adapter. */
export function configuredDbProvider(): string {
  const { DB_PROVIDER: named, SUPABASE_URL: supabase, DATABASE_URL: postgres } = process.env;
  if (named) return named;
  if (supabase) return "supabase";
  return postgres ? "postgres" : "memory";
}

/** The database for this server process, created on first use and reached as a visitor unless told otherwise. */
export function getDb(access: DbAccess = { as: "visitor" }): DbAdapter {
  db ??= createDbAdapter(configuredDbProvider());
  return db.withAccess(access);
}

/** Hands this process a database built elsewhere, or none to build it from configuration again. Tests use it. */
export function provideDb(adapter: DbAdapter | undefined): void {
  db = adapter;
}

export { dbProviderIds };
