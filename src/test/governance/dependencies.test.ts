// @vitest-environment node
// The dependency register: every listed package has an authored plan, every version is exact
// unless the platform writes it, and nothing marked for removal stays listed. Each rule is
// also broken on a made-up manifest below, so the test keeps failing when the rule is broken.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { DependencyPlan } from "../../../devtools/scaffold";

type Manifest = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};
type Problem = { rule: string; name: string; detail: string };

const PLANS = ["keep", "wrap", "replace", "remove"] as const;
/** A range rather than one version: `^`, `~`, `x` or `*` in a part, a comparison, or `||`. */
const RANGE = /^[\^~<>=*]|(^|[.\s-])[xX*](?=$|[.\s-])|\|\||\s-\s/;

const pkg = JSON.parse(readFileSync("package.json", "utf8")) as Manifest;
const plan = DependencyPlan.assert(JSON.parse(readFileSync("dependencies.plan.json", "utf8")));

const listed = (manifest: Manifest) => ({ ...manifest.dependencies, ...manifest.devDependencies });

/** Every way the manifest and the plan disagree. Empty means the register holds. */
function problems(manifest: Manifest, register: DependencyPlan): Problem[] {
  const found: Problem[] = [];
  const add = (rule: string, name: string, detail: string) => found.push({ rule, name, detail });
  const all = listed(manifest);
  for (const [name, version] of Object.entries(all)) {
    const entry = register.packages[name];
    if (!entry) add("planned", name, "listed in package.json with no entry in the plan file");
    else if (entry.plan === "remove")
      add("removed", name, "marked remove in the plan file and still listed in package.json");
    if (RANGE.test(version) && !(name in register.platformManaged))
      add("exact", name, `"${version}" is a range; pin the installed version`);
  }
  for (const [name, entry] of Object.entries(register.packages)) {
    if (!(PLANS as readonly string[]).includes(entry.plan))
      add("plan-word", name, `plan "${entry.plan}" is not one of ${PLANS.join(", ")}`);
    if (!(name in all) && entry.plan !== "remove")
      add("stale", name, "has a plan entry but is not listed; mark it remove or delete the entry");
  }
  for (const name of Object.keys(register.platformManaged))
    if (!(name in all)) add("stale", name, "is exempt as platform-managed but is not listed");
  return found;
}

describe("governance: the dependency register", () => {
  it("holds for this repository", () => {
    expect(problems(pkg, plan)).toEqual([]);
  });

  it("finds the packages it is meant to check", () => {
    expect(Object.keys(listed(pkg)).length).toBeGreaterThan(30);
    expect(Object.keys(plan.platformManaged).length).toBeGreaterThan(0);
  });

  it("keeps the generated register in step with the plan file", () => {
    const text = readFileSync(".ai/reference/dependencies.md", "utf8");
    for (const [name, entry] of Object.entries(plan.packages)) {
      const row = text.split("\n").find((line) => line.startsWith(`| \`${name}\` `));
      expect(row, name).toBeDefined();
      expect(row?.split("|").map((cell) => cell.trim())[8], name).toBe(entry.plan);
    }
  });
});

describe("governance: the dependency register fails when it should", () => {
  const register = (packages: Record<string, string>, platformManaged = {}): DependencyPlan => ({
    platformManaged,
    packages: Object.fromEntries(
      Object.entries(packages).map(([name, word]) => [
        name,
        { plan: word, where: "anywhere", reason: "test" },
      ]),
    ),
  });

  it("a listed package with no plan entry", () => {
    const manifest = { dependencies: { a: "1.0.0" }, devDependencies: { b: "2.0.0" } };
    expect(problems(manifest, register({ a: "keep" }))).toEqual([
      {
        rule: "planned",
        name: "b",
        detail: "listed in package.json with no entry in the plan file",
      },
    ]);
  });

  it.each([
    "^1.2.3",
    "~1.2.3",
    "1.x",
    "0.x",
    "1.2.x",
    "*",
    "x",
    ">=1.0.0",
    "<2",
    "1 || 2",
    "1.0.0 - 2.0.0",
  ])("a range, %s, for a package that is not platform-managed", (version) => {
    const manifest = { dependencies: { a: version } };
    expect(problems(manifest, register({ a: "keep" })).map((item) => item.rule)).toEqual(["exact"]);
  });

  it("accepts exact versions, prereleases included, and a range the platform manages", () => {
    const manifest = {
      dependencies: { a: "1.2.3", b: "7.0.0-dev.20260707.2", c: "3.0.260603-beta" },
      devDependencies: { d: "^4.0.0" },
    };
    const words = { a: "keep", b: "keep", c: "keep", d: "keep" };
    expect(problems(manifest, register(words, { d: "the platform writes it" }))).toEqual([]);
  });

  it("a package marked remove that is still listed", () => {
    const manifest = { devDependencies: { a: "1.0.0" } };
    expect(problems(manifest, register({ a: "remove" }))).toEqual([
      {
        rule: "removed",
        name: "a",
        detail: "marked remove in the plan file and still listed in package.json",
      },
    ]);
    // Once it is gone from the manifest, the entry may stay as the record of why.
    expect(problems({}, register({ a: "remove" }))).toEqual([]);
  });

  it("a plan word that is not allowed, and entries for packages that are not listed", () => {
    const manifest = { dependencies: { a: "1.0.0" } };
    expect(
      problems(manifest, register({ a: "maybe", gone: "keep" }, { old: "was platform" })).map(
        (item) => `${item.rule} ${item.name}`,
      ),
    ).toEqual(["plan-word a", "stale gone", "stale old"]);
  });

  it("the real plan file breaks when a real package loses its entry or its pin", () => {
    const { motion: _motion, ...rest } = plan.packages;
    expect(problems(pkg, { ...plan, packages: rest }).map((item) => item.name)).toEqual(["motion"]);
    const loose = { ...pkg, dependencies: { ...pkg.dependencies, motion: "^15.0.3" } };
    expect(problems(loose, plan).map((item) => `${item.rule} ${item.name}`)).toEqual([
      "exact motion",
    ]);
    const name = "motion";
    const motion = plan.packages[name];
    if (!motion) throw new Error("motion has no plan entry");
    const removed = { ...plan.packages, [name]: { ...motion, plan: "remove" } };
    expect(problems(pkg, { ...plan, packages: removed }).map((item) => item.rule)).toEqual([
      "removed",
    ]);
  });
});
