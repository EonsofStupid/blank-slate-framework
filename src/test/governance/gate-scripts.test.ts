// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { describe, expect, it } from "vitest";

type Pkg = {
  scripts?: Record<string, string> & { typecheck?: string };
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  engines?: Record<string, string> & { node?: string; bun?: string };
};
type Missing = { script: string; binary: string; why: string };

const WORKFLOW = ".github/workflows/gate.yml";
const pkg = JSON.parse(readFileSync("package.json", "utf8")) as Pkg;
const rules = readFileSync("AGENTS.md", "utf8");
const bebop = JSON.parse(readFileSync("bebop.config.json", "utf8")) as {
  sources: { tool: string; command: string[] }[];
};

/** The scripts the root rules call the gate, plus the build. */
function gateScripts(text: string): string[] {
  const line = text.split("\n").find((entry) => entry.includes("Gate for every change"));
  const names = [...(line ?? "").matchAll(/`bun run ([\w:-]+)`/g)].map((match) => match[1] ?? "");
  return [...names, "build"];
}

/** Binaries the declared dependencies install, read from each package's own `bin` field. */
function providedBy(names: string[], root = "node_modules"): Set<string> {
  const bins = new Set<string>();
  for (const name of names) {
    const file = `${root}/${name}/package.json`;
    if (!existsSync(file)) continue;
    const { bin } = JSON.parse(readFileSync(file, "utf8")) as {
      bin?: string | Record<string, string>;
    };
    if (typeof bin === "string") bins.add(basename(name));
    else for (const key of Object.keys(bin ?? {})) bins.add(key);
  }
  return bins;
}

/** Every binary a script starts, following `bun run <script>` into the script it names. */
function unprovided(input: Pkg, gate: string[], bins: Set<string>): Missing[] {
  const scripts = input.scripts ?? {};
  const runtimes = new Set(Object.keys(input.engines ?? {}));
  const missing: Missing[] = [];
  const seen = new Set<string>();

  const visit = (name: string): void => {
    if (seen.has(name)) return;
    seen.add(name);
    const source = scripts[name];
    if (source === undefined) {
      missing.push({ script: name, binary: "", why: "no such script in package.json" });
      return;
    }
    for (const command of source.split(/&&|\|\||;|\|/)) {
      const words = command
        .trim()
        .split(/\s+/)
        .filter((word) => !/^\w+=/.test(word));
      let first = basename(words[0] ?? "");
      if (first === "") continue;
      // `bunx tool`, `npx tool` and `bun x tool` start a binary, downloading it when nothing provides it.
      const args = words.slice(1).filter((word) => !word.startsWith("-"));
      if (first === "bunx" || first === "npx") first = basename(args[0] ?? first);
      else if (first === "bun" || first === "node") {
        if (!runtimes.has(first)) {
          missing.push({ script: name, binary: first, why: "runtime not named in engines" });
        }
        if (first !== "bun") continue;
        if (args[0] === "run" && args[1] !== undefined) visit(args[1]);
        // `bun x tool`, and `bun --bun tool`, which starts a binary rather than a file.
        const started = args[0] === "x" ? args[1] : args[0];
        const isBinary = args[0] === "x" || (words[1] === "--bun" && !/[./]/.test(started ?? "."));
        if (!isBinary || started === undefined) continue;
        first = basename(started);
      }
      if (!bins.has(first)) {
        missing.push({ script: name, binary: first, why: "no declared dependency provides it" });
      }
    }
  };

  for (const name of gate) visit(name);
  return missing;
}

function atLeast(version: string, range: string): boolean {
  const parts = (text: string) => (text.match(/\d+/g) ?? []).map(Number);
  const [have, want] = [parts(version), parts(range)];
  for (let index = 0; index < 3; index += 1) {
    const [a, b] = [have[index] ?? 0, want[index] ?? 0];
    if (a !== b) return a > b;
  }
  return true;
}

const declared = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
const bins = providedBy(declared);
const gate = gateScripts(rules);

