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
import { createSupabaseDbAdapterOn } from "@/adapters/db/providers/supabase";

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

const SEED = join(process.cwd(), "deploy/postgres/seeds/demo.sql");

/** A runner on an in-process Postgres, in a fresh schema that has had every migration applied, and the demo content when asked. */
export function pgliteRunner(options: { seed?: boolean } = {}): SqlRunner {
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
        if (options.seed) await db.exec(readFileSync(SEED, "utf8"));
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
export const createPgliteDbAdapter = (options: { seed?: boolean } = {}): DbAdapter =>
  createPostgresDbAdapterOn(pgliteRunner(options));

const unquote = (list: string) =>
  [...list.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((match) =>
    (match[1] ?? "").replace(/\\(.)/g, "$1"),
  );

/**
 * A stand-in for Supabase's Data API: it answers the requests the Supabase provider sends by
 * running them on an in-process Postgres. It proves what the provider asks for and how it
 * reads the answers; it has no row rules, which only a real Supabase database can prove.
 */
export function dataApiOn(run: SqlRunner): typeof fetch {
  return async (input, init) => {
    const address = new URL(String(input));
    const table = address.pathname.split("/").pop() ?? "";
    const method = init?.method ?? "GET";
    const params: (string | null)[] = [];
    const bind = (value: string) => `$${params.push(value)}`;
    const where: string[] = [];
    let tail = "";
    let limit = "";
    for (const [name, value] of address.searchParams) {
      if (name === "select") continue;
      if (name === "order")
        tail = ` order by ${value
          .split(",")
          .map((part) => part.split("."))
          .map(([column, direction]) => `${column} ${direction} nulls last`)
          .join(", ")}`;
      else if (name === "limit") limit += ` limit ${Number(value)}`;
      else if (name === "offset") limit += ` offset ${Number(value)}`;
      else if (name === "or")
        where.push(
          `(${[...value.matchAll(/(\w+)\.ilike\."\*(.*?)\*"/g)]
            .map((match) => `${match[1]} ilike ${bind(`%${match[2]}%`)}`)
            .join(" or ")})`,
        );
      else if (value === "is.null") where.push(`${name} is null`);
      else if (value.startsWith("eq.")) where.push(`${name}::text = ${bind(value.slice(3))}`);
      else if (value.startsWith("in.(")) {
        const items = unquote(value.slice(4, -1));
        where.push(items.length > 0 ? `${name}::text in (${items.map(bind).join(", ")})` : "false");
      } else throw new Error(`The stand-in does not know the filter ${name}=${value}`);
    }
    const condition = where.length > 0 ? ` where ${where.join(" and ")}` : "";
    const body = typeof init?.body === "string" ? init.body : "null";
    const statements: Record<string, () => string> = {
      GET: () => `select * from ${table}${condition}${tail}${limit}`,
      POST: () =>
        `insert into ${table} select * from jsonb_populate_recordset(null::${table}, ${bind(body)}::jsonb) returning *`,
      PATCH: () =>
        `update ${table} set ${Object.keys(JSON.parse(body) as object)
          .map(
            (column) =>
              `${column} = (jsonb_populate_record(null::${table}, ${bind(body)}::jsonb)).${column}`,
          )
          .join(", ")}${condition} returning *`,
      DELETE: () => `delete from ${table}${condition} returning *`,
    };
    try {
      const rows = await run(statements[method]?.() ?? "select 1", params);
      return new Response(JSON.stringify(rows), { status: 200 });
    } catch (error) {
      const { code, message } = error as { code?: string; message?: string };
      return new Response(JSON.stringify({ code, message }), {
        status: code === "23505" ? 409 : 400,
      });
    }
  };
}

/** The Supabase provider against the stand-in Data API. */
export const createStandInSupabaseDbAdapter = (): DbAdapter =>
  createSupabaseDbAdapterOn({
    url: "http://supabase.test",
    publishableKey: "sb_publishable_test",
    serviceKey: "sb_secret_test",
    fetch: dataApiOn(pgliteRunner()),
  });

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
