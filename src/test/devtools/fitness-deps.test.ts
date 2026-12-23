// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { runBebop, toXml } from "../../../devtools/bebop";
import type { Config } from "../../../devtools/fitness";
import { cleanKbProjects, kbProject } from "./kb-project";

afterEach(cleanKbProjects);

function project(version = "1.2.3", owner = true, source = "") {
  const p = kbProject();
  const config = JSON.parse(readFileSync(join(p.root, "fitness.config.json"), "utf8")) as Config;
  p.write(
    "fitness.config.json",
    JSON.stringify({
      ...config,
      deps: {
        packages: [{ name: "borrowed", owner: "src/adapters/borrowed", allowed: [] }],
        exempt: [],
      },
    }),
  );
  p.write("package.json", JSON.stringify({ dependencies: { borrowed: version } }));
  if (owner) p.write("src/adapters/borrowed/index.ts", 'export { value } from "borrowed";\n');
  if (source) p.write("src/routes/page.tsx", source);
  return p;
}

describe("deps/pinned-owner", () => {
  it("accepts exact versions and imports in the owning folder", () => {
    expect(project().run().findings).toEqual([]);
    expect(project("1.2.3-rc.1").run().findings).toEqual([]);
  });
  it.each(["^1.2.3", "~1.2.3", "latest", "1.x", "workspace:*"])(
    "rejects %s rather than an exact version",
    (version) => {
      expect(project(version).run().findings).toMatchObject([
        { ruleId: "deps/pinned-owner", file: "package.json" },
      ]);
    },
  );
  it("rejects a missing dependency and a missing owning folder", () => {
    expect(project("1.2.3", false).run().findings).toMatchObject([
      { file: "src/adapters/borrowed" },
    ]);
    const p = project();
    p.write("package.json", "{}");
    expect(p.run().findings).toMatchObject([{ file: "package.json" }]);
  });
  it.each([
    'import { value } from "borrowed";',
    'export { value } from "borrowed/subpath";',
    'const value = import("borrowed");',
    'import {\n value,\n} from "borrowed";',
  ])("rejects an outside import: %s", (source) => {
    expect(project("1.2.3", true, source).run().findings).toMatchObject([
      { ruleId: "deps/pinned-owner", file: "src/routes/page.tsx" },
    ]);
  });
  it("preserves explicit build exceptions and only permits explicitly pending missing packages", () => {
    const p = project("1.2.3", true, 'import { value } from "borrowed";');
    const config = JSON.parse(readFileSync(join(p.root, "fitness.config.json"), "utf8")) as Config;
    if (!config.deps) throw new Error("Missing deps config");
    config.deps.packages[0]?.allowed.push("src/routes/page.tsx");
    p.write("fitness.config.json", JSON.stringify(config));
    expect(p.run().findings).toEqual([]);
    p.write("package.json", "{}");
    const entry = config.deps.packages[0];
    if (!entry) throw new Error("Missing entry");
    entry.pending = true;
    p.write("fitness.config.json", JSON.stringify(config));
    expect(p.run().findings).toEqual([]);
  });
  it("emits registered XML and the correction through BeBop", async () => {
    const p = project("^1.2.3");
    const config = JSON.parse(readFileSync("bebop.config.json", "utf8"));
    config.registry = join(process.cwd(), "devtools/rules/registry.json");
    config.log = join(p.root, "events.jsonl");
    config.sources = [
      {
        tool: "fitness",
        format: "sarif",
        command: ["node", join(process.cwd(), "devtools/fitness/cli.ts"), "--sarif"],
      },
    ];
    p.write("bebop.config.json", JSON.stringify(config));
    const result = await runBebop({ cwd: p.root });
    const xml = toXml(result.findings, result.failures);
    expect(xml).toContain('rule="deps/pinned-owner"');
    expect(xml).toContain('registered="true"');
    expect(xml).toContain("Never bypass the release-age policy");
  });
});
