// Ways to put the Postgres provider under the dbAdapter contract. The contract wants every
// instance to start empty, so each instance gets a database of its own: an in-process Postgres
// built from the real migration files, or a schema of its own on a real server.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

import type { DbAdapter } from "@/adapters/db";
import {
  createPostgresDbAdapterOn,
  postgresRunner,
  type SqlRunner,
} from "@/adapters/db/providers/postgres";

export const MIGRATIONS_DIR = join(process.cwd(), "deploy/postgres/migrations");

/** The migration files, in the order the migrate script applies them. */
export const migrationFiles = () =>
  readdirSync(MIGRATIONS_DIR)
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .map((name) => ({ name, sql: readFileSync(join(MIGRATIONS_DIR, name), "utf8") }));

// One in-process Postgres for the whole test file: starting one takes a second or more. Each
// runner works in a schema of its own, and statements run one at a time because the engine
// has a single connection whose search_path is set before each statement.
let engine: Promise<PGlite> | undefined;
let queue: Promise<unknown> = Promise.resolve();
let schemas = 0;

/** A runner on an in-process Postgres, in a fresh schema that has had every migration applied. */
export function pgliteRunner(): SqlRunner {
  schemas += 1;
  const schema = `cl_test_${schemas}`;
  let prepared = false;
  return (text, params) => {
    const job = queue.then(async () => {
      engine ??= Promise.resolve(new PGlite());
      const db = await engine;
      if (!prepared) {
        await db.exec(`create schema ${schema}`);
        await db.exec(`set search_path to ${schema}`);
        for (const { sql } of migrationFiles()) await db.exec(sql);
        prepared = true;
      }
      await db.exec(`set search_path to ${schema}`);
      const result = await db.query<Record<string, unknown>>(text, [...params]);
      return result.rows;
    });
    queue = job.catch(() => {});
    return job;
  };
}

/** The provider on an in-process Postgres. Needs no server, so it runs wherever the gate runs. */
export const createPgliteDbAdapter = (): DbAdapter => createPostgresDbAdapterOn(pgliteRunner());

let servers = 0;
const open: { close(): Promise<void> }[] = [];

/**
 * The provider on a real server, through the real driver. Each instance creates a schema of
 * its own, applies the migrations there and reads and writes only there.
 */
export function createServerDbAdapter(url: string, created: string[]): DbAdapter {
  servers += 1;
  const schema = `cl_test_${process.pid}_${Date.now()}_${servers}`;
  created.push(schema);
  const run = postgresRunner(url, schema);
  open.push(run);
  let preparing: Promise<void> | undefined;
  const prepare = () => {
    preparing ??= (async () => {
      const admin = postgresRunner(url);
      try {
        await admin(`create schema ${schema}`, []);
      } finally {
        await admin.close();
      }
      // The runner's connections look in the new schema first, so the migrations land there.
      for (const { sql } of migrationFiles()) await run(sql, []);
    })();
    return preparing;
  };
  return createPostgresDbAdapterOn(async (text, params) => {
    await prepare();
    return run(text, params);
  });
}

/** Closes every connection the server instances opened and drops their schemas. */
export async function dropSchemas(url: string, schemas: readonly string[]) {
  await Promise.all(open.splice(0).map((runner) => runner.close()));
  const admin = postgresRunner(url);
  try {
    for (const schema of schemas) await admin(`drop schema if exists ${schema} cascade`, []);
  } finally {
    await admin.close();
  }
}
