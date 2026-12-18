// @vitest-environment node
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const BIOME = resolve("node_modules/.bin/biome");
const CONFIG = resolve("biome.json");

/**
 * Lints `code` as the file at `path`, under the project's real biome.json. The file is written
 * into a throwaway copy of the project layout so nothing lands in src/ while tests run.
 */
function lint(path: string, code: string) {
  const root = mkdtempSync(join(tmpdir(), "governance-"));
  try {
    copyFileSync(CONFIG, join(root, "biome.json"));
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), code);
    const run = spawnSync(BIOME, ["lint", "--colors=off", "--vcs-enabled=false", path], {
      cwd: root,
      encoding: "utf8",
    });
    const output = `${run.stdout}\n${run.stderr}`;
    return { passed: run.status === 0, restricted: output.includes("noRestrictedImports"), output };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const use = (name: string, from: string) =>
  `import { ${name} } from "${from}";\nexport const x = ${name};\n`;

describe("governance: adapter boundary is enforced by lint", () => {
  it("lets ordinary app code through", () => {
    const result = lint("src/lib/notes.server.ts", use("createDbAdapter", "@/adapters/db"));
    expect(result.output).not.toContain("noRestrictedImports");
    expect(result.passed).toBe(true);
  });

  it.each([
    ["@supabase/supabase-js", "createClient"],
    ["pg", "Pool"],
    ["@neondatabase/serverless", "neon"],
    ["@clickhouse/client", "createClient"],
    ["@duckdb/node-api", "DuckDBInstance"],
    ["@anthropic-ai/sdk", "Anthropic"],
    ["openai", "OpenAI"],
    ["@lovable.dev/ai-gateway", "createGateway"],
  ])("blocks %s in app code", (pkg, name) => {
    for (const path of [
      "src/lib/leak.server.ts",
      "src/routes/leak.tsx",
      "src/adapters/db/index.ts",
    ]) {
      const result = lint(path, use(name, pkg));
      expect(result.restricted, `${pkg} in ${path}`).toBe(true);
      expect(result.passed, `${pkg} in ${path}`).toBe(false);
    }
  });

  it.each([
    ["db", "@supabase/supabase-js", "createClient"],
    ["db", "pg", "Pool"],
    ["kpi", "@clickhouse/client", "createClient"],
    ["kpi", "@duckdb/node-api", "DuckDBInstance"],
    ["ai", "@anthropic-ai/sdk", "Anthropic"],
    ["ai", "openai", "OpenAI"],
  ])("allows the %s provider folder to import %s", (adapter, pkg, name) => {
    const result = lint(`src/adapters/${adapter}/providers/vendor.ts`, use(name, pkg));
    expect(result.output).not.toContain("noRestrictedImports");
    expect(result.passed).toBe(true);
  });

  it("blocks one adapter's provider folder from importing another adapter's vendor", () => {
    expect(
      lint("src/adapters/ai/providers/x.ts", use("createClient", "@supabase/supabase-js")).passed,
    ).toBe(false);
    expect(lint("src/adapters/db/providers/x.ts", use("OpenAI", "openai")).passed).toBe(false);
    expect(lint("src/adapters/kpi/providers/x.ts", use("Pool", "pg")).passed).toBe(false);
  });

  it("blocks app code from reaching into an adapter's private files", () => {
    for (const source of [
      "@/adapters/db/providers/memory",
      "../adapters/db/providers/memory",
      "@/adapters/ai/contract",
    ]) {
      const result = lint("src/lib/leak.server.ts", use("thing", source));
      expect(result.restricted, source).toBe(true);
      expect(result.passed, source).toBe(false);
    }
  });

  it("blocks Zod and the Next.js server-only package everywhere, provider folders included", () => {
    for (const path of ["src/lib/a.ts", "src/adapters/db/providers/a.ts", "src/test/a.test.ts"]) {
      expect(lint(path, use("z", "zod")).passed, path).toBe(false);
    }
    expect(lint("src/lib/a.ts", 'import "server-only";\n').passed).toBe(false);
  });
});

describe("governance: feature and UI library boundaries are enforced by lint", () => {
  it("lets code import a boundary through its entry", () => {
    for (const path of ["src/routes/a.tsx", "src/lib/a.ts", "src/features/orders/index.ts"]) {
      const result = lint(path, use("thing", "@/features/billing"));
      expect(result.output, path).not.toContain("noRestrictedImports");
      expect(result.passed, path).toBe(true);
    }
  });

  it("blocks code from reaching into a boundary's private files", () => {
    for (const path of ["src/routes/a.tsx", "src/lib/a.ts", "src/features/orders/index.ts"]) {
      for (const source of ["@/features/billing/schema", "@/features/billing/components/Total"]) {
        const result = lint(path, use("thing", source));
        expect(result.output, `${source} in ${path}`).toContain("[bebop:boundary/feature-entry]");
        expect(result.passed, `${source} in ${path}`).toBe(false);
      }
    }
  });

  it("lets a boundary import its own files relatively", () => {
    const result = lint("src/features/billing/index.ts", use("thing", "./schema"));
    expect(result.output).not.toContain("noRestrictedImports");
    expect(result.passed).toBe(true);
  });

  it("blocks the UI library from importing features or routes, entry included", () => {
    for (const source of ["@/features/billing", "@/features/billing/schema", "@/routes/index"]) {
      const result = lint("src/lib/coldlight/components/Card.tsx", use("thing", source));
      expect(result.output, source).toContain("[bebop:boundary/coldlight-upward]");
      expect(result.passed, source).toBe(false);
    }
  });

  it("keeps the vendor and Zod bans inside the UI library", () => {
    expect(lint("src/lib/coldlight/components/a.ts", use("z", "zod")).passed).toBe(false);
    expect(lint("src/lib/coldlight/components/a.ts", use("OpenAI", "openai")).passed).toBe(false);
  });
});
