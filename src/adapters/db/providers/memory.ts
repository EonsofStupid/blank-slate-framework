import { type DbAdapter, DbConflictError, type DbRecord } from "../contract";

/** In-process reference provider. Used by tests and local work; holds no data across instances. */
export function createMemoryDbAdapter(): DbAdapter {
  const collections = new Map<string, Map<string, DbRecord>>();
  const rows = (collection: string) => {
    let existing = collections.get(collection);
    if (!existing) {
      existing = new Map();
      collections.set(collection, existing);
    }
    return existing;
  };

  return {
    provider: "memory",
    async insert(collection, record) {
      const table = rows(collection);
      if (table.has(record.id)) throw new DbConflictError(collection, record.id);
      const stored = structuredClone(record);
      table.set(record.id, stored);
      return structuredClone(stored);
    },
    async get(collection, id) {
      const found = rows(collection).get(id);
      return found ? structuredClone(found) : null;
    },
    async list(collection) {
      return [...rows(collection).values()].map((record) => structuredClone(record));
    },
    async update(collection, id, patch) {
      const table = rows(collection);
      const current = table.get(id);
      if (!current) return null;
      const next: DbRecord = { ...current, ...structuredClone(patch), id };
      table.set(id, next);
      return structuredClone(next);
    },
    async remove(collection, id) {
      return rows(collection).delete(id);
    },
    async ping() {
      return true;
    },
  };
}
