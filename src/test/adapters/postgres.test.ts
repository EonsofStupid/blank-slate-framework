// @vitest-environment node
// The Postgres provider beyond the shared contract: what it stores, how it is configured, and
// the same contract through the real driver when a server is named.
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { createDbAdapter } from "@/adapters/db";
import {
  createPostgresDbAdapterOn,
  postgresRunner,
  RECORDS_TABLE,
} from "@/adapters/db/providers/postgres";

import { describeDbContract } from "./db.contract";
import { createServerDbAdapter, dropSchemas, pgliteRunner } from "./postgres.harness";

describe("postgres provider: storage", () => {
  it("keeps every collection in the one cl_ table, the id in its own column", async () => {
    const run = pgliteRunner();
    const db = createPostgresDbAdapterOn(run);
    await db.insert("notes", { id: "n1", title: "First" });
    await db.insert("tags", { id: "t1", name: "red" });
    expect(RECORDS_TABLE).toBe("cl_records");
    const rows = await run(`select collection, id, data from ${RECORDS_TABLE} order by seq`, []);
    expect(rows).toEqual([
      { collection: "notes", id: "n1", data: { title: "First" } },
      { collection: "tags", id: "t1", data: { name: "red" } },
    ]);
  });

  it("stores text that looks like SQL as text", async () => {
    const db = createPostgresDbAdapterOn(pgliteRunner());
    const hostile = "'); drop table cl_records; --";
    await db.insert(hostile, { id: hostile, note: hostile });
    expect(await db.get(hostile, hostile)).toEqual({ id: hostile, note: hostile });
    expect(await db.list(hostile)).toHaveLength(1);
  });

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
