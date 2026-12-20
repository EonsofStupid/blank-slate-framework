// Postgres provider for dbAdapter, for a site that runs on its own server. Every collection
// lives in one table, cl_records, created by the migrations in deploy/postgres/migrations/.
// The driver is loaded on the first query, so a host that never picks this provider never
// runs it. Decision: .ai/decisions/0025-postgres-provider.md.
import { type DbAdapter, DbConflictError, type DbRecord } from "../contract";

/** Runs one statement with positional text parameters and resolves its rows. */
export type SqlRunner = (
  text: string,
  params: readonly string[],
) => Promise<readonly Readonly<Record<string, unknown>>[]>;

/** The table every collection is stored in. Every table this app owns starts with `cl_`. */
export const RECORDS_TABLE = "cl_records";

const SCHEMA_NAME = /^[a-z_][a-z0-9_]*$/;

function recordOf(row: Readonly<Record<string, unknown>>): DbRecord {
  const { id, data } = row as { readonly id: unknown; readonly data: unknown };
  const stored = typeof data === "string" ? JSON.parse(data) : data;
  return { ...(stored as Record<string, unknown>), id: String(id) };
}

/** The stored part of a record: everything but its id, which has its own column. */
function dataOf(record: Readonly<Record<string, unknown>>): string {
  const { id: _id, ...data } = record;
  return JSON.stringify(data);
}

/** The provider on top of any way to run SQL: the real driver, or an in-process Postgres in tests. */
export function createPostgresDbAdapterOn(run: SqlRunner): DbAdapter {
  return {
    provider: "postgres",
    async insert(collection, record) {
      const rows = await run(
        `insert into ${RECORDS_TABLE} (collection, id, data) values ($1, $2, $3::text::jsonb)
         on conflict (collection, id) do nothing returning id, data`,
        [collection, record.id, dataOf(record)],
      );
      const [row] = rows;
      if (!row) throw new DbConflictError(collection, record.id);
      return recordOf(row);
    },
    async get(collection, id) {
      const [row] = await run(
        `select id, data from ${RECORDS_TABLE} where collection = $1 and id = $2`,
        [collection, id],
      );
      return row ? recordOf(row) : null;
    },
    async list(collection) {
      const rows = await run(
        `select id, data from ${RECORDS_TABLE} where collection = $1 order by seq`,
        [collection],
      );
      return rows.map(recordOf);
    },
    async update(collection, id, patch) {
      const [row] = await run(
        `update ${RECORDS_TABLE} set data = data || $3::text::jsonb
         where collection = $1 and id = $2 returning id, data`,
        [collection, id, dataOf(patch)],
      );
      return row ? recordOf(row) : null;
    },
    async remove(collection, id) {
      const rows = await run(
        `delete from ${RECORDS_TABLE} where collection = $1 and id = $2 returning id`,
        [collection, id],
      );
      return rows.length > 0;
    },
    async ping() {
      try {
        await run("select 1 as ok", []);
        return true;
      } catch {
        return false;
      }
    },
  };
}

/** A runner that holds connections, and a way to let them go. */
export type ClosableSqlRunner = SqlRunner & { close(): Promise<void> };

interface Connection {
  query(text: string, params: readonly string[]): Promise<unknown>;
  end(): Promise<void>;
}

/** A runner on the `postgres` driver. It connects on the first statement, not before. */
export function postgresRunner(url: string, schema?: string): ClosableSqlRunner {
  if (schema !== undefined && !SCHEMA_NAME.test(schema))
    throw new Error(
      `DATABASE_SCHEMA "${schema}" is not a schema name: lower-case letters, digits and _.`,
    );
  let connecting: Promise<Connection> | undefined;
  const connect = () => {
    connecting ??= import("postgres").then(({ default: postgres }) => {
      const sql = postgres(url, {
        max: 5,
        connect_timeout: 5,
        onnotice: () => {},
        ...(schema ? { connection: { search_path: schema } } : {}),
      });
      return {
        query: (text: string, params: readonly string[]) => sql.unsafe(text, [...params]),
        end: () => sql.end(),
      };
    });
    return connecting;
  };
  const run: SqlRunner = async (text, params) => {
    const connection = await connect();
    return (await connection.query(text, params)) as readonly Readonly<Record<string, unknown>>[];
  };
  return Object.assign(run, {
    close: async () => {
      if (connecting) await (await connecting).end();
      connecting = undefined;
    },
  });
}

/** Built from configuration: DATABASE_URL, and DATABASE_SCHEMA when the tables are not in `public`. */
export function createPostgresDbAdapter(): DbAdapter {
  const { DATABASE_URL: url, DATABASE_SCHEMA: schema } = process.env;
  if (!url)
    throw new Error(
      "The postgres provider needs DATABASE_URL, for example postgres://user:password@localhost:5432/name.",
    );
  return createPostgresDbAdapterOn(postgresRunner(url, schema || undefined));
}
