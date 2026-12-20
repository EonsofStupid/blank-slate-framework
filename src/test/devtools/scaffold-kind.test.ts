// @vitest-environment node
// Proves `new kind <name>` with the project's real config and templates: it writes the kind's
// four files and its entry lines, runs the configured build, refuses a kind that exists, and
// what it writes passes the kind/complete rule as it stands.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { type Config, runFitness } from "../../../devtools/fitness";
import { addToRun, newKind } from "../../../devtools/scaffold";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const INDEX = "src/lib/coldlight/components/index.ts";
const START = [
  "// The library's entry.",
  'import { buttonUi } from "./button";',
  'import { textUi } from "./text";',
  "",
  'export { Button } from "./button";',
  'export { Text } from "./text";',
  "",
  "export const UNITS = {",
  "  buttonUi,",
  "  textUi,",
  "};",
  "",
].join("\n");

function project() {
  const root = mkdtempSync(join(tmpdir(), "scaffold-kind-"));
  roots.push(root);
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const scaffold = JSON.parse(readFileSync("scaffold.config.json", "utf8")) as Record<
    string,
    unknown
  >;
  const { redirects: _r, instructions: _i, dependencies: _d, tree: _t, ...rest } = scaffold;
  write(
    "scaffold.config.json",
    JSON.stringify({ ...rest, roots: [{ path: "src/domain", contracts: "@/core/contracts" }] }),
  );
  cpSync("devtools/templates", join(root, "devtools/templates"), { recursive: true });
  mkdirSync(join(root, "src/domain"), { recursive: true });
  write(INDEX, START);
  const ran: string[][] = [];
  const make = (kind: string) =>
    newKind({ cwd: root, kind, run: (command) => ran.push([...command]) });
  return { root, write, ran, make, read: (path: string) => readFileSync(join(root, path), "utf8") };
}

describe("scaffold: new kind", () => {
  it("writes the kind's tokens, recipe, component and test, and its entry lines in order", () => {
    const p = project();
    const written = p.make("status-dot");
    expect(written).toEqual(
      expect.arrayContaining([
        "tokens/component/status-dot.json",
        "tokens/recipes/status-dot.json",
        "src/lib/coldlight/components/status-dot.tsx",
        "src/test/coldlight/kind/status-dot.test.tsx",
        INDEX,
      ]),
    );
    const tokens = JSON.parse(p.read("tokens/component/status-dot.json"));
    expect(Object.keys(tokens)).toEqual(["status-dot"]);
    const recipe = JSON.parse(p.read("tokens/recipes/status-dot.json"));
    expect(recipe.component).toBe("status-dot");
    // Every value the recipe reads is one of the kind's own tokens, or a keyword.
    for (const value of Object.values(recipe.parts.root.base) as string[]) {
      const name = /^\{status-dot\.([a-z-]+)\}$/.exec(value)?.[1];
      if (name) expect(tokens["status-dot"]).toHaveProperty(name);
      else expect(value).toBe("solid");
    }
    const component = p.read("src/lib/coldlight/components/status-dot.tsx");
    expect(component).toContain("export const statusDotUi = defineUi({");
    expect(component).toContain('name: "StatusDot"');
    expect(component).toContain('renderForge({ kind: "status-dot" })');
    expect(component).toContain("examples: [");
    expect(p.read(INDEX).split("\n")).toEqual([
      "// The library's entry.",
      'import { buttonUi } from "./button";',
      'import { statusDotUi } from "./status-dot";',
      'import { textUi } from "./text";',
      "",
      'export { Button } from "./button";',
      'export { StatusDot } from "./status-dot";',
      'export { Text } from "./text";',
      "",
      "export const UNITS = {",
      "  buttonUi,",
      "  statusDotUi,",
      "  textUi,",
      "};",
      "",
    ]);
  });

  it("runs the configured build after writing, so the kind reaches the generated recipes", () => {
    const p = project();
    p.make("badge");
    expect(p.ran).toEqual([["node", "devtools/renderforge/cli.ts", "build"]]);
  });

  it("writes a kind that passes kind/complete as it stands", () => {
    const p = project();
    p.make("badge");
    const fitness = JSON.parse(readFileSync("fitness.config.json", "utf8")) as Config;
    if (!fitness.kinds) throw new Error("fitness.config.json has no kinds section");
    p.write(
      "fitness.config.json",
      JSON.stringify({
        ignore: fitness.ignore,
        kb: { ...fitness.kb, required: [] },
        kinds: fitness.kinds,
      }),
    );
    const findings = runFitness({ cwd: p.root, committed: () => "new" }).findings;
    expect(findings.filter((item) => item.ruleId === "kind/complete")).toEqual([]);
  });

  it("refuses a kind that exists and a badly formed name, and writes nothing", () => {
    const p = project();
    p.make("badge");
    p.write("tokens/recipes/badge.json", "edited\n");
    const before = p.read(INDEX);
    expect(() => p.make("badge")).toThrow(/already has/);
    expect(p.read("tokens/recipes/badge.json")).toBe("edited\n");
    expect(p.read(INDEX)).toBe(before);
    for (const name of ["Badge", "status_dot", "badge2-", "-x"])
      expect(() => p.make(name)).toThrow(/lowercase words/);
    expect(p.ran).toHaveLength(1);
  });

  it("adds a line inside the matching run only, in sorted place", () => {
    expect(addToRun("a\nx1\nx3\nb\nx9", "x2", /^x/)).toBe("a\nx1\nx2\nx3\nb\nx9");
    expect(addToRun("a\nx1", "x0", /^x/)).toBe("a\nx0\nx1");
    expect(addToRun("a\nb", "x0", /^x/)).toBeUndefined();
  });
});
