// @vitest-environment node
// Proves BeBop's whole chain against the project's real rules: a real file that breaks a rule
// goes in, the real lint tool runs, and one XML message, a failed run and a logged outcome
// come out. Nothing here stubs the tool or the registry.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { readLog, readSarif, runBebop, toXml } from "../../../devtools/bebop";

const BIOME = resolve("node_modules/.bin/biome");
const REGISTRY = resolve("devtools/rules/registry.json");
const roots: string[] = [];

/** A throwaway project that uses the real biome.json and the real rule registry. */
function project(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "bebop-"));
  roots.push(root);
  const config = JSON.parse(readFileSync("biome.json", "utf8")) as {
    vcs: { enabled: boolean };
    $schema?: string;
  };
  config.vcs.enabled = false;
  delete config.$schema;
  writeFileSync(join(root, "biome.json"), JSON.stringify(config));
  copyFileSync(REGISTRY, join(root, "registry.json"));
  writeFileSync(
    join(root, "bebop.config.json"),
    JSON.stringify({
      registry: "registry.json",
      log: "log/events.jsonl",
      sources: [
        { tool: "biome", format: "sarif", command: [BIOME, "lint", "--reporter=sarif", "src"] },
      ],
    }),
  );
  const write = (path: string, code: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), code);
  };
  for (const [path, code] of Object.entries(files)) write(path, code);
  let tick = 0;
  const run = () => runBebop({ cwd: root, now: () => `t${++tick}` });
  return { root, write, run, log: () => readLog(join(root, "log/events.jsonl")) };
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const BOUNDARY = {
  "src/adapters/db/index.ts": 'export { createDbAdapter } from "./providers/memory";\n',
  "src/adapters/db/providers/memory.ts": "export const createDbAdapter = () => 1;\n",
};
const viaEntry =
  'import { createDbAdapter } from "@/adapters/db";\nexport const x = createDbAdapter;\n';
const reachingIn =
  'import { createDbAdapter } from "@/adapters/db/providers/memory";\nexport const x = createDbAdapter;\n';

