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

describe("governance: layer order is enforced by lint", () => {
  it("blocks the UI library from importing domains or routes, entry included", () => {
    for (const source of [
      "@/domain/billing",
      "@/domain/billing/invoice/schema",
      "@/routes/index",
    ]) {
      const result = lint("src/lib/coldlight/components/Card.tsx", use("thing", source));
      expect(result.output, source).toContain("[bebop:boundary/coldlight-upward]");
      expect(result.passed, source).toBe(false);
    }
  });

  it("blocks src/core from importing the UI library, domains or routes", () => {
    for (const source of [
      "@/domain/billing",
      "../../domain/billing",
      "@/routes/index",
      "@/lib/coldlight/components/Card",
    ]) {
      const result = lint("src/core/contracts/extra.ts", use("thing", source));
      expect(result.output, source).toContain("[bebop:boundary/core-upward]");
      expect(result.passed, source).toBe(false);
    }
  });

  it("lets src/core import its own files, shared helpers and ArkType", () => {
    for (const source of ["./shared", "@/lib/schemas/shared", "arktype"]) {
      const result = lint("src/core/contracts/extra.ts", use("thing", source));
      expect(result.output, source).not.toContain("noRestrictedImports");
      expect(result.passed, source).toBe(true);
    }
  });

  it("lets a domain import the layers below it, and a route import a domain", () => {
    for (const [path, source] of [
      ["src/domain/billing/invoice/hooks.ts", "@/core/contracts"],
      ["src/domain/billing/invoice/ui/Total.tsx", "@/lib/coldlight/components/Card"],
      ["src/routes/invoices.tsx", "@/domain/billing"],
    ] as const) {
      const result = lint(path, use("thing", source));
      expect(result.output, path).not.toContain("noRestrictedImports");
      expect(result.passed, path).toBe(true);
    }
  });

  it("keeps the vendor and Zod bans inside the UI library and src/core", () => {
    for (const path of ["src/lib/coldlight/components/a.ts", "src/core/contracts/a.ts"]) {
      expect(lint(path, use("z", "zod")).passed, path).toBe(false);
      expect(lint(path, use("OpenAI", "openai")).passed, path).toBe(false);
    }
  });
});

describe("governance: a borrowed library has one owning folder", () => {
  const LIBRARIES = [
    ["motion", "motion/react", "motion"],
    ["motion", "motion", "animate"],
    ["flow", "@xyflow/react", "ReactFlow"],
    ["table", "@tanstack/react-table", "useReactTable"],
    ["state", "zustand", "create"],
    ["state", "zustand/middleware", "persist"],
    ["state", "jotai", "atom"],
    ["state", "jotai/utils", "atomWithStorage"],
    ["pacing", "@tanstack/react-pacer", "useDebouncedValue"],
    ["hotkeys", "@tanstack/react-hotkeys", "useHotkey"],
    ["aria", "react-aria-components", "Button"],
    ["aria", "react-aria", "useButton"],
    ["aria", "react-stately", "useToggleState"],
    ["query", "@tanstack/react-query", "QueryClient"],
    ["query", "@tanstack/query-core", "QueryClient"],
    ["ai", "@tanstack/ai", "chat"],
    ["ai", "@tanstack/ai-react", "useChat"],
    ["video", "remotion", "Composition"],
    ["video", "@remotion/player", "Player"],
  ] as const;

  it.each(LIBRARIES)("blocks %s's package %s everywhere outside its folder", (owner, pkg, name) => {
    const other = owner === "motion" ? "flow" : "motion";
    for (const path of [
      "src/routes/page.tsx",
      "src/lib/coldlight/components/Thing.tsx",
      "src/domain/billing/invoice/ui/Total.tsx",
      "src/core/contracts/extra.ts",
      "src/test/thing.test.tsx",
      `src/adapters/${other}/index.ts`,
      "src/adapters/db/providers/x.ts",
    ]) {
      const result = lint(path, use(name, pkg));
      expect(result.output, `${pkg} in ${path}`).toContain("[bebop:boundary/library-owner]");
      expect(result.passed, `${pkg} in ${path}`).toBe(false);
    }
  });

  it.each(LIBRARIES)("allows src/adapters/%s/ to import %s", (owner, pkg, name) => {
    const result = lint(`src/adapters/${owner}/index.ts`, use(name, pkg));
    expect(result.output).not.toContain("noRestrictedImports");
    expect(result.passed).toBe(true);
  });

  it("lets the UI library and a domain import a library adapter by its entry", () => {
    for (const path of ["src/lib/coldlight/components/Thing.tsx", "src/domain/a/b/ui/C.tsx"]) {
      const result = lint(path, use("motion", "@/adapters/motion"));
      expect(result.output, path).not.toContain("noRestrictedImports");
      expect(result.passed, path).toBe(true);
    }
  });

  it("keeps Style Dictionary inside devtools/renderforge", () => {
    for (const path of [
      "src/lib/tokens.server.ts",
      "devtools/fitness/extra.ts",
      "src/test/a.test.ts",
    ]) {
      const result = lint(path, use("StyleDictionary", "style-dictionary"));
      expect(result.output, path).toContain("[bebop:boundary/library-owner]");
      expect(result.passed, path).toBe(false);
    }
    const inside = lint(
      "devtools/renderforge/extra.ts",
      use("StyleDictionary", "style-dictionary"),
    );
    expect(inside.output).not.toContain("noRestrictedImports");
    expect(inside.passed).toBe(true);
    expect(lint("devtools/renderforge/extra.ts", use("create", "zustand")).passed).toBe(false);
  });
});

