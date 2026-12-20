// @vitest-environment node
// Proves the token pipeline end to end with the real Style Dictionary: token JSON goes in, the
// real command runs, and generated files, an exit code and a rule id come out. The last tests
// run the same chain through BeBop and on this repository's own tokens.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { runBebop } from "../../../devtools/bebop";
import { findViolations, RULE_IDS, RULES, validateTokens } from "../../../devtools/renderforge";

const CLI = resolve("devtools/renderforge/cli.ts");
const HOOKS = pathToFileURL(resolve("devtools/renderforge/index.ts")).href;
const REGISTRY = resolve("devtools/rules/registry.json");
const P = "tokens/primitive/color.json";
const S = "tokens/semantic/surface.json";
const CSS = "src/styles/tokens.css";
const NAMES = "src/lib/coldlight/generated/token-names.ts";
const MANIFEST = "src/lib/coldlight/generated/manifest.json";

describe("renderforge: the validate preprocessor", () => {
  it("returns a valid dictionary unchanged", () => {
    const dictionary = {
      color: { $type: "color", gray: { 50: { $value: "oklch(1 0 0)", filePath: P } } },
      surface: { $type: "color", page: { $value: "{color.gray.50}", filePath: S } },
    };
    expect(validateTokens(dictionary)).toBe(dictionary);
  });

  it("RF001: a primitive that references another token fails", () => {
    const dictionary = { color: { $type: "color", a: { $value: "{color.b}", filePath: P } } };
    expect(() => validateTokens(dictionary)).toThrow(/RF001/);
  });

  it("RF002: a semantic token with a raw value fails", () => {
    const dictionary = {
      surface: { $type: "color", page: { $value: "oklch(1 0 0)", filePath: S } },
    };
    expect(() => validateTokens(dictionary)).toThrow(/RF002/);
  });

  it("RF003: a token with no type fails", () => {
    const dictionary = { color: { a: { $value: "oklch(1 0 0)", filePath: P } } };
    expect(() => validateTokens(dictionary)).toThrow(/RF003/);
  });

  it("RF004: an uppercase or underscored segment fails", () => {
    const dictionary = {
      Color_Main: { $type: "color", a: { $value: "oklch(1 0 0)", filePath: P } },
    };
    expect(() => validateTokens(dictionary)).toThrow(/RF004/);
  });

  it("RF006: a component token with a raw value fails, whatever the value", () => {
    const C = "tokens/component/button.json";
    for (const value of ["#ff0000", "12px", "oklch(0.5 0.1 20)"]) {
      const dictionary = { button: { $type: "color", background: { $value: value, filePath: C } } };
      expect(findViolations(dictionary)).toEqual([
        { rule: "RF006", path: "button.background", file: C },
      ]);
    }
    const fine = {
      button: { $type: "color", background: { $value: "{accent.base}", filePath: C } },
    };
    expect(findViolations(fine)).toEqual([]);
  });

  it("reports every violation in one error, each with its token and file", () => {
    const dictionary = {
      color: { a: { $value: "{color.b}", filePath: P } },
      surface: { $type: "color", page: { $value: "oklch(1 0 0)", filePath: S } },
    };
    expect(() => validateTokens(dictionary)).toThrow(/found 3 token violation/);
    expect(findViolations(dictionary)).toEqual([
      { rule: "RF001", path: "color.a", file: P },
      { rule: "RF003", path: "color.a", file: P },
      { rule: "RF002", path: "surface.page", file: S },
    ]);
  });
});

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const CONFIG = `import { manifestFormat, tokenNamesFormat, validateTokens } from "${HOOKS}";
export default {
  source: ["tokens/primitive/**/*.json", "tokens/semantic/**/*.json", "tokens/component/**/*.json"],
  log: { warnings: "error", verbosity: "default", errors: { brokenReferences: "throw" } },
  hooks: {
    preprocessors: { "renderforge/validate": validateTokens },
    formats: { "renderforge/manifest": manifestFormat, "renderforge/token-names": tokenNamesFormat },
  },
  preprocessors: ["renderforge/validate"],
  platforms: {
    "web-css": {
      transforms: ["attribute/cti", "name/kebab", "time/seconds"],
      buildPath: "src/styles/",
      files: [{ destination: "tokens.css", format: "css/variables", options: { outputReferences: true } }],
    },
    "web-code": {
      transforms: ["attribute/cti", "name/kebab", "time/seconds"],
      buildPath: "src/lib/coldlight/generated/",
      files: [
        { destination: "token-names.ts", format: "renderforge/token-names" },
        { destination: "manifest.json", format: "renderforge/manifest" },
      ],
    },
  },
};
`;

