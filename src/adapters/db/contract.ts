/**
 * dbAdapter contract: transactional application data.
 * Provisional and deliberately small until the architecture pass defines real needs.
 * Only app-owned types appear here; a vendor type in this file is a leak.
 * A record holds JSON values only: text, numbers, booleans, null, lists and plain objects.
 */
export type DbRecord = { readonly id: string } & Readonly<Record<string, unknown>>;

/** Thrown by insert when a record with the same id already exists in the collection. */
export class DbConflictError extends Error {
  constructor(collection: string, id: string) {
    super(`Record "${id}" already exists in "${collection}".`);
    this.name = "DbConflictError";
  }
}

export interface DbAdapter {
  /** Id of the provider behind this instance. */
  readonly provider: string;
  /** Stores a new record. Rejects with DbConflictError when the id is taken. */
  insert(collection: string, record: DbRecord): Promise<DbRecord>;
  /** Resolves the record, or null when it does not exist. */
  get(collection: string, id: string): Promise<DbRecord | null>;
  /** Resolves every record in the collection, in insertion order. */
  list(collection: string): Promise<readonly DbRecord[]>;
  /** Merges the patch into the record. The id never changes. Resolves null when missing. */
  update(
    collection: string,
    id: string,
    patch: Readonly<Record<string, unknown>>,
  ): Promise<DbRecord | null>;
  /** Resolves true when a record was removed, false when there was none. */
  remove(collection: string, id: string): Promise<boolean>;
  /** Resolves true when the store answers, false when it cannot be reached. Never rejects. */
  ping(): Promise<boolean>;
}