describe("governance: the gate runs from declared dependencies", () => {
  it("reads the gate from the root rules", () => {
    expect(gate).toEqual(["check", "lint:ci", "typecheck", "test", "bebop", "build"]);
  });

  it("names only binaries a declared dependency or engines provides", () => {
    expect(unprovided(pkg, gate, bins)).toEqual([]);
  });

  it("pins the type checker as a dependency that provides tsgo", () => {
    expect(pkg.devDependencies?.["@typescript/native-preview"]).toMatch(/^\d/);
    expect(providedBy(["@typescript/native-preview"])).toContain("tsgo");
    expect(pkg.scripts?.typecheck).toBe("tsgo --noEmit");
  });

  it("starts BeBop's tools from declared dependencies or engines too", () => {
    const runtimes = Object.keys(pkg.engines ?? {});
    const loose = bebop.sources
      .map((source) => basename(source.command[0] ?? ""))
      .filter((binary) => !bins.has(binary) && !runtimes.includes(binary));
    expect(loose).toEqual([]);
  });

  it("declares the runtimes: node new enough to run TypeScript files, and bun", () => {
    expect(pkg.engines?.node).toBe(">=22.18.0");
    expect(pkg.engines?.bun).toBe(">=1.2.0");
  });

  describe("fails when it should", () => {
    const have = new Set(["biome", "vitest"]);

    it("a binary no dependency provides", () => {
      const broken = { scripts: { typecheck: "tsgo --noEmit" }, engines: { bun: "*" } };
      expect(unprovided(broken, ["typecheck"], have)).toEqual([
        { script: "typecheck", binary: "tsgo", why: "no declared dependency provides it" },
      ]);
    });

    it("a binary reached through bun run, after && and behind an env assignment", () => {
      const broken = {
        scripts: { test: "vitest run && bun run extra", extra: "CI=1 eslint ." },
        engines: { bun: "*" },
      };
      expect(unprovided(broken, ["test"], have)).toEqual([
        { script: "extra", binary: "eslint", why: "no declared dependency provides it" },
      ]);
    });

    it("a binary started through bun x, bunx, npx, bun --bun or after a pipe", () => {
      const broken = {
        scripts: {
          a: "bun x tsgo --noEmit",
          b: "bunx eslint .",
          c: "npx --yes prettier .",
          d: "bun --bun rollup -c",
          e: "biome ci . | tee out.log",
          f: "bun --bun vitest run && bun x biome ci . && bun tool.ts",
        },
        engines: { bun: "*" },
      };
      const why = "no declared dependency provides it";
      expect(unprovided(broken, ["a", "b", "c", "d", "e", "f"], have)).toEqual([
        { script: "a", binary: "tsgo", why },
        { script: "b", binary: "eslint", why },
        { script: "c", binary: "prettier", why },
        { script: "d", binary: "rollup", why },
        { script: "e", binary: "tee", why },
      ]);
    });

    it("a runtime engines does not name", () => {
      const broken = { scripts: { bebop: "node tool.ts" }, engines: { bun: "*" } };
      expect(unprovided(broken, ["bebop"], have)).toEqual([
        { script: "bebop", binary: "node", why: "runtime not named in engines" },
      ]);
    });

    it("a gate script that does not exist", () => {
      expect(unprovided({ scripts: {} }, ["lint:ci"], have)).toEqual([
        { script: "lint:ci", binary: "", why: "no such script in package.json" },
      ]);
    });

    it("binaries are read from each package's own bin field; a package without one adds none", () => {
      expect(providedBy(["@typescript/native-preview", "vitest", "react"])).toEqual(
        new Set(["tsgo", "vitest"]),
      );
    });
  });
});

describe("governance: the GitHub workflow runs the gate and never commits", () => {
  const text = readFileSync(WORKFLOW, "utf8");
  const code = text
    .split("\n")
    .filter((line) => !line.trim().startsWith("#"))
    .join("\n");

  it("runs on push and on pull request", () => {
    expect(code).toMatch(/^on:\n {2}push:\n {2}pull_request:\n/m);
  });

  it("has read-only permissions and keeps no credentials", () => {
    expect(code).toMatch(/^permissions:\n {2}contents: read\n/m);
    expect(code.match(/permissions:/g)).toHaveLength(1);
    expect(code).not.toMatch(/:\s*write\b/);
    expect(code).toContain("persist-credentials: false");
    expect(code).not.toMatch(/secrets\.|GITHUB_TOKEN/);
  });

  it("never commits, pushes or opens a pull request", () => {
    expect(code).not.toMatch(/git\s+(add|commit|push|tag)\b/);
    expect(code).not.toMatch(/create-pull-request|git-auto-commit|gh\s+pr\b/);
  });

  it("installs from the lockfile and runs every gate script, then the build, in order", () => {
    const runs = [...code.matchAll(/^\s*- run: (.+)$/gm)].map((match) => match[1]);
    expect(runs).toEqual([
      "bun install --frozen-lockfile",
      ...gate.map((name) => `bun run ${name}`),
    ]);
  });

  it("has no step or job that can be skipped or allowed to fail", () => {
    expect(code).not.toMatch(/^\s*(- )?if:/m);
    expect(code).not.toMatch(/continue-on-error/);
    expect("      - run: bun run test\n        if: false").toMatch(/^\s*(- )?if:/m);
  });

  it("fails when the gate or the build rewrote a tracked file", () => {
    expect(code).toContain('if [ -n "$(git status --porcelain)" ]; then');
    expect(code).toMatch(/git status --porcelain\n\s+exit 1/);
  });

  it("installs runtimes that satisfy engines", () => {
    const node = code.match(/node-version: "([\d.]+)"/)?.[1] ?? "";
    const bun = code.match(/bun-version: "([\d.]+)"/)?.[1] ?? "";
    expect(node).toMatch(/^\d+\.\d+\.\d+$/);
    expect(bun).toMatch(/^\d+\.\d+\.\d+$/);
    expect(atLeast(node, pkg.engines?.node ?? "999")).toBe(true);
    expect(atLeast(bun, pkg.engines?.bun ?? "999")).toBe(true);
    expect(atLeast("22.17.9", ">=22.18.0")).toBe(false);
  });
});
