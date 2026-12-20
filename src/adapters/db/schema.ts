// The tables dbAdapter can reach: the app's own description of what the migrations in
// deploy/postgres/migrations/ create. Providers use it to refuse a table or column that does
// not exist and to hand back the same values whatever store is behind them. A test proves it
// matches a database built from the migration files.
import { DbSchemaError } from "./contract";

/** A column's type. A trailing `?` means the column may hold null. */
export type ColumnType =
  "uuid" | "text" | "int" | "bool" | "json" | "time" | "uuid?" | "text?" | "time?";

export interface TableSpec {
  readonly columns: Readonly<Record<string, ColumnType>>;
  /** The primary key. */
  readonly key: readonly string[];
  /** Other groups of columns that must be unique together. */
  readonly unique: readonly (readonly string[])[];
}

export const TABLES = {
  cl_content_types: {
    columns: { id: "uuid", slug: "text", name: "text", plural: "text", created_at: "time" },
    key: ["id"],
    unique: [["slug"]],
  },
  cl_field_groups: {
    columns: { id: "uuid", content_type_id: "uuid", slug: "text", name: "text", position: "int" },
    key: ["id"],
    unique: [["content_type_id", "slug"]],
  },
  cl_fields: {
    columns: {
      id: "uuid",
      group_id: "uuid",
      key: "text",
      label: "text",
      type: "text",
      required: "bool",
      options: "json",
      help: "text",
      position: "int",
    },
    key: ["id"],
    unique: [["group_id", "key"]],
  },
  cl_authors: {
    columns: { id: "uuid", slug: "text", name: "text", bio: "text", created_at: "time" },
    key: ["id"],
    unique: [["slug"]],
  },
  cl_media: {
    columns: { id: "uuid", url: "text", alt: "text", caption: "text", created_at: "time" },
    key: ["id"],
    unique: [],
  },
  cl_entries: {
    columns: {
      id: "uuid",
      content_type_id: "uuid",
      slug: "text",
      title: "text",
      excerpt: "text",
      body: "text",
      status: "text",
      author_id: "uuid?",
      media_id: "uuid?",
      featured: "bool",
      fields: "json",
      published_at: "time?",
      created_at: "time",
      updated_at: "time",
    },
    key: ["id"],
    unique: [["content_type_id", "slug"]],
  },
  cl_taxonomies: {
    columns: { id: "uuid", slug: "text", name: "text", plural: "text", created_at: "time" },
    key: ["id"],
    unique: [["slug"]],
  },
  cl_terms: {
    columns: {
      id: "uuid",
      taxonomy_id: "uuid",
      slug: "text",
      name: "text",
      description: "text",
      position: "int",
    },
    key: ["id"],
    unique: [["taxonomy_id", "slug"]],
  },
  cl_entry_terms: {
    columns: { entry_id: "uuid", term_id: "uuid" },
    key: ["entry_id", "term_id"],
    unique: [],
  },
  cl_menus: {
    columns: { id: "uuid", slug: "text", name: "text" },
    key: ["id"],
    unique: [["slug"]],
  },
  cl_menu_items: {
    columns: { id: "uuid", menu_id: "uuid", label: "text", url: "text", position: "int" },
    key: ["id"],
    unique: [],
  },
  cl_layouts: {
    columns: { id: "uuid", page_type: "text", name: "text", sections: "json", updated_at: "time" },
    key: ["id"],
    unique: [["page_type"]],
  },
  cl_settings: {
    columns: {
      id: "int",
      site_name: "text",
      tagline: "text",
      footer_text: "text",
      posts_per_page: "int",
      updated_at: "time",
    },
    key: ["id"],
    unique: [],
  },
  cl_user_roles: {
    columns: { user_id: "uuid", role: "text", created_at: "time" },
    key: ["user_id", "role"],
    unique: [],
  },
  cl_owner: {
    columns: { id: "int", user_id: "uuid" },
    key: ["id"],
    unique: [],
  },
} as const satisfies Readonly<Record<string, TableSpec>>;

export type TableName = keyof typeof TABLES;

/** The names of every table, in the order they are created. */
export const tableNames = Object.keys(TABLES) as readonly TableName[];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The table's description, or DbSchemaError for a name that is not a table. */
export function tableSpec(table: string): TableSpec {
  const spec = Object.hasOwn(TABLES, table) ? TABLES[table as TableName] : undefined;
  if (!spec) throw new DbSchemaError(`"${table}" is not a table.`);
  return spec;
}

/** The column's type, or DbSchemaError for a name the table does not have. */
export function columnType(table: string, column: string): ColumnType {
  const { columns } = tableSpec(table);
  const type = Object.hasOwn(columns, column) ? columns[column] : undefined;
  if (!type) throw new DbSchemaError(`"${table}" has no column "${column}".`);
  return type;
}

const base = (type: ColumnType) => type.replace("?", "");

function fits(type: ColumnType, value: unknown): boolean {
  if (value === null) return type.endsWith("?");
  switch (base(type)) {
    case "uuid":
      return typeof value === "string" && UUID.test(value);
    case "text":
      return typeof value === "string";
    case "int":
      return typeof value === "number" && Number.isInteger(value);
    case "bool":
      return typeof value === "boolean";
    case "time":
      return typeof value === "string" && !Number.isNaN(Date.parse(value));
    default:
      return value !== undefined;
  }
}

/** Refuses a value that does not fit its column. */
export function checkValue(table: string, column: string, value: unknown): void {
  if (!fits(columnType(table, column), value))
    throw new DbSchemaError(`"${table}.${column}" does not take ${JSON.stringify(value)}.`);
}

/** Refuses a row with an unknown column or a wrong value; a new row must name every column. */
export function checkRow(table: string, row: Readonly<Record<string, unknown>>, whole: boolean) {
  for (const [column, value] of Object.entries(row)) checkValue(table, column, value);
  if (!whole) return;
  for (const column of Object.keys(tableSpec(table).columns))
    if (!Object.hasOwn(row, column))
      throw new DbSchemaError(`A new row in "${table}" must name "${column}".`);
}

/** Refuses a condition on an unknown column or with a value that cannot match. */
export function checkWhere(table: string, where: Readonly<Record<string, unknown>>) {
  for (const [column, value] of Object.entries(where)) {
    const type = columnType(table, column);
    for (const one of Array.isArray(value) ? value : [value])
      if (one !== null && !fits(type, one))
        throw new DbSchemaError(`"${table}.${column}" cannot equal ${JSON.stringify(one)}.`);
  }
}

/** A stored row as every provider hands it back: times as ISO text, numbers as numbers. */
export function normalizeRow(table: string, row: Readonly<Record<string, unknown>>) {
  const out: Record<string, unknown> = {};
  for (const [column, type] of Object.entries(tableSpec(table).columns)) {
    const value = row[column] ?? null;
    if (value === null) out[column] = null;
    else if (base(type) === "time") out[column] = new Date(value as string | Date).toISOString();
    else if (base(type) === "int") out[column] = Number(value);
    else if (type === "json") out[column] = typeof value === "string" ? JSON.parse(value) : value;
    else out[column] = value;
  }
  return out;
}

/** The words of a search, with everything but letters, digits and spaces removed. */
export function searchWords(text: string): string {
  return text
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .slice(0, 80);
}
