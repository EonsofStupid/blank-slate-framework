import {
  type DbAdapter,
  DbConflictError,
  type DbQuery,
  type DbRow,
  DbSchemaError,
  type DbWhere,
} from "../contract";
import { checkRow, checkWhere, columnType, normalizeRow, searchWords, tableSpec } from "../schema";

const same = (a: unknown, b: unknown) => a === b;

export const matches = (row: DbRow, where: DbWhere) =>
  Object.entries(where).every(([column, value]) =>
    Array.isArray(value)
      ? value.some((one) => same(row[column], one))
      : same(row[column] ?? null, value),
  );

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  return a < b ? -1 : 1;
}

/** In-process reference provider. Used by tests and local work; holds no data across instances. */
export function createMemoryDbAdapter(): DbAdapter {
  const tables = new Map<string, DbRow[]>();
  const rowsOf = (table: string) => {
    let rows = tables.get(table);
    if (!rows) {
      rows = [];
      tables.set(table, rows);
    }
    return rows;
  };
  const clashes = (table: string, row: DbRow, ignore?: DbRow) => {
    const { key, unique } = tableSpec(table);
    return [key, ...unique].some((columns) =>
      rowsOf(table).some(
        (other) => other !== ignore && columns.every((column) => other[column] === row[column]),
      ),
    );
  };
  const requireWhere = (where: DbWhere) => {
    if (Object.keys(where).length === 0)
      throw new DbSchemaError("A change must say which rows it is for.");
  };

  const adapter: DbAdapter = {
    provider: "memory",
    async select(table, query: DbQuery = {}) {
      tableSpec(table);
      checkWhere(table, query.where ?? {});
      let found = rowsOf(table).filter((row) => matches(row, query.where ?? {}));
      if (query.search) {
        const words = searchWords(query.search.text).toLowerCase();
        for (const column of query.search.columns) columnType(table, column);
        const { columns } = query.search;
        found = words
          ? found.filter((row) =>
              columns.some((column) => String(row[column]).toLowerCase().includes(words)),
            )
          : [];
      }
      const order = query.orderBy ?? [];
      for (const { column } of order) columnType(table, column);
      if (order.length > 0)
        found = [...found].sort((a, b) => {
          for (const { column, direction } of order) {
            const result = compare(a[column], b[column]);
            if (result !== 0) return direction === "desc" ? -result : result;
          }
          return 0;
        });
      const start = query.offset ?? 0;
      const end = query.limit === undefined ? undefined : start + query.limit;
      return found.slice(start, end).map((row) => structuredClone(row));
    },
    async insert(table, rows) {
      const stored = rows.map((row) => {
        checkRow(table, row, true);
        return normalizeRow(table, structuredClone(row));
      });
      for (const [index, row] of stored.entries()) {
        const repeated = stored.slice(0, index).some((earlier) => {
          const { key, unique } = tableSpec(table);
          return [key, ...unique].some((columns) =>
            columns.every((column) => earlier[column] === row[column]),
          );
        });
        if (repeated || clashes(table, row)) throw new DbConflictError(table);
      }
      rowsOf(table).push(...stored);
      return stored.map((row) => structuredClone(row));
    },
    async update(table, where, patch) {
      requireWhere(where);
      checkWhere(table, where);
      checkRow(table, patch, false);
      const rows = rowsOf(table);
      const changed: DbRow[] = [];
      for (const [index, row] of rows.entries()) {
        if (!matches(row, where)) continue;
        const next = normalizeRow(table, { ...row, ...structuredClone(patch) });
        if (clashes(table, next, row)) throw new DbConflictError(table);
        rows[index] = next;
        changed.push(structuredClone(next));
      }
      return changed;
    },
    async remove(table, where) {
      requireWhere(where);
      checkWhere(table, where);
      const rows = rowsOf(table);
      const kept = rows.filter((row) => !matches(row, where));
      tables.set(table, kept);
      return rows.length - kept.length;
    },
    async ping() {
      return true;
    },
    withAccess: () => adapter,
  };
  return adapter;
}