const TOKENS: Record<string, unknown> = {
  [P]: {
    color: {
      $type: "color",
      ink: { $value: "oklch(0.17 0 0)" },
      paper: { $value: "oklch(0.98 0 0)" },
    },
  },
  [S]: { surface: { $type: "color", page: { $value: "{color.paper}" } } },
};

/** A throwaway project with its own tokens, driven through the real command. */
function project(tokens: Record<string, unknown> = TOKENS) {
  const root = mkdtempSync(join(tmpdir(), "renderforge-test-"));
  roots.push(root);
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  write("style-dictionary.config.mjs", CONFIG);
  for (const [path, json] of Object.entries(tokens)) write(path, JSON.stringify(json));
  const cli = (...args: string[]) => {
    const run = spawnSync("node", [CLI, ...args], { cwd: root, encoding: "utf8" });
    return { status: run.status, out: run.stdout, err: run.stderr };
  };
  const read = (path: string) => readFileSync(join(root, path), "utf8");
  const sarifRules = () => {
    const run = cli("check", "--sarif");
    const sarif = JSON.parse(run.out) as {
      runs: {
        results: {
          ruleId: string;
          locations: { physicalLocation: { artifactLocation: { uri: string } } }[];
        }[];
      }[];
    };
    return (sarif.runs[0]?.results ?? []).map(
      (result) => `${result.ruleId} ${result.locations[0]?.physicalLocation.artifactLocation.uri}`,
    );
  };
  return { root, write, cli, read, sarifRules };
}

