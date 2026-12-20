// @vitest-environment node
// Proves section styles end to end with the real Style Dictionary: style files go in as JSON,
// the real command runs, and scoped blocks, an exit code and a rule id come out. Each rule is
// broken in turn and must name its style, its token and its file.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { runBebop } from "../../../devtools/bebop";
import { RULES } from "../../../devtools/renderforge";

const CLI = resolve("devtools/renderforge/cli.ts");
const HOOKS = pathToFileURL(resolve("devtools/renderforge/index.ts")).href;
const REGISTRY = resolve("devtools/rules/registry.json");
const OUT_CSS = "src/styles/section-styles.css";
const OUT_NAMES = "src/lib/coldlight/generated/section-styles.ts";
const TOKENS_CSS = "src/styles/tokens.css";
const LOUD = "tokens/section-styles/loud.json";
const QUIET = "tokens/section-styles/quiet.json";

const CONFIG = `import { sectionStyleNamesFormat, sectionStylesFormat, tierOf, validateTokens } from "${HOOKS}";
const transforms = ["attribute/cti", "name/kebab"];
const sectionStyles = {
  sectionStyles: "tokens/section-styles",
  categories: { shape: ["shape"], depth: ["depth"] },
};
export default {
  source: ["tokens/primitive/**/*.json", "tokens/semantic/**/*.json", "tokens/component/**/*.json"],
  log: { warnings: "error", verbosity: "default", errors: { brokenReferences: "throw" } },
  hooks: {
    preprocessors: { "renderforge/validate": validateTokens },
    formats: {
      "renderforge/section-styles": sectionStylesFormat,
      "renderforge/section-style-names": sectionStyleNamesFormat,
    },
  },
  preprocessors: ["renderforge/validate"],
  platforms: {
    "web-css": {
      prefix: "cl",
      transforms,
      buildPath: "src/styles/",
      files: [
        { destination: "tokens.css", format: "css/variables", filter: (token) => tierOf(token.filePath) !== "component", options: { outputReferences: true } },
        { destination: "section-styles.css", format: "renderforge/section-styles", options: sectionStyles },
      ],
    },
    "web-code": {
      prefix: "cl",
      transforms,
      buildPath: "src/lib/coldlight/generated/",
      files: [{ destination: "section-styles.ts", format: "renderforge/section-style-names", options: sectionStyles }],
    },
  },
};
`;

type Json = Record<string, unknown>;
type StyleFile = { style: string; set: Record<string, string> };

const TOKENS: Record<string, Json> = {
  "tokens/primitive/size.json": {
    radius: {
      $type: "dimension",
      none: { $value: "0rem" },
      sm: { $value: "0.25rem" },
      lg: { $value: "1rem" },
    },
    offset: { $type: "dimension", none: { $value: "0rem" }, far: { $value: "0.5rem" } },
    strength: { $type: "number", half: { $value: 0.5 } },
  },
  "tokens/semantic/style.json": {
    shape: {
      $type: "dimension",
      corner: { $value: "{radius.sm}" },
      // Built on `corner`: it must be computed again wherever `corner` is re-pointed.
      "corner-inner": { $value: "{shape.corner}" },
      line: { $value: "{radius.none}" },
    },
    depth: { $type: "dimension", offset: { $value: "{offset.none}" } },
  },
  "tokens/component/card.json": {
    card: { radius: { $type: "dimension", $value: "{shape.corner}" } },
  },
  [LOUD]: { style: "loud", set: { "shape.corner": "{radius.lg}", "depth.offset": "{offset.far}" } },
  [QUIET]: {
    style: "quiet",
    set: { "shape.line": "{radius.sm}", "depth.offset": "{offset.none}" },
  },
};

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

/** A throwaway project, driven through the real command. `change` edits the files first. */
function project(change: (files: Record<string, Json>) => void = () => {}) {
  const root = mkdtempSync(join(tmpdir(), "renderforge-sections-"));
  roots.push(root);
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  write("style-dictionary.config.mjs", CONFIG);
  const files = structuredClone(TOKENS);
  change(files);
  for (const [path, json] of Object.entries(files)) write(path, JSON.stringify(json));
  const cli = (...args: string[]) => {
    const run = spawnSync("node", [CLI, ...args], { cwd: root, encoding: "utf8" });
    return { status: run.status, out: run.stdout, err: run.stderr };
  };
  const read = (path: string) => readFileSync(join(root, path), "utf8");
  const sarif = () => {
    const parsed = JSON.parse(cli("check", "--sarif").out) as {
      runs: {
        results: {
          ruleId: string;
          message: { text: string };
          locations: { physicalLocation: { artifactLocation: { uri: string } } }[];
        }[];
      }[];
    };
    return (parsed.runs[0]?.results ?? []).map(
      (result) =>
        `${result.ruleId} ${result.locations[0]?.physicalLocation.artifactLocation.uri} ${result.message.text}`,
    );
  };
  return { root, write, cli, read, sarif };
}

