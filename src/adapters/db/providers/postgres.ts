// Postgres provider for dbAdapter, for a site that runs on its own server. It reads and
// writes the cl_ tables the migrations in deploy/postgres/migrations/ create. Every table and
// column name is checked against the schema before it reaches a statement, and every value
// travels as a parameter. The driver is loaded on the first statement, so a host that never
// picks this provider never runs it. Decisions: 0025 and 0028.
import {
  type DbAdapter,
  DbConflictError,
  type DbQuery,
  DbSchemaError,
  type DbWhere,
} from "../contract";
import { checkRow, checkWhere, columnType, normalizeRow, searchWords, tableSpec } from "../schema";

/** Runs one statement with positional text parameters and resolves its rows. */
export type SqlRunner = (
  text: string,
  params: readonly (string | null)[],
) => Promise<readonly Readonly<Record<string, unknown>>[]>;

const SCHEMA_NAME = /^[a-z_][a-z0-9_]*$/;
const CAST = {
  uuid: "uuid",
  text: "text",
  int: "integer",
  bool: "boolean",
  json: "jsonb",
  time: "timestamptz",
} as const;

/** One statement being built: its parameters, and a way to add a value as `$n::text::type`. */
function statement(table: string) {
  const params: (string | null)[] = [];
  const value = (column: string, raw: unknown) => {
    const type = columnType(table, column).replace("?", "") as keyof typeof CAST;
    params.push(raw === null ? null : type === "json" ? JSON.stringify(raw) : String(raw));
    return `$${params.length}::text::${CAST[type]}`;
  };
  const conditions = (where: DbWhere) =>
    Object.entries(where).map(([column, raw]) => {
      if (raw === null) return `${column} is null`;
      if (!Array.isArray(raw)) return `${column} = ${value(column, raw)}`;
      if (raw.length === 0) return "false";
      return `${column} in (${raw.map((one) => value(column, one)).join(", ")})`;
    });
  return { params, value, conditions };
}

const isConflict = (error: unknown) => (error as { code?: unknown } | null)?.code === "23505";

/** The provider on top of any way to run SQL: the real driver, or an in-process Postgres in tests. */
export function createPostgresDbAdapterOn(run: SqlRunner): DbAdapter {
  const write = async (table: string, text: string, params: readonly (string | null)[]) => {
    try {
      return (await run(text, params)).map((row) => normalizeRow(table, row));
    } catch (error) {
      if (isConflict(error)) throw new DbConflictError(table);
      throw error;
    }
  };
  const requireWhere = (where: DbWhere) => {
    if (Object.keys(where).length === 0)
      throw new DbSchemaError("A change must say which rows it is for.");
  };
  const adapter: DbAdapter = {
    provider: "postgres",
    async select(table, query: DbQuery = {}) {
      tableSpec(table);
      checkWhere(table, query.where ?? {});
      const sql = statement(table);
      const where = sql.conditions(query.where ?? {});
      if (query.search) {
        const words = searchWords(query.search.text);
        if (!words) return [];
        const any = query.search.columns.map((column) => {
          columnType(table, column);
          sql.params.push(`%${words}%`);
          return `${column} ilike $${sql.params.length}::text`;
        });
        where.push(`(${any.join(" or ")})`);
      }
      const order = (query.orderBy ?? []).map(({ column, direction }) => {
        columnType(table, column);
        return `${column} ${direction === "desc" ? "desc nulls last" : "asc nulls last"}`;
      });
      const text = [
        `select * from ${table}`,
        where.length > 0 ? `where ${where.join(" and ")}` : "",
        order.length > 0 ? `order by ${order.join(", ")}` : "",
        query.limit === undefined ? "" : `limit ${Math.max(0, Math.trunc(query.limit))}`,
        query.offset === undefined ? "" : `offset ${Math.max(0, Math.trunc(query.offset))}`,
      ].join(" ");
      return (await run(text, sql.params)).map((row) => normalizeRow(table, row));
    },
    async insert(table, rows) {
      if (rows.length === 0) return [];
      for (const row of rows) checkRow(table, row, true);
      const columns = Object.keys(tableSpec(table).columns);
      const sql = statement(table);
      const tuples = rows.map(
        (row) => `(${columns.map((column) => sql.value(column, row[column])).join(", ")})`,
      );
      return write(
        table,
        `insert into ${table} (${columns.join(", ")}) values ${tuples.join(", ")} returning *`,
        sql.params,
      );
    },
    async update(table, where, patch) {
      requireWhere(where);
      checkWhere(table, where);
      checkRow(table, patch, false);
      const sql = statement(table);
      const sets = Object.entries(patch).map(
        ([column, raw]) => `${column} = ${sql.value(column, raw)}`,
      );
      if (sets.length === 0) return adapter.select(table as never, { where });
      return write(
        table,
        `update ${table} set ${sets.join(", ")} where ${sql.conditions(where).join(" and ")} returning *`,
        sql.params,
      );
    },
    async remove(table, where) {
      requireWhere(where);
      checkWhere(table, where);
      const sql = statement(table);
      const rows = await run(
        `delete from ${table} where ${sql.conditions(where).join(" and ")} returning 1 as removed`,
        sql.params,
      );
      return rows.length;
    },
    async ping() {
      try {
        await run("select 1 as ok", []);
        return true;
      } catch {
        return false;
      }
    },
    withAccess: () => adapter,
  };
  return adapter;
}

/** A runner that holds connections, and a way to let them go. */
export type ClosableSqlRunner = SqlRunner & { close(): Promise<void> };

interface Connection {
  query(text: string, params: readonly (string | null)[]): Promise<unknown>;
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
        query: (text: string, params: readonly (string | null)[]) => sql.unsafe(text, [...params]),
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