describe("governance: the generated Supabase files are fenced", () => {
  const SOURCES = [
    "@/integrations/supabase/client",
    "@/integrations/supabase/client.server",
    "../integrations/supabase/auth-middleware",
  ];

  it("blocks app code, the UI library, domains and tests from importing them", () => {
    for (const path of [
      "src/routes/page.tsx",
      "src/lib/notes.functions.ts",
      "src/lib/coldlight/components/Thing.tsx",
      "src/domain/billing/invoice/invoice.server.ts",
      "src/adapters/kpi/providers/x.ts",
      "src/test/thing.test.ts",
    ]) {
      for (const source of SOURCES) {
        const result = lint(path, use("supabase", source));
        expect(result.output, `${source} in ${path}`).toContain(
          "[bebop:boundary/platform-generated]",
        );
        expect(result.passed, `${source} in ${path}`).toBe(false);
      }
    }
  });

  it("allows the db providers, and src/start.ts where the platform wires sign-in", () => {
    for (const path of ["src/adapters/db/providers/supabase.ts", "src/start.ts"]) {
      const result = lint(path, use("supabase", "@/integrations/supabase/client"));
      expect(result.output, path).not.toContain("noRestrictedImports");
      expect(result.passed, path).toBe(true);
    }
    expect(lint("src/start.ts", use("createClient", "@supabase/supabase-js")).passed).toBe(false);
  });

  it("still lints a hand-written file placed in a generated folder", () => {
    for (const path of [
      "src/lib/coldlight/generated/store.ts",
      "src/integrations/supabase/store.ts",
      "src/styles/store.ts",
    ]) {
      const result = lint(path, use("create", "zustand"));
      expect(result.output, path).toContain("[bebop:boundary/library-owner]");
      expect(result.passed, path).toBe(false);
    }
  });

  it("leaves the generated files themselves out of lint, in the real project", () => {
    const run = spawnSync(BIOME, ["lint", "--colors=off", "src/integrations/supabase"], {
      encoding: "utf8",
    });
    expect(`${run.stdout}${run.stderr}`).not.toContain("noRestrictedImports");
  });
});

describe("governance: a devtool imports nothing from src", () => {
  it.each([
    ["devtools/renderforge/formats.ts", "../../src/lib/coldlight/color/chroma.ts"],
    ["devtools/fitness/checks/extra.ts", "../../../src/lib/schemas/shared"],
    ["devtools/bebop/extra.ts", "@/lib/schemas/shared"],
    ["devtools/scaffold/extra.ts", "@/core/contracts"],
  ])("blocks %s from importing %s", (path, source) => {
    const result = lint(path, use("thing", source));
    expect(result.output, path).toContain("[bebop:boundary/devtools-extractable]");
    expect(result.passed, path).toBe(false);
  });

  it("lets a devtool import its own files, another tool's entry and packages", () => {
    for (const [path, source] of [
      ["devtools/renderforge/recipes.ts", "./rules.ts"],
      ["devtools/bebop/run.ts", "../fitness/index.ts"],
      ["devtools/fitness/schema.ts", "arktype"],
      ["devtools/renderforge/run.ts", "style-dictionary"],
    ] as const) {
      const result = lint(path, use("thing", source));
      expect(result.output, path).not.toContain("noRestrictedImports");
      expect(result.passed, path).toBe(true);
    }
  });

  it("still keeps Style Dictionary out of the other tools", () => {
    const result = lint("devtools/fitness/extra.ts", use("StyleDictionary", "style-dictionary"));
    expect(result.output).toContain("[bebop:boundary/library-owner]");
  });
});