const loud = (files: Record<string, Json>) => files[LOUD] as StyleFile;
const quiet = (files: Record<string, Json>) => files[QUIET] as StyleFile;

/** The declarations of one style's block, in the order written. */
function block(css: string, style: string): string[] {
  const match = new RegExp(
    ` {2}\\[data-cl-section-style="${style}"\\] \\{\\n([\\s\\S]*?)\\n {2}\\}`,
  ).exec(css);
  if (!match) throw new Error(`no block for ${style} in:\n${css}`);
  return (match[1] ?? "").split("\n").map((line) => line.trim());
}

describe("renderforge: section styles become scoped blocks", () => {
  it("writes one block per style, each choice a reference, in the component layer", () => {
    const p = project();
    const run = p.cli("build");
    expect(run.err).toBe("");
    expect(run.status).toBe(0);
    const css = p.read(OUT_CSS);
    expect(css.split("\n")[1]).toBe("@layer coldlight {");
    expect(css.trimEnd().endsWith("}")).toBe(true);
    expect(block(css, "loud")).toContain("--cl-shape-corner: var(--cl-radius-lg);");
    expect(block(css, "loud")).toContain("--cl-depth-offset: var(--cl-offset-far);");
    expect(block(css, "quiet")).toContain("--cl-shape-line: var(--cl-radius-sm);");
  });

  it("declares the same variables in every block and restores what a style leaves alone", () => {
    const p = project();
    p.cli("build");
    const css = p.read(OUT_CSS);
    const names = (style: string) => block(css, style).map((line) => line.split(":")[0]);
    expect(names("loud")).toEqual([
      "--cl-depth-offset",
      "--cl-shape-corner",
      "--cl-shape-corner-inner",
      "--cl-shape-line",
    ]);
    expect(names("quiet")).toEqual(names("loud"));
    // quiet does not set the corner, loud does: inside loud, a quiet block must put it back.
    expect(block(css, "quiet")).toContain("--cl-shape-corner: var(--cl-radius-sm);");
    expect(block(css, "loud")).toContain("--cl-shape-line: var(--cl-radius-none);");
    // What is restored is exactly what the root declares.
    expect(p.read(TOKENS_CSS)).toContain("--cl-shape-corner: var(--cl-radius-sm);");
  });

  it("declares again, inside each block, a token built on one a style re-points", () => {
    const p = project();
    p.cli("build");
    const css = p.read(OUT_CSS);
    // corner-inner is set by no style, but it is computed from corner, which loud re-points.
    for (const style of ["loud", "quiet"])
      expect(block(css, style)).toContain("--cl-shape-corner-inner: var(--cl-shape-corner);");
    // A token no style touches, directly or through another, is left to the root.
    expect(css.replaceAll("var(--cl-radius-", "")).not.toContain("--cl-radius-");
    expect(css).not.toContain("--cl-card-");
  });

  it("tells the resolver the style names, sorted", () => {
    const p = project();
    p.cli("build");
    const names = p.read(OUT_NAMES);
    expect(names).toContain('export const SECTION_STYLES = ["loud","quiet"] as const;');
    expect(names).toContain('export const SECTION_STYLE_ATTRIBUTE = "data-cl-section-style";');
  });

  it("writes the same bytes twice, and an empty layer when no style is authored", () => {
    const p = project();
    p.cli("build");
    const first = [p.read(OUT_CSS), p.read(OUT_NAMES)];
    p.cli("build");
    expect([p.read(OUT_CSS), p.read(OUT_NAMES)]).toEqual(first);

    const none = project((files) => {
      delete files[LOUD];
      delete files[QUIET];
    });
    expect(none.cli("build").status).toBe(0);
    expect(none.read(OUT_CSS)).toMatch(/@layer coldlight \{\n\}\n$/);
    expect(none.read(OUT_NAMES)).toContain("export const SECTION_STYLES = [] as const;");
  });

  it.each([
    ["a length", "1rem"],
    ["a bare number", "0"],
    ["a color", "oklch(0.5 0.1 20)"],
    ["a CSS variable", "var(--cl-radius-lg)"],
    ["a token that does not exist", "{radius.huge}"],
    ["a token of another type", "{strength.half}"],
    ["a component token", "{card.radius}"],
    ["the token it sets", "{shape.corner}"],
    ["a token built on the one it sets", "{shape.corner-inner}"],
  ])("RF400: %s as a section-style value fails with the style and token", (_label, value) => {
    const p = project((files) => {
      loud(files).set["shape.corner"] = value;
    });
    const run = p.cli("build");
    expect(run.status).toBe(1);
    expect(run.err).toContain("[RF400] section-style-value-is-reference");
    expect(run.err).toContain(`fix:   ${RULES.RF400.fix}`);
    expect(p.sarif()).toEqual([
      `RF400 ${LOUD} Token loud.set.shape.corner breaks section-style-value-is-reference.`,
    ]);
    expect(() => p.read(OUT_CSS)).toThrow();
  });

  it("RF400: two tokens of one style pointed at each other fail, both named", () => {
    const p = project((files) => {
      loud(files).set["shape.corner"] = "{shape.line}";
      loud(files).set["shape.line"] = "{shape.corner}";
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif().sort()).toEqual([
      `RF400 ${LOUD} Token loud.set.shape.corner breaks section-style-value-is-reference.`,
      `RF400 ${LOUD} Token loud.set.shape.line breaks section-style-value-is-reference.`,
    ]);
    expect(() => p.read(OUT_CSS)).toThrow();
  });

  it("lets one token of a style point at another the same style re-points, when nothing loops", () => {
    const p = project((files) => {
      loud(files).set["shape.line"] = "{shape.corner}";
    });
    expect(p.cli("build").status).toBe(0);
    const lines = block(p.read(OUT_CSS), "loud");
    expect(lines).toContain("--cl-shape-line: var(--cl-shape-corner);");
    expect(lines).toContain("--cl-shape-corner: var(--cl-radius-lg);");
  });

  it.each([
    ["a token that does not exist", "shape.missing", "loud.set.shape.missing"],
    ["a component token", "card.radius", "loud.set.card.radius"],
  ])("RF401: setting %s fails", (_label, target, path) => {
    const p = project((files) => {
      loud(files).set[target] = "{radius.lg}";
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toEqual([`RF401 ${LOUD} Token ${path} breaks section-style-shape.`]);
  });

  it.each([
    ["a name that is not the file's", { style: "noisy", set: {} }],
    ["no set", { style: "loud" }],
    ["a set that is a list", { style: "loud", set: ["{radius.lg}"] }],
    ["a value that is not text", { style: "loud", set: { "shape.corner": 4 } }],
  ])("RF401: a file with %s fails", (_label, contents) => {
    const p = project((files) => {
      files[LOUD] = contents as Json;
    });
    const run = p.cli("build");
    expect(run.status).toBe(1);
    expect(run.err).toContain("[RF401] section-style-shape");
    expect(p.sarif()).toEqual([`RF401 ${LOUD} Token loud breaks section-style-shape.`]);
  });

  it("RF401: a file that is not JSON fails", () => {
    const p = project();
    p.write(LOUD, "{ style: loud");
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toEqual([`RF401 ${LOUD} Token loud breaks section-style-shape.`]);
  });

  it("RF402: a style that sets nothing in a required category fails, naming the category", () => {
    const p = project((files) => {
      delete loud(files).set["depth.offset"];
    });
    const run = p.cli("build");
    expect(run.status).toBe(1);
    expect(run.err).toContain("[RF402] section-style-distinct");
    expect(p.sarif()).toEqual([`RF402 ${LOUD} Token loud.depth breaks section-style-distinct.`]);
  });

  it("RF402: two styles with the same values in a category fail, on the later style", () => {
    const p = project((files) => {
      quiet(files).set["depth.offset"] = "{offset.far}";
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toEqual([`RF402 ${QUIET} Token quiet.depth breaks section-style-distinct.`]);
  });

  it("RF402: a style that only spells out the default is the same as one that leaves it alone", () => {
    // loud sets the corner; quiet sets the line. Make quiet match loud's shape exactly.
    const p = project((files) => {
      quiet(files).set = { "shape.corner": "{radius.lg}", "depth.offset": "{offset.none}" };
      loud(files).set["shape.line"] = "{radius.none}";
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toEqual([`RF402 ${QUIET} Token quiet.shape breaks section-style-distinct.`]);
  });

  it("RF900: a hand edit to the generated block is caught by check", () => {
    const p = project();
    p.cli("build");
    p.write(OUT_CSS, p.read(OUT_CSS).replace("var(--cl-radius-lg)", "2rem"));
    expect(p.cli("check").status).toBe(1);
    expect(p.sarif()).toEqual([
      `RF900 ${OUT_CSS} ${OUT_CSS} differs from what the token build writes.`,
    ]);
  });
});

describe("renderforge section styles: through BeBop", () => {
  it("fails the run with the registry's remediation for a raw value in a style", () => {
    const p = project((files) => {
      loud(files).set["shape.corner"] = "1rem";
    });
    p.write(
      "bebop.config.json",
      JSON.stringify({
        registry: REGISTRY,
        log: "events.jsonl",
        sources: [
          { tool: "renderforge", format: "sarif", command: ["node", CLI, "check", "--sarif"] },
        ],
      }),
    );
    const result = runBebop({ cwd: p.root });
    expect(result.ok).toBe(false);
    expect(result.findings.map((found) => found.finding.ruleId)).toEqual(["RF400"]);
    expect(result.xml).toContain(`<location file="${LOUD}"`);
    expect(result.xml).toContain("A section style never holds a number or a color");
  });
});
