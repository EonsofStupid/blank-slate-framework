/**
 * dbAdapter contract: the site's own tables, read and written a table at a time.
 * Only app-owned types appear here; a vendor type in this file is a leak. A row holds JSON
 * values only. Which tables and columns exist is in ./schema.ts.
 */
import type { TableName } from "./schema";

export type DbRow = Readonly<Record<string, unknown>>;

/** One value of a row, or null when the row or the column is not there. */
export const cell = (row: DbRow | null | undefined, column: string): unknown =>
  row?.[column] ?? null;

/** Conditions that must all hold: a column equals a value, is one of a list, or is null. */
export type DbWhere = Readonly<Record<string, unknown>>;

export interface DbQuery {
  readonly where?: DbWhere;
  /** Keeps rows where any of the columns holds the text, whatever its case. */
  readonly search?: { readonly columns: readonly string[]; readonly text: string };
  /** Without it the order is not promised. */
  readonly orderBy?: readonly { readonly column: string; readonly direction?: "asc" | "desc" }[];
  readonly limit?: number;
  readonly offset?: number;
}

/** Who a request is made as. A store with no rules of its own treats all three alike. */
export type DbAccess =
  | { readonly as: "visitor" }
  | { readonly as: "user"; readonly token: string }
  | { readonly as: "server" };

/** Thrown when a row would repeat a key or another unique value. */
export class DbConflictError extends Error {
  constructor(table: string) {
    super(`A row with the same key already exists in "${table}".`);
    this.name = "DbConflictError";
  }
}

/** Thrown for a table, column or value the schema does not have. */
export class DbSchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DbSchemaError";
  }
}

/** Thrown when the store refuses the request for who it is made as. */
export class DbAccessError extends Error {
  constructor(table: string) {
    super(`This request may not change "${table}".`);
    this.name = "DbAccessError";
  }
}

export interface DbAdapter {
  /** Id of the provider behind this instance. */
  readonly provider: string;
  /** Resolves the rows that match. */
  select(table: TableName, query?: DbQuery): Promise<readonly DbRow[]>;
  /** Stores new rows, each naming every column. Rejects with DbConflictError on a repeat. */
  insert(table: TableName, rows: readonly DbRow[]): Promise<readonly DbRow[]>;
  /** Changes the named columns of every matching row and resolves the changed rows. */
  update(table: TableName, where: DbWhere, patch: DbRow): Promise<readonly DbRow[]>;
  /** Removes every matching row and resolves how many there were. */
  remove(table: TableName, where: DbWhere): Promise<number>;
  /** Resolves true when the store answers, false when it cannot be reached. Never rejects. */
  ping(): Promise<boolean>;
  /** The same store, reached as someone else. */
  withAccess(access: DbAccess): DbAdapter;
}
