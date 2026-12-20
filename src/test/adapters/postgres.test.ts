// @vitest-environment node
// The Postgres provider beyond the shared contract: what it stores, how it is configured, and
// the same contract through the real driver when a server is named.
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { cell, createDbAdapter, TABLES } from "@/adapters/db";
import { createPostgresDbAdapterOn, postgresRunner } from "@/adapters/db/providers/postgres";

import { describeDbContract } from "./db.contract";
import { createServerDbAdapter, dropSchemas, pgliteRunner } from "./postgres.harness";

describe("the schema the adapter knows is the schema the migrations build", () => {
  const SQL_TYPE: Record<string, string> = {
    uuid: "uuid",
    text: "text",
    integer: "int",
    boolean: "bool",
    jsonb: "json",
    "timestamp with time zone": "time",
  };

  it("has the same tables, columns, types and nullable columns", async () => {
    const run = pgliteRunner();
    const rows = await run(
      `select table_name, column_name, data_type, is_nullable from information_schema.columns
       where table_schema = current_schema() order by table_name, ordinal_position`,
      [],
    );
    const built: Record<string, Record<string, string>> = {};
    for (const row of rows) {
      const type = SQL_TYPE[String(cell(row, "data_type"))] ?? String(cell(row, "data_type"));
      const table = String(cell(row, "table_name"));
      built[table] = {
        ...built[table],
        [String(cell(row, "column_name"))]: cell(row, "is_nullable") === "YES" ? `${type}?` : type,
      };
    }
    const known = Object.fromEntries(
      Object.entries(TABLES).map(([name, spec]) => [name, { ...spec.columns }]),
    );
    expect(built).toEqual(known);
  });

  it("has the same keys and unique groups", async () => {
    const run = pgliteRunner();
    const rows = await run(
      `select c.relname as table_name, i.indisprimary as is_key,
              array_to_json(array(select a.attname::text from unnest(i.indkey) with ordinality k(attnum, n)
                join pg_attribute a on a.attrelid = c.oid and a.attnum = k.attnum order by k.n)) as columns
       from pg_index i join pg_class c on c.oid = i.indrelid join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = current_schema() and i.indisunique order by c.relname`,
      [],
    );
    const list = (value: unknown) =>
      (typeof value === "string" ? JSON.parse(value) : value) as string[];
    for (const [name, spec] of Object.entries(TABLES)) {
      const mine = rows.filter((row) => cell(row, "table_name") === name);
      expect(
        mine.filter((row) => cell(row, "is_key")).map((row) => list(cell(row, "columns"))),
        name,
      ).toEqual([[...spec.key]]);
      expect(
        mine
          .filter((row) => !cell(row, "is_key"))
          .map((row) => list(cell(row, "columns")))
          .sort(),
        name,
      ).toEqual(spec.unique.map((group) => [...group]).sort());
    }
  });
});

describe("postgres provider: storage", () => {
  it("answers false to a ping when the statement fails, and never throws", async () => {
    const db = createPostgresDbAdapterOn(async () => {
      throw new Error("connection refused");
    });
    await expect(db.ping()).resolves.toBe(false);
  });
});

describe("postgres provider: configuration", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("refuses to start without DATABASE_URL and says what it needs", () => {
    vi.stubEnv("DATABASE_URL", "");
    expect(() => createDbAdapter("postgres")).toThrow(/needs DATABASE_URL/);
  });

  it("refuses a schema name that is not a plain name", () => {
    expect(() => postgresRunner("postgres://u:p@localhost/db", 'public"; drop')).toThrow(
      /not a schema name/,
    );
  });

  it("reports an unreachable server as not reachable instead of failing", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://nobody:nothing@127.0.0.1:1/none");
    await expect(createDbAdapter("postgres").ping()).resolves.toBe(false);
  }, 20_000);
});

// The same contract through the real driver against a real server. It runs when
// TEST_DATABASE_URL names one and shows as skipped, never as passed, when it does not.
const { TEST_DATABASE_URL: url } = process.env;
const created: string[] = [];
describe.skipIf(!url)("postgres provider: a real server", () => {
  afterAll(async () => {
    if (url) await dropSchemas(url, created);
  });
  describeDbContract("postgres", () => createServerDbAdapter(url ?? "", created));
});
