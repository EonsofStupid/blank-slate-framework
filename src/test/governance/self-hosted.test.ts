// @vitest-environment node
// Rules for the self-hosted build: table names, the one stage setting, and a deploy folder
// that holds no secret. Each fails when its rule is broken.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { tableNames } from "@/adapters/db";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

function filesUnder(folder: string): string[] {
  return readdirSync(join(root, folder)).flatMap((name) => {
    const path = `${folder}/${name}`;
    return statSync(join(root, path)).isDirectory() ? filesUnder(path) : [path];
  });
}

/** Every table a piece of SQL or shell creates. */
function createdTables(text: string): string[] {
  return [...text.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?"?([A-Za-z0-9_.]+)"?/gi)].map(
    (match) => match[1] ?? "",
  );
}

describe("self-hosted: every table is prefixed cl_", () => {
  const sources = filesUnder("deploy/postgres");

  it("finds the tables it is meant to check", () => {
    const tables = sources.flatMap((path) => createdTables(read(path)));
    // cl_records is the placeholder the first migration made; the second one drops it.
    expect(tables.sort()).toEqual(["cl_migrations", "cl_records", ...tableNames].sort());
    expect(read("deploy/postgres/migrations/0002_cms.sql")).toContain(
      "drop table if exists cl_records;",
    );
  });

  it.each(sources)("%s creates only cl_ tables, in no named schema", (path) => {
    for (const table of createdTables(read(path))) expect(table).toMatch(/^cl_[a-z0-9_]+$/);
  });

  it("every table the adapter knows is a cl_ table that a migration creates", () => {
    const migrated = filesUnder("deploy/postgres/migrations").flatMap((path) =>
      createdTables(read(path)),
    );
    for (const table of tableNames) {
      expect(table).toMatch(/^cl_/);
      expect(migrated).toContain(table);
    }
  });

  it("sees a table without the prefix", () => {
    expect(createdTables("CREATE TABLE IF NOT EXISTS users (id text);")).toEqual(["users"]);
    expect(createdTables('create table "public.cl_x" (id text)')).toEqual(["public.cl_x"]);
  });
});

describe("one schema for every database", () => {
  const squeeze = (text: string) =>
    text
      .replace(/--[^\n]*/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const supabase = squeeze(filesUnder("supabase/migrations").map(read).join("\n"));

  it.each([
    "deploy/postgres/migrations/0002_cms.sql",
    "deploy/postgres/migrations/0003_site_owner.sql",
    "deploy/supabase/access.sql",
    "deploy/supabase/owner-access.sql",
  ])(
    "the Supabase database was built from %s, word for word",
    (path) => {
      expect(supabase).toContain(squeeze(read(path)));
    },
  );

  it("no table lists sites: one database is one site", () => {
    expect(tableNames.filter((table) => /site/.test(table) && table !== "cl_settings")).toEqual([]);
    for (const path of filesUnder("deploy/postgres/migrations"))
      expect(read(path)).not.toMatch(/\bsite_id\b/);
  });

  it("the plain Postgres schema names nothing that only Supabase has", () => {
    for (const path of filesUnder("deploy/postgres"))
      expect(`${path}: ${/auth\.uid|\banon\b|\bauthenticated\b|public\./.test(read(path))}`).toBe(
        `${path}: false`,
      );
  });
});

describe("self-hosted: one stage setting", () => {
  const sources = filesUnder("src").filter(
    (path) => /\.(ts|tsx)$/.test(path) && !path.startsWith("src/test/"),
  );

  it("only src/lib/stage.ts reads the dev-server flag or the stage setting", () => {
    const readers = sources.filter((path) =>
      /import\.meta\.env\.(DEV|PROD|MODE)\b|VITE_APP_STAGE/.test(read(path)),
    );
    expect(readers.sort()).toEqual(["src/env.d.ts", "src/lib/stage.ts"]);
  });
});

describe("self-hosted: the deploy folder", () => {
  const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> };

  it("has a server build that targets Node and a start script for what it writes", () => {
    const { "build:server": buildServer, start, build } = pkg.scripts;
    expect(buildServer).toBe("NITRO_PRESET=node-server vite build");
    expect(start).toBe("node .output/server/index.mjs");
    // Lovable's own build is left as it was.
    expect(build).toBe("vite build");
    expect(read("deploy/systemd/app.service")).toContain(".output/server/index.mjs");
  });

  it("names every setting the app reads in the example environment file", () => {
    const example = read("deploy/env.example");
    for (const name of [
      "VITE_APP_STAGE",
      "PORT",
      "DB_PROVIDER",
      "DATABASE_URL",
      "DATABASE_SCHEMA",
      "AUTH_PROVIDER",
    ])
      expect(example).toMatch(new RegExp(`^#? ?${name}=`, "m"));
  });

  it("commits no password: every connection string holds a placeholder", () => {
    for (const path of filesUnder("deploy")) {
      for (const [, password] of read(path).matchAll(/postgres:\/\/[^:\s/]+:([^@\s]+)@/g))
        expect(`${path}: ${password}`).toMatch(
          /: (REPLACE_WITH_THE_PASSWORD|password|\$DB_PASSWORD)$/,
        );
    }
    expect(read("deploy/env.example")).toContain("REPLACE_WITH_THE_PASSWORD");
  });

  it("names the template values the install script fills in, and no others", () => {
    const filled = new Set(
      [...read("deploy/install.sh").matchAll(/s\|@([A-Z_]+)@\|/g)].map((match) => match[1]),
    );
    for (const path of ["deploy/systemd/app.service", "deploy/nginx/site.conf"])
      for (const [, name] of read(path).matchAll(/@([A-Z_]+)@/g))
        expect([...filled], `${path} uses @${name}@`).toContain(name);
  });
});