describe("BeBop feedback loop", () => {
  it("passes a project that imports an adapter through its entry", () => {
    const p = project({ ...BOUNDARY, "src/routes/invoice.tsx": viaEntry });
    const result = p.run();
    expect(result.findings).toEqual([]);
    expect(result.failures).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("fails with the registry's remediation when a file reaches into an adapter", () => {
    const p = project({ ...BOUNDARY, "src/routes/invoice.tsx": reachingIn });
    const result = p.run();

    expect(result.ok).toBe(false);
    expect(result.findings).toHaveLength(1);
    const [item] = result.findings;
    expect(item?.finding).toMatchObject({
      tool: "biome",
      ruleId: "boundary/adapter-private",
      toolRuleId: "lint/style/noRestrictedImports",
      file: "src/routes/invoice.tsx",
      line: 1,
    });
    expect(item?.finding.message).not.toContain("[bebop:");

    const registry = JSON.parse(readFileSync(REGISTRY, "utf8")) as {
      rules: { id: string; remediation: string; pattern: { ref: string } }[];
    };
    const rule = registry.rules.find((entry) => entry.id === "boundary/adapter-private");
    expect(result.xml).toContain('<finding tool="biome" rule="boundary/adapter-private"');
    expect(result.xml).toContain('registered="true" rule-version="1"');
    expect(result.xml).toContain('<location file="src/routes/invoice.tsx" line="1"');
    expect(result.xml).toContain(`<pattern ref="${rule?.pattern.ref}">`);
    expect(result.xml).toContain("&lt;name&gt;");
    expect(result.xml).not.toMatch(/<name>/);
  });

  it("logs the finding, then its outcome once the import is fixed", () => {
    const p = project({ ...BOUNDARY, "src/routes/invoice.tsx": reachingIn });
    const key = "biome|boundary/adapter-private|src/routes/invoice.tsx";

    expect(p.run().ok).toBe(false);
    expect(p.run().ok).toBe(false);
    p.write("src/routes/invoice.tsx", viaEntry);
    expect(p.run().ok).toBe(true);

    expect(
      p.log().map((record) => [record.at, record.type, "outcome" in record && record.outcome]),
    ).toEqual([
      ["t1", "finding", false],
      ["t1", "run", false],
      ["t2", "outcome", "persisted"],
      ["t2", "finding", false],
      ["t2", "run", false],
      ["t3", "outcome", "resolved"],
      ["t3", "run", false],
    ]);
    const outcomes = p.log().filter((record) => record.type === "outcome");
    expect(outcomes.map((record) => record.key)).toEqual([key, key]);
    expect(p.log().at(-1)).toEqual({ at: "t3", type: "run", ok: true, keys: [] });
  });

  it("reports a rule with no registry entry instead of dropping it", () => {
    const p = project({ "src/lib/a.ts": "export const a = 1;\ndebugger;\n" });
    const result = p.run();
    expect(result.ok).toBe(false);
    expect(result.findings[0]?.rule).toBeUndefined();
    expect(result.xml).toContain('rule="lint/suspicious/noDebugger"');
    expect(result.xml).toContain('registered="false"');
  });

  it("never treats a tool that cannot be read as a clean run", () => {
    const p = project({ "src/lib/a.ts": "export const a = 1;\n" });
    writeFileSync(
      join(p.root, "bebop.config.json"),
      JSON.stringify({
        registry: "registry.json",
        log: "log/events.jsonl",
        sources: [{ tool: "biome", format: "sarif", command: [BIOME, "--version"] }],
      }),
    );
    const result = p.run();
    expect(result.ok).toBe(false);
    expect(result.failures).toHaveLength(1);
    expect(result.xml).toContain('<tool-failure tool="biome">');
  });

  it("rejects a registry that does not match the schema", () => {
    const p = project({ "src/lib/a.ts": "export const a = 1;\n" });
    writeFileSync(
      join(p.root, "registry.json"),
      JSON.stringify({ version: 1, rules: [{ id: "x" }] }),
    );
    expect(() => p.run()).toThrow(/BeBop rule registry is not valid/);
  });

  it("exits non-zero from the command line and prints the message", () => {
    const p = project({ ...BOUNDARY, "src/routes/invoice.tsx": reachingIn });
    const run = spawnSync("bun", [resolve("devtools/bebop/cli.ts")], {
      cwd: p.root,
      encoding: "utf8",
    });
    expect(run.status).toBe(1);
    expect(run.stderr).toContain('rule="boundary/adapter-private"');
  });
});

describe("BeBop readers and emitter", () => {
  it("reads a SARIF result without a tag under the tool's own rule id", () => {
    const sarif = JSON.stringify({
      runs: [
        {
          results: [
            {
              ruleId: "lint/x",
              message: { text: "plain" },
              locations: [
                {
                  physicalLocation: {
                    artifactLocation: { uri: "/work/src/a.ts" },
                    region: { startLine: 3, startColumn: 7 },
                  },
                },
              ],
            },
          ],
        },
      ],
    });
    expect(readSarif(sarif, "biome", "/work")).toEqual([
      {
        tool: "biome",
        ruleId: "lint/x",
        toolRuleId: "lint/x",
        file: "src/a.ts",
        line: 3,
        column: 7,
        message: "plain",
      },
    ]);
  });

  it("refuses output that is not SARIF", () => {
    expect(() => readSarif("not json", "biome", "/work")).toThrow(/did not write SARIF/);
    expect(() => readSarif('{"runs":"no"}', "biome", "/work")).toThrow(/is not valid/);
  });

  it("escapes markup in every field it emits", () => {
    const xml = toXml(
      [
        {
          finding: {
            tool: "t",
            ruleId: 'r"<',
            toolRuleId: "r",
            file: "a&b.ts",
            line: 1,
            column: 1,
            message: "<script>",
          },
          rule: undefined,
        },
      ],
      [],
    );
    expect(xml).toContain('rule="r&quot;&lt;"');
    expect(xml).toContain('file="a&amp;b.ts"');
    expect(xml).toContain("<problem>&lt;script&gt;</problem>");
  });
});
