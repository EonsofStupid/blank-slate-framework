// Supabase provider for dbAdapter: the same cl_ tables, reached through Supabase's Data API
// over plain fetch, so it runs on any host and loads no SDK. Who a request is made as decides
// which key and token it carries; the row rules in deploy/supabase/access.sql do the rest.
// Decision: 0028.
import {
  type DbAccess,
  DbAccessError,
  type DbAdapter,
  DbConflictError,
  type DbQuery,
  type DbRow,
  DbSchemaError,
  type DbWhere,
} from "../contract";
import { checkRow, checkWhere, columnType, normalizeRow, searchWords, tableSpec } from "../schema";

export interface SupabaseSettings {
  /** The project address, without a trailing slash. */
  readonly url: string;
  /** The key visitors and signed-in people are let in with. */
  readonly publishableKey: string;
  /** The key the server uses for work no visitor may do. Needed only for `server` access. */
  readonly serviceKey?: string | undefined;
  readonly fetch?: typeof fetch | undefined;
}

const quoted = (value: unknown) => `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

/** The address filters for a set of conditions, in the Data API's own notation. */
function filters(table: string, where: DbWhere): [string, string][] {
  checkWhere(table, where);
  return Object.entries(where).map(([column, value]) => {
    if (value === null) return [column, "is.null"];
    if (Array.isArray(value)) return [column, `in.(${value.map(quoted).join(",")})`];
    return [column, `eq.${String(value)}`];
  });
}

export function createSupabaseDbAdapterOn(
  settings: SupabaseSettings,
  access: DbAccess = { as: "visitor" },
): DbAdapter {
  const send = settings.fetch ?? fetch;
  const headers = () => {
    const key = access.as === "server" ? settings.serviceKey : settings.publishableKey;
    if (!key) throw new Error("The supabase provider needs SUPABASE_SERVICE_ROLE_KEY for this.");
    // A key that starts sb_ is not a token: it goes in apikey only.
    const bearer = access.as === "user" ? access.token : key.startsWith("sb_") ? undefined : key;
    return {
      apikey: key,
      "content-type": "application/json",
      prefer: "return=representation",
      ...(bearer ? { authorization: `Bearer ${bearer}` } : {}),
    };
  };
  const call = async (
    method: string,
    table: string,
    params: readonly [string, string][],
    body?: unknown,
  ) => {
    const address = new URL(`${settings.url}/rest/v1/${table}`);
    for (const [name, value] of params) address.searchParams.append(name, value);
    const response = await send(address, {
      method,
      headers: headers(),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const payload: unknown = await response.json().catch(() => null);
    if (response.ok) return (Array.isArray(payload) ? payload : []) as DbRow[];
    const { code, message } = (payload ?? {}) as { code?: string; message?: string };
    if (code === "23505") throw new DbConflictError(table);
    if (code === "42501" || response.status === 401 || response.status === 403)
      throw new DbAccessError(table);
    throw new Error(`Supabase answered ${response.status}: ${message ?? "no message"}`);
  };
  const requireWhere = (where: DbWhere) => {
    if (Object.keys(where).length === 0)
      throw new DbSchemaError("A change must say which rows it is for.");
  };
  const rowsOut = (table: string, rows: readonly DbRow[]) =>
    rows.map((row) => normalizeRow(table, row));

  return {
    provider: "supabase",
    async select(table, query: DbQuery = {}) {
      tableSpec(table);
      const params = filters(table, query.where ?? {});
      if (query.search) {
        const words = searchWords(query.search.text);
        if (!words) return [];
        const any = query.search.columns.map((column) => {
          columnType(table, column);
          return `${column}.ilike.${quoted(`*${words}*`)}`;
        });
        params.push(["or", `(${any.join(",")})`]);
      }
      const order = (query.orderBy ?? []).map(({ column, direction }) => {
        columnType(table, column);
        return `${column}.${direction === "desc" ? "desc" : "asc"}.nullslast`;
      });
      if (order.length > 0) params.push(["order", order.join(",")]);
      if (query.limit !== undefined) params.push(["limit", String(Math.max(0, query.limit))]);
      if (query.offset !== undefined) params.push(["offset", String(Math.max(0, query.offset))]);
      return rowsOut(table, await call("GET", table, [["select", "*"], ...params]));
    },
    async insert(table, rows) {
      if (rows.length === 0) return [];
      for (const row of rows) checkRow(table, row, true);
      return rowsOut(table, await call("POST", table, [], rows));
    },
    async update(table, where, patch) {
      requireWhere(where);
      checkRow(table, patch, false);
      return rowsOut(table, await call("PATCH", table, filters(table, where), patch));
    },
    async remove(table, where) {
      requireWhere(where);
      return (await call("DELETE", table, filters(table, where))).length;
    },
    async ping() {
      try {
        await call("GET", "cl_settings", [
          ["select", "id"],
          ["limit", "1"],
        ]);
        return true;
      } catch {
        return false;
      }
    },
    withAccess: (next) => createSupabaseDbAdapterOn(settings, next),
  };
}

/** Built from configuration: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and, for server work, SUPABASE_SERVICE_ROLE_KEY. */
export function createSupabaseDbAdapter(): DbAdapter {
  const {
    SUPABASE_URL: url,
    SUPABASE_PUBLISHABLE_KEY: publishableKey,
    SUPABASE_SERVICE_ROLE_KEY: serviceKey,
  } = process.env;
  if (!url || !publishableKey)
    throw new Error("The supabase provider needs SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.");
  return createSupabaseDbAdapterOn({ url: url.replace(/\/+$/, ""), publishableKey, serviceKey });
}
