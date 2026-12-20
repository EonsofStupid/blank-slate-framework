// @vitest-environment node
// Proves "a kind is whole" against real files under the project's real settings, then through
// BeBop and on this repository.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { runBebop } from "../../../devtools/bebop";
import { type Config, runFitness } from "../../../devtools/fitness";
import { cleanKbProjects, kbProject } from "./kb-project";

afterEach(cleanKbProjects);

const real = JSON.parse(readFileSync("fitness.config.json", "utf8")) as Config;
const TOKENS = "tokens/component/badge.json";
const RECIPE = "tokens/recipes/badge.json";
const COMPONENT = "src/lib/coldlight/components/badge.tsx";
const PATTERN = "src/lib/coldlight/patterns/badge-row.tsx";
const DRAWS = 'export const look = renderForge({ kind: "badge" });\n';

/** A valid knowledge base plus the real kind settings and one whole kind. */
function project(changes: Record<string, string> = {}) {
  const p = kbProject();
  const config = JSON.parse(readFileSync(join(p.root, "fitness.config.json"), "utf8")) as Config;
  if (!real.kinds) throw new Error("fitness.config.json has no kinds section");
  p.write("fitness.config.json", JSON.stringify({ ...config, kinds: real.kinds }));
  p.write(TOKENS, "{}\n");
  p.write(RECIPE, "{}\n");
  p.write(COMPONENT, DRAWS);
  for (const [path, text] of Object.entries(changes)) p.write(path, text);
  return p;
}

describe("fitness: kind/complete", () => {
  it("passes for a kind with its tokens, its recipe and a component that draws it", () => {
    expect(project().fired()).toEqual([]);
  });

  it("passes for a kind drawn by a pattern rather than a component", () => {
    const p = project();
    p.remove(COMPONENT);
    p.write(PATTERN, DRAWS);
    expect(p.fired()).toEqual([]);
  });

  it.each([
    [TOKENS, RECIPE],
    [RECIPE, TOKENS],
  ])("fires when %s is missing, pointing at the file that is there", (gone, there) => {
    const p = project();
    p.remove(gone);
    const result = p.run();
    expect(result.findings.map((item) => `${item.ruleId} ${item.file}`)).toEqual([
      `kind/complete ${there}`,
    ]);
    expect(result.findings[0]?.message).toContain(gone);
  });

  it("fires when nothing draws the kind", () => {
    const p = project();
    p.remove(COMPONENT);
    const result = p.run();
    expect(result.findings.map((item) => `${item.ruleId} ${item.file}`)).toEqual([
      `kind/complete ${TOKENS}`,
    ]);
    expect(result.findings[0]?.message).toContain("that draws it");
  });

  it("fires when a component draws a kind that has neither tokens nor recipe", () => {
    const p = project({
      "src/lib/coldlight/components/ribbon.tsx": 'renderForge({ kind: "ribbon", part: "edge" });\n',
    });
    const result = p.run();
    expect(result.findings.map((item) => `${item.ruleId} ${item.file}`)).toEqual([
      "kind/complete src/lib/coldlight/components/ribbon.tsx",
    ]);
    expect(result.findings[0]?.message).toContain("tokens/component/ribbon.json");
    expect(result.findings[0]?.message).toContain("tokens/recipes/ribbon.json");
  });

  it("reaches BeBop with the registry's remediation, and clears once the file is back", () => {
    const p = project();
    p.remove(RECIPE);
    writeFileSync(
      join(p.root, "bebop.config.json"),
      JSON.stringify({
        registry: resolve("devtools/rules/registry.json"),
        log: "log/events.jsonl",
        sources: [
          {
            tool: "fitness",
            format: "sarif",
            command: ["node", resolve("devtools/fitness/cli.ts"), "--sarif"],
          },
        ],
      }),
    );
    const result = runBebop({ cwd: p.root });
    expect(result.ok).toBe(false);
    expect(result.findings.map((item) => item.finding.ruleId)).toEqual(["kind/complete"]);
    expect(result.xml).toContain('<finding tool="fitness" rule="kind/complete"');
    expect(result.xml).toContain('registered="true"');
    expect(result.xml).toContain("bun run new kind");

    p.write(RECIPE, "{}\n");
    expect(runBebop({ cwd: p.root }).ok).toBe(true);
  });
});

describe("fitness: this repository's kinds", () => {
  it("has every kind whole", () => {
    const findings = runFitness({ cwd: process.cwd() }).findings.filter(
      (finding) => finding.ruleId === "kind/complete",
    );
    expect(findings).toEqual([]);
  });
});