describe("renderforge: build", () => {
  it("writes the stylesheet, the names and the manifest from the token files", () => {
    const p = project();
    const run = p.cli("build");
    expect(run.err).toBe("");
    expect(run.status).toBe(0);
    expect(run.out).toContain("RenderForge wrote 3 files.");

    const css = p.read(CSS);
    expect(css).toContain("--color-ink: oklch(0.17 0 0);");
    expect(css).toContain("--color-paper: oklch(0.98 0 0);");
    expect(css).toContain("--surface-page: var(--color-paper);");

    const names = p.read(NAMES);
    expect(names).toContain('| "surface-page"');
    expect(names).toContain("export function token(name: TokenName): string");

    const manifest = JSON.parse(p.read(MANIFEST)) as {
      count: number;
      tokens: { name: string; tier: string; type: string; references: string[] }[];
    };
    expect(manifest.count).toBe(3);
    expect(manifest.tokens.find((token) => token.name === "surface-page")).toMatchObject({
      tier: "semantic",
      type: "color",
      references: ["{color.paper}"],
    });
    expect(manifest.tokens.find((token) => token.name === "color-ink")?.tier).toBe("primitive");
  });

  it("writes the same bytes twice from the same tokens", () => {
    const p = project();
    p.cli("build");
    const first = [CSS, NAMES, MANIFEST].map(p.read);
    p.cli("build");
    expect([CSS, NAMES, MANIFEST].map(p.read)).toEqual(first);
  });

  it("fails with RF002, the token, the file and the fix when a semantic token holds a raw value", () => {
    const p = project({
      ...TOKENS,
      [S]: { surface: { $type: "color", page: { $value: "oklch(1 0 0)" } } },
    });
    const run = p.cli("build");
    expect(run.status).toBe(1);
    expect(run.err).toContain("[RF002] semantic-must-reference");
    expect(run.err).toContain("token: surface.page");
    expect(run.err).toContain(`file:  ${S}`);
    expect(run.err).toContain(RULES.RF002.fix);
  });

  it("fails when a reference points at a token that does not exist", () => {
    const p = project({
      ...TOKENS,
      [S]: { surface: { $type: "color", page: { $value: "{color.missing}" } } },
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarifRules()).toEqual(["RF100 tokens"]);
  });

  it("fails when two files give the same token different values", () => {
    const p = project({
      ...TOKENS,
      "tokens/primitive/extra.json": {
        color: { $type: "color", ink: { $value: "oklch(0.25 0 0)" } },
      },
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarifRules()).toEqual(["RF100 tokens"]);
  });
});

describe("renderforge: check", () => {
  it("passes on fresh output and fails with RF900 once a generated file is edited by hand", () => {
    const p = project();
    p.cli("build");
    const fresh = p.cli("check");
    expect(fresh.status).toBe(0);
    expect(fresh.out).toContain("Generated files are fresh (3 checked).");
    expect(p.sarifRules()).toEqual([]);

    p.write(CSS, `${p.read(CSS)}\n:root { --hand: red; }\n`);
    const stale = p.cli("check");
    expect(stale.status).toBe(1);
    expect(stale.err).toContain("[RF900] generated-tokens-fresh");
    expect(stale.err).toContain(CSS);
    expect(p.sarifRules()).toEqual([`RF900 ${CSS}`]);
  });

  it("fails with RF900 when a token changed and the output was not rebuilt", () => {
    const p = project();
    p.cli("build");
    p.write(
      P,
      JSON.stringify({
        color: {
          $type: "color",
          ink: { $value: "oklch(0 0 0)" },
          paper: { $value: "oklch(0.98 0 0)" },
        },
      }),
    );
    expect(p.sarifRules()).toEqual([`RF900 ${CSS}`]);
    expect(p.cli("build").status).toBe(0);
    expect(p.read(CSS)).toContain("--color-ink: oklch(0 0 0);");
    expect(p.sarifRules()).toEqual([]);
  });

  it("names every broken token rule with its file, and never writes into the project", () => {
    const p = project({
      [P]: {
        color: {
          $type: "color",
          ink: { $value: "{color.paper}" },
          paper: { $value: "oklch(1 0 0)" },
        },
      },
      [S]: {
        surface: { page: { $value: "oklch(1 0 0)" } },
        Bad_Name: { $type: "color", a: { $value: "{color.paper}" } },
      },
    });
    expect(p.sarifRules().sort()).toEqual(
      [`RF001 ${P}`, `RF002 ${S}`, `RF003 ${S}`, `RF004 ${S}`].sort(),
    );
    expect(() => p.read(CSS)).toThrow();
  });

  it("is a failed command, not a pass, when the config is missing", () => {
    const p = project();
    const run = p.cli("check", "--sarif", "--config", "nowhere.mjs");
    expect(run.status).toBe(1);
    expect(run.out).toBe("");
  });
});

describe("renderforge: through BeBop", () => {
  const bebop = (root: string) => {
    writeFileSync(
      join(root, "bebop.config.json"),
      JSON.stringify({
        registry: REGISTRY,
        log: "log/events.jsonl",
        sources: [
          { tool: "renderforge", format: "sarif", command: ["node", CLI, "check", "--sarif"] },
        ],
      }),
    );
    return () => runBebop({ cwd: root });
  };

  it("fails the run with the registry's remediation for a stale file, then passes after a rebuild", () => {
    const p = project();
    p.cli("build");
    const run = bebop(p.root);
    expect(run().ok).toBe(true);

    p.write(CSS, "/* edited by hand */\n");
    const result = run();
    expect(result.ok).toBe(false);
    expect(result.failures).toEqual([]);
    expect(result.findings.map((item) => item.finding.ruleId)).toEqual(["RF900"]);
    expect(result.xml).toContain('<finding tool="renderforge" rule="RF900"');
    expect(result.xml).toContain('registered="true"');
    expect(result.xml).toContain(`<location file="${CSS}"`);
    expect(result.xml).toContain("bun run tokens:build");

    p.cli("build");
    expect(run().ok).toBe(true);
  });

  it("fails the run for an invalid token and is a tool failure when the config is gone", () => {
    const p = project({
      ...TOKENS,
      [S]: { surface: { $type: "color", page: { $value: "oklch(1 0 0)" } } },
    });
    const run = bebop(p.root);
    const result = run();
    expect(result.ok).toBe(false);
    expect(result.findings.map((item) => item.finding.ruleId)).toEqual(["RF002"]);
    expect(result.xml).toContain(`<location file="${S}"`);

    rmSync(join(p.root, "style-dictionary.config.mjs"));
    const broken = run();
    expect(broken.ok).toBe(false);
    expect(broken.failures.map((failure) => failure.tool)).toEqual(["renderforge"]);
  });
});

describe("renderforge: this repository", () => {
  const registry = JSON.parse(readFileSync(REGISTRY, "utf8")) as {
    rules: { id: string; source: string; remediation: string }[];
  };

  it("has a registry entry for every rule, with the same fix the tool prints", () => {
    const registered = registry.rules.filter((rule) => rule.source === "renderforge");
    expect(registered.map((rule) => rule.id).sort()).toEqual([...RULE_IDS].sort());
    for (const rule of registered)
      expect(rule.remediation, rule.id).toBe(RULES[rule.id as keyof typeof RULES].fix);
  });

  it("has committed output that equals a fresh build of its tokens", () => {
    const run = spawnSync("node", [CLI, "check"], { encoding: "utf8" });
    expect(run.stderr).toBe("");
    expect(run.stdout).toContain("Generated files are fresh (10 checked).");
    expect(run.status).toBe(0);
  });

  it("carries each primitive value from the token JSON into the stylesheet", () => {
    const css = readFileSync(CSS, "utf8");
    const colors = JSON.parse(readFileSync(P, "utf8")) as {
      color: Record<string, { $value: string } | string>;
    };
    const seen: string[] = [];
    for (const [name, token] of Object.entries(colors.color)) {
      if (typeof token === "string") continue;
      expect(css).toContain(`--cl-color-${name}: ${token.$value};`);
      seen.push(name);
    }
    expect(seen.length).toBeGreaterThan(0);
  });
});
