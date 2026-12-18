// @vitest-environment node
// Every import rule the lint config enforces must have a registry entry, and every registry
// entry must be enforced by something. A rule without a remediation, or a remediation without
// a rule, fails here.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { Registry } from "../../../devtools/bebop";
import { RULE_IDS } from "../../../devtools/fitness";
import { RULE_IDS as SCAFFOLD_RULE_IDS } from "../../../devtools/scaffold";

const TAG = /^\[bebop:([a-z0-9/-]+)\] /;

interface Options {
  paths?: Record<string, string>;
  patterns?: { message: string }[];
}
interface Rules {
  linter: { rules: { style: { noRestrictedImports: { options: Options } } } };
}
const biome = JSON.parse(readFileSync("biome.json", "utf8")) as Rules & { overrides: Rules[] };

const messages = [biome, ...biome.overrides].flatMap((block) => {
  const options = block.linter.rules.style.noRestrictedImports.options;
  return [...Object.values(options.paths ?? {}), ...(options.patterns ?? []).map((p) => p.message)];
});
const registry = Registry.assert(JSON.parse(readFileSync("devtools/rules/registry.json", "utf8")));

describe("governance: BeBop registry covers the enforced rules", () => {
  it("finds the import rules it is meant to check", () => {
    expect(messages.length).toBeGreaterThan(50);
  });

  it("tags every restricted-import message with a registry id", () => {
    expect(messages.filter((message) => !TAG.test(message))).toEqual([]);
  });

  it("has a registry entry for every tagged rule, and no entry nothing enforces", () => {
    const tagged = [...new Set(messages.map((message) => TAG.exec(message)?.[1]))].sort();
    const registered = registry.rules
      .filter((rule) => rule.source === "biome")
      .map((rule) => rule.id)
      .sort();
    expect(registered).toEqual(tagged);
  });

  it("has a registry entry for every fitness rule, and no entry the tool cannot report", () => {
    const registered = registry.rules
      .filter((rule) => rule.source === "fitness")
      .map((rule) => rule.id)
      .sort();
    expect(registered).toEqual([...RULE_IDS].sort());
  });

  it("has a registry entry for every scaffold rule", () => {
    const registered = registry.rules
      .filter((rule) => rule.source === "scaffold")
      .map((rule) => rule.id);
    expect(registered).toEqual([...SCAFFOLD_RULE_IDS]);
  });

  it("only names tools BeBop is configured to run", () => {
    const config = JSON.parse(readFileSync("bebop.config.json", "utf8")) as {
      sources: { tool: string }[];
    };
    const tools = config.sources.map((source) => source.tool).sort();
    expect([...new Set(registry.rules.map((rule) => rule.source))].sort()).toEqual(tools);
  });

  it("keeps rule ids unique per tool", () => {
    const ids = registry.rules.map((rule) => `${rule.source}|${rule.id}`);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("points every pattern reference at a file that exists", () => {
    for (const rule of registry.rules) {
      const file = rule.pattern.ref.split("#")[0] ?? "";
      expect(() => readFileSync(file, "utf8"), `${rule.id}: ${file}`).not.toThrow();
    }
  });
});
