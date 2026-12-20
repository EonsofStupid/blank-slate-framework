// @vitest-environment node
// Proves the chroma scale and the recipes end to end with the real Style Dictionary: a hue and
// a recipe go in as JSON, the real command runs, and colors, component rules, an exit code and
// a rule id come out. Each rule is broken in turn and must name its token and file.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { css, groundRamp, onAccentStep, RECIPE, ramp } from "@/lib/coldlight/color/chroma";
import { runBebop } from "../../../devtools/bebop";
import {
  FUNCTIONS,
  KEYWORDS,
  LAYOUT_FUNCTIONS,
  LAYOUT_KEYWORDS,
} from "../../../devtools/renderforge";

const CLI = resolve("devtools/renderforge/cli.ts");
const HOOKS = pathToFileURL(resolve("devtools/renderforge/index.ts")).href;
const MATHS = pathToFileURL(resolve("src/lib/coldlight/color/chroma.ts")).href;
const REGISTRY = resolve("devtools/rules/registry.json");
const SCALE = "tokens/scale/chroma.json";
const CARD = "tokens/component/card.json";
const RECIPE_FILE = "tokens/recipes/card.json";
const TOKENS_CSS = "src/styles/tokens.css";
const RULES_CSS = "src/styles/components.css";
const HUES = "src/lib/coldlight/generated/hues.ts";
const RECIPES = "src/lib/coldlight/generated/recipes.ts";

const config = (maths = "chroma") => `import * as chroma from "${MATHS}";
import { chromaScale, componentRulesFormat, recipesFormat, tierOf, validateTokens } from "${HOOKS}";
const failing = { ...chroma, checkPaletteContrast: (name) => ({ name, ratio: 2 }) };
const scale = chromaScale(${maths});
const transforms = ["attribute/cti", "name/kebab"];
const recipes = { recipes: "tokens/recipes" };
export default {
  source: ["tokens/scale/**/*.json", "tokens/primitive/**/*.json", "tokens/semantic/**/*.json", "tokens/component/**/*.json"],
  log: { warnings: "error", verbosity: "default", errors: { brokenReferences: "throw" } },
  hooks: {
    parsers: { "renderforge/chroma-scale": scale.parser },
    preprocessors: { "renderforge/validate": validateTokens },
    formats: {
      "renderforge/hues": scale.huesFormat,
      "renderforge/recipes": recipesFormat,
      "renderforge/component-rules": componentRulesFormat,
    },
  },
  parsers: ["renderforge/chroma-scale"],
  preprocessors: ["renderforge/validate"],
  platforms: {
    "web-css": {
      prefix: "cl",
      transforms,
      buildPath: "src/styles/",
      files: [
        { destination: "tokens.css", format: "css/variables", filter: (token) => tierOf(token.filePath) !== "component", options: { outputReferences: true } },
        { destination: "components.css", format: "renderforge/component-rules", options: recipes },
      ],
    },
    "web-code": {
      prefix: "cl",
      transforms,
      buildPath: "src/lib/coldlight/generated/",
      files: [
        { destination: "hues.ts", format: "renderforge/hues" },
        { destination: "recipes.ts", format: "renderforge/recipes", options: recipes },
      ],
    },
  },
};
`;

const LIME = { hue: 120, maxChroma: 0.2 };
const INK = { hue: 250, maxChroma: 0.02, lightness: "neutral", chroma: "flat" } as const;

const TOKENS: Record<string, unknown> = {
  [SCALE]: { $chromaScale: { hues: { lime: LIME, ink: INK }, defaultGround: "ink" } },
  "tokens/primitive/size.json": {
    size: { $type: "dimension", gap: { $value: "1rem" } },
    strength: { $type: "number", half: { $value: 0.5 } },
  },
  "tokens/semantic/accent.json": {
    accent: { $type: "color", base: { $value: "{palette.lime.accent.base}" } },
  },
  [CARD]: {
    card: {
      background: { $type: "color", $value: "{accent.base}" },
      quiet: { $type: "color", $value: "{ground.ink.50}" },
      padding: { $type: "dimension", $value: "{size.gap}" },
      strength: { $type: "number", $value: "{strength.half}" },
      "badge-color": { $type: "color", $value: "{card.quiet}" },
    },
  },
  [RECIPE_FILE]: {
    component: "card",
    presets: { loud: { tone: "loud" } },
    bindable: ["card.badge-color"],
    parts: {
      root: {
        base: { "background-color": "{card.quiet}", padding: "{card.padding}", cursor: "pointer" },
        states: { hovered: { "background-color": "mix({card.background}, {card.strength})" } },
        variants: {
          tone: {
            loud: {
              base: { "background-color": "{card.background}" },
              states: { pressed: { "backdrop-filter": "blur({card.padding})" } },
            },
          },
        },
      },
      badge: { base: { color: "{card.badge-color}" } },
      menu: { detached: true, base: { "box-shadow": "glow({card.background}, {card.padding})" } },
    },
  },
};

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

type Json = Record<string, unknown>;
const clone = <T>(value: T): T => structuredClone(value);

/** A throwaway project, driven through the real command. `change` edits the files first. */
function project(change: (files: Record<string, Json>) => void = () => {}, maths?: string) {
  const root = mkdtempSync(join(tmpdir(), "renderforge-recipes-"));
  roots.push(root);
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  write("style-dictionary.config.mjs", config(maths));
  const files = clone(TOKENS) as Record<string, Json>;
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

/** The recipe file of a throwaway project, typed loosely enough to edit. */
const recipeOf = (files: Record<string, Json>) =>
  files[RECIPE_FILE] as {
    component: string;
    presets: Record<string, Record<string, string>>;
    bindable: string[];
    parts: { root?: Part; badge?: Part } & Record<string, Part>;
  };
type Part = { base: { color?: string } & Record<string, string> };
const rootOf = (files: Record<string, Json>) => recipeOf(files).parts.root as Part;

describe("renderforge: the chroma scale", () => {
  it("writes every step of every hue exactly as the color module computes it", () => {
    const p = project();
    expect(p.cli("build").status).toBe(0);
    const out = p.read(TOKENS_CSS);
    for (const [name, spec] of Object.entries({ lime: LIME, ink: INK })) {
      const steps = ramp(spec);
      for (const [step, value] of Object.entries(steps))
        expect(out).toContain(`--cl-color-${name}-${step}: ${css(value)};`);
      for (const [step, value] of Object.entries(groundRamp({ hue: spec.hue })))
        expect(out).toContain(`--cl-ground-${name}-${step}: ${css(value)};`);
      expect(out).toContain(
        `--cl-palette-${name}-accent-base: var(--cl-color-${name}-${RECIPE["accent.base"]});`,
      );
      expect(out).toContain(
        `--cl-palette-${name}-text-on-accent: var(--cl-color-${name}-${onAccentStep(steps)});`,
      );
    }
  });

  it("writes the registry sorted by name and a ring with one stop per chromatic hue", () => {
    const p = project();
    p.cli("build");
    const hues = p.read(HUES);
    expect(hues.indexOf('"ink"')).toBeLessThan(hues.indexOf('"lime"'));
    expect(hues).toContain('"lightness": "neutral"');
    expect(hues).toContain('export const DEFAULT_GROUND = "ink";');
    // ink is on other curves, so the ring holds lime alone: once at its angle, once at 360.
    const lime = css(ramp(LIME)[500]);
    expect(p.read(TOKENS_CSS)).toContain(
      `--cl-wheel-ring: conic-gradient(from 90deg, ${lime} 120deg, ${lime} 360deg);`,
    );
  });

  it("RF005: a primitive color that is not OKLCH fails, with its token and file", () => {
    const p = project((files) => {
      files["tokens/primitive/color.json"] = { color: { $type: "color", red: { $value: "#f00" } } };
    });
    const run = p.cli("build");
    expect(run.status).toBe(1);
    expect(run.err).toContain("[RF005] primitive-color-oklch");
    expect(run.err).toContain("token: color.red");
    expect(p.sarif()).toEqual([
      "RF005 tokens/primitive/color.json Token color.red breaks primitive-color-oklch.",
    ]);
  });

  it("RF200: a palette the color module calls illegible fails the build", () => {
    const p = project(() => {}, "failing");
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif().sort()).toEqual([
      `RF200 ${SCALE} Token palette.ink breaks palette-contrast-holds.`,
      `RF200 ${SCALE} Token palette.lime breaks palette-contrast-holds.`,
    ]);
    expect(() => p.read(TOKENS_CSS)).toThrow();
  });

  it("fails on a hue the scale cannot hold, and is never a pass", () => {
    const p = project((files) => {
      files[SCALE] = {
        $chromaScale: { hues: { bad: { hue: 400, maxChroma: 0.2 } }, defaultGround: "bad" },
      };
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()[0]).toMatch(/^RF100 tokens .*chroma scale/);
  });
});

describe("renderforge: recipes become component rules", () => {
  it("declares a kind's tokens on its root and detached parts, and writes every rule in one layer", () => {
    const p = project();
    expect(p.cli("build").err).toBe("");
    const out = p.read(RULES_CSS);
    const root = '[data-cl-component="card"]:not([data-cl-part])';
    const menu = '[data-cl-component="card"][data-cl-part="menu"]';
    const badge = '[data-cl-component="card"][data-cl-part="badge"]';
    expect(out.split("\n")[1]).toBe("@layer coldlight {");
    expect(out.trimEnd().endsWith("}")).toBe(true);
    // Tokens: on the root and the detached part, not on an attached part.
    expect(out).toContain(`  ${root},\n  ${menu} {\n`);
    expect(out).toContain("    --cl-card-background: var(--cl-accent-base);");
    expect(out).toContain("    --cl-card-badge-color: var(--cl-card-quiet);");
    expect(out).not.toContain(`${badge},`);
    // The component's tokens are not in the root stylesheet.
    expect(p.read(TOKENS_CSS)).not.toContain("--cl-card-");
    // Rules: base, state, variant, variant state, part.
    expect(out).toContain(
      `  ${root} {\n    background-color: var(--cl-card-quiet);\n    padding: var(--cl-card-padding);\n    cursor: pointer;\n  }`,
    );
    expect(out).toContain(
      `  ${root}[data-hovered] {\n    background-color: color-mix(in oklch, var(--cl-card-background) calc(var(--cl-card-strength) * 100%), transparent);\n  }`,
    );
    expect(out).toContain(
      `  ${root}[data-tone="loud"] {\n    background-color: var(--cl-card-background);\n  }`,
    );
    expect(out).toContain(
      `  ${root}[data-tone="loud"][data-pressed] {\n    backdrop-filter: blur(var(--cl-card-padding));\n  }`,
    );
    expect(out).toContain(`  ${badge} {\n    color: var(--cl-card-badge-color);\n  }`);
    expect(out).toContain(
      `  ${menu} {\n    box-shadow: 0 0 var(--cl-card-padding) var(--cl-card-background);\n  }`,
    );
    // The variant comes after the base state, so it wins when both apply.
    expect(out.indexOf(`${root}[data-hovered]`)).toBeLessThan(out.indexOf(`${root}[data-tone`));
  });

  it("tells the resolver what exists: parts, axes, presets, states and bindable fallbacks", () => {
    const p = project();
    p.cli("build");
    const table = p.read(RECIPES);
    const json = JSON.parse(table.slice(table.indexOf("{"), table.lastIndexOf("}") + 1)) as Json;
    expect(json).toEqual({
      card: {
        parts: ["root", "badge", "menu"],
        axes: { tone: ["loud"] },
        presets: { loud: { tone: "loud" } },
        states: ["hovered", "pressed"],
        fallbacks: { "cl-card-badge-color": "cl-card-quiet" },
      },
    });
  });

  it("writes the same bytes twice", () => {
    const p = project();
    p.cli("build");
    const first = [p.read(RULES_CSS), p.read(RECIPES), p.read(HUES)];
    p.cli("build");
    expect([p.read(RULES_CSS), p.read(RECIPES), p.read(HUES)]).toEqual(first);
  });

  it.each([
    ["a hex color", "#ff0000"],
    ["a length", "12px"],
    ["a bare number", "0.5"],
    ["a color word", "red"],
    ["an OKLCH literal", "oklch(0.5 0.1 20)"],
    ["a token of another tier", "{accent.base}"],
    ["a token that does not exist", "{card.nope}"],
    ["a function it does not know", "calc({card.padding})"],
    ["a function given a raw argument", "blur(4px)"],
    ["a function given too many arguments", "blur({card.padding}, {card.padding})"],
  ])("RF300: %s in a recipe fails with the property's path", (_label, value) => {
    const p = project((files) => {
      rootOf(files).base.color = value;
    });
    const run = p.cli("build");
    expect(run.status).toBe(1);
    expect(run.err).toContain("[RF300] recipe-value-is-component-token");
    expect(p.sarif()).toEqual([
      `RF300 ${RECIPE_FILE} Token card.root.base.color breaks recipe-value-is-component-token.`,
    ]);
    expect(() => p.read(RULES_CSS)).toThrow();
  });

  it("RF006: a raw value cannot reach the stylesheet through a component token", () => {
    const p = project((files) => {
      (files[CARD] as { card: { quiet: Json } }).card.quiet = {
        $type: "color",
        $value: "#ff0000",
      };
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toEqual([`RF006 ${CARD} Token card.quiet breaks component-must-reference.`]);
    expect(() => p.read(RULES_CSS)).toThrow();
  });

  it("RF300: a custom property cannot be set from a recipe", () => {
    const p = project((files) => {
      rootOf(files).base["--cl-x"] = "{card.quiet}";
    });
    expect(p.sarif()[0]).toContain("RF300");
  });

  it.each([
    [
      "a file named after another kind",
      (files: Record<string, Json>) => {
        recipeOf(files).component = "panel";
      },
      "panel",
    ],
    [
      "no root part",
      (files: Record<string, Json>) => {
        delete recipeOf(files).parts.root;
      },
      "card",
    ],
    [
      "a preset that names a variant that is not there",
      (files: Record<string, Json>) => {
        recipeOf(files).presets = { loud: { tone: "louder" } };
      },
      "card.presets.loud.tone",
    ],
    [
      "a bindable token that references nothing",
      (files: Record<string, Json>) => {
        recipeOf(files).bindable = ["card.missing"];
      },
      "card.bindable.card.missing",
    ],
    [
      "a part that is not an object of declarations",
      (files: Record<string, Json>) => {
        recipeOf(files).parts.badge = { base: { color: 3 } } as never;
      },
      "card",
    ],
  ])("RF301: %s fails", (_label, change, path) => {
    const p = project(change);
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toContain(`RF301 ${RECIPE_FILE} Token ${path} breaks recipe-shape.`);
  });

  it("RF900: a recipe or a hue changed without a rebuild is stale output", () => {
    const p = project();
    p.cli("build");
    expect(p.sarif()).toEqual([]);
    const files = clone(TOKENS) as Record<string, Json>;
    recipeOf(files).parts.badge = { base: { color: "{card.quiet}" } };
    p.write(RECIPE_FILE, JSON.stringify(files[RECIPE_FILE]));
    expect(p.sarif().map((line) => line.split(" ").slice(0, 2).join(" "))).toEqual([
      `RF900 ${RULES_CSS}`,
    ]);
    p.write(RULES_CSS, `${p.read(RULES_CSS)}\n.hand { color: red }\n`);
    expect(p.cli("check").status).toBe(1);
    p.cli("build");
    expect(p.sarif()).toEqual([]);
    expect(p.read(RULES_CSS)).not.toContain(".hand");
  });

  it("keeps the allowed words free of numbers and colors", () => {
    for (const word of KEYWORDS) expect(word).toMatch(/^[a-z-]+$/);
    expect(Object.keys(FUNCTIONS).sort()).toEqual(["blur", "depth", "glow", "mix"]);
    for (const fn of Object.values(FUNCTIONS)) expect(fn([])).toBeUndefined();
  });
});

describe("renderforge: layout in recipes", () => {
  const ROOT = '[data-cl-component="card"]:not([data-cl-part])';
  const BADGE = '[data-cl-component="card"][data-cl-part="badge"]';
  /** Adds layout tokens to the card: a fold width, a track, a count and a fluid-looking length. */
  interface LayoutRoot {
    base: Record<string, string>;
    variants: { tone?: Record<string, unknown> };
    queries?: unknown;
  }
  interface Primitive {
    size?: Json;
    count?: Json;
  }
  interface CardTokens {
    fold?: Json;
    rail?: Json;
    columns?: Json;
    fluid?: Json;
  }
  const withLayout =
    (edit: (root: LayoutRoot, files: Record<string, Json>) => void) =>
    (files: Record<string, Json>) => {
      const primitive = files["tokens/primitive/size.json"] as Primitive;
      primitive.size = {
        ...(primitive.size as Json),
        fold: { $value: "40rem" },
        rail: { $value: "12rem" },
      };
      primitive.count = { $type: "number", three: { $value: 3 } };
      const card = (files[CARD] as { card: CardTokens }).card;
      card.fold = { $type: "dimension", $value: "{size.fold}" };
      card.rail = { $type: "dimension", $value: "{size.rail}" };
      card.columns = { $type: "number", $value: "{count.three}" };
      card.fluid = { $type: "dimension", $value: "{card.padding}" };
      edit(rootOf(files) as unknown as LayoutRoot, files);
    };

  it("writes areas, tracks, column formulas and layout words from names only", () => {
    const p = project(
      withLayout((root) => {
        Object.assign(root.base, {
          display: "grid",
          "container-type": "inline-size",
          "grid-template-areas": "areas(head head / rail main)",
          "grid-template-columns": "tracks({card.rail}, fill, fit)",
          "align-items": "stretch",
        });
      }),
    );
    expect(p.cli("build").err).toBe("");
    const out = p.read(RULES_CSS);
    expect(out).toContain("    display: grid;");
    expect(out).toContain("    container-type: inline-size;");
    expect(out).toContain('    grid-template-areas: "head head" "rail main";');
    expect(out).toContain("    grid-template-columns: var(--cl-card-rail) minmax(0, 1fr) auto;");
  });

  it("writes an auto-fit track list and a capped column count, every length a variable", () => {
    const p = project(
      withLayout((root) => {
        root.base["grid-template-columns"] = "fit({card.rail})";
        root.base["grid-auto-columns"] = "columns({card.columns}, {card.rail}, {card.padding})";
      }),
    );
    expect(p.cli("build").err).toBe("");
    const out = p.read(RULES_CSS);
    expect(out).toContain(
      "    grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--cl-card-rail)), 1fr));",
    );
    expect(out).toContain(
      "    grid-auto-columns: repeat(auto-fill, minmax(min(100%, max(var(--cl-card-rail), (100% - (var(--cl-card-columns) - 1) * var(--cl-card-padding)) / var(--cl-card-columns))), 1fr));",
    );
  });

  it("writes a query as an @container block holding the token's own length, after the part's base", () => {
    const p = project(
      withLayout((_root, files) => {
        recipeOf(files).parts.badge = {
          base: { "grid-area": "area(main)", "grid-row": "whole()" },
          queries: {
            narrow: { below: "{card.fold}", base: { "grid-area": "area(head)" } },
          },
        } as never;
      }),
    );
    expect(p.cli("build").err).toBe("");
    const out = p.read(RULES_CSS);
    expect(out).toContain(`  ${BADGE} {\n    grid-area: main;\n    grid-row: 1 / -1;\n  }`);
    expect(out).toContain(
      `  @container (inline-size < 40rem) {\n    ${BADGE} {\n      grid-area: head;\n    }\n  }`,
    );
    expect(out.indexOf("@container")).toBeGreaterThan(out.indexOf(`${BADGE} {`));
  });

  it("writes a variant's query with the variant's selector", () => {
    const p = project(
      withLayout((root) => {
        root.variants.tone = {
          loud: {
            base: {},
            queries: { narrow: { below: "{card.fold}", base: { display: "flex" } } },
          },
        };
      }),
    );
    expect(p.cli("build").err).toBe("");
    expect(p.read(RULES_CSS)).toContain(
      `  @container (inline-size < 40rem) {\n    ${ROOT}[data-tone="loud"] {\n      display: flex;\n    }\n  }`,
    );
  });

  it.each([
    ["areas with uneven rows", "grid-template-areas", "areas(a b / c)"],
    ["areas with a number", "grid-template-areas", "areas(a 1)"],
    ["an area with a raw value", "grid-area", "area(2 / 3)"],
    ["tracks with a length", "grid-template-columns", "tracks(12rem, fill)"],
    ["tracks with another kind's token", "grid-template-columns", "tracks({accent.base})"],
    ["fit with a length", "grid-template-columns", "fit(10rem)"],
    ["columns with too few arguments", "grid-template-columns", "columns({card.columns})"],
    ["whole with an argument", "grid-row", "whole(2)"],
  ])("RF300: %s fails", (_label, property, value) => {
    const p = project(
      withLayout((root) => {
        root.base[property] = value;
      }),
    );
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toEqual([
      `RF300 ${RECIPE_FILE} Token card.root.base.${property} breaks recipe-value-is-component-token.`,
    ]);
  });

  it.each([
    ["a raw length", "40rem"],
    ["a token that is not a rem length", "{card.columns}"],
    ["a token whose value is not plain", "{card.background}"],
    ["another kind's token", "{size.fold}"],
  ])("RF300: a query below %s fails, as no variable can stand in a query", (_label, below) => {
    const p = project(
      withLayout((root) => {
        root.queries = { narrow: { below, base: { display: "flex" } } };
      }),
    );
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toEqual([
      `RF300 ${RECIPE_FILE} Token card.root.queries.narrow.below breaks recipe-value-is-component-token.`,
    ]);
  });

  it("RF301: a query with no base or a misnamed query fails", () => {
    const missing = project(
      withLayout((root) => {
        root.queries = { narrow: { below: "{card.fold}" } };
      }),
    );
    expect(missing.cli("build").status).toBe(1);
    expect(missing.sarif()[0]).toContain("RF301");
    const misnamed = project(
      withLayout((root) => {
        root.queries = { Narrow: { below: "{card.fold}", base: { display: "flex" } } };
      }),
    );
    expect(misnamed.sarif()).toEqual([
      `RF301 ${RECIPE_FILE} Token card.root.queries.Narrow breaks recipe-shape.`,
    ]);
  });

  it("keeps the layout words and functions free of numbers and colors", () => {
    for (const word of LAYOUT_KEYWORDS) {
      expect(word).toMatch(/^[a-z-]+$/);
      expect(KEYWORDS).toContain(word);
    }
    expect(Object.keys(LAYOUT_FUNCTIONS).sort()).toEqual([
      "area",
      "areas",
      "columns",
      "fit",
      "tracks",
      "whole",
    ]);
    const none = () => undefined;
    for (const [name, fn] of Object.entries(LAYOUT_FUNCTIONS))
      if (name !== "whole") expect(fn("", none), name).toBeUndefined();
  });
});

describe("renderforge recipes: through BeBop", () => {
  it("fails the run with the registry's remediation for a raw value in a recipe", () => {
    const p = project((files) => {
      rootOf(files).base.color = "#fff";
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
    expect(result.findings.map((item) => item.finding.ruleId)).toEqual(["RF300"]);
    expect(result.xml).toContain(`<location file="${RECIPE_FILE}"`);
    expect(result.xml).toContain("it never holds a number or a color");
  });
});

/** The throwaway project with motion tokens, and a card that transitions and enters. */
const withMotion = (files: Record<string, Json>) => {
  files["tokens/primitive/motion.json"] = {
    duration: { $type: "duration", none: { $value: "0ms" }, quick: { $value: "120ms" } },
    easing: { $type: "cubicBezier", out: { $value: [0, 0, 0, 1] } },
  };
  files["tokens/semantic/motion.json"] = {
    motion: {
      reduced: { duration: { $type: "duration", $value: "{duration.none}" } },
      enter: {
        duration: { $type: "duration", $value: "{duration.quick}" },
        easing: { $type: "cubicBezier", $value: "{easing.out}" },
      },
    },
  };
  const card = (files[CARD] as { card: Json }).card;
  Object.assign(card, {
    time: { $type: "duration", $value: "{motion.enter.duration}" },
    curve: { $type: "cubicBezier", $value: "{motion.enter.easing}" },
  });
  const recipe = recipeOf(files);
  const root = recipe.parts.root as Part & { enter?: Json; exit?: Json };
  Object.assign(root.base, {
    "transition-property": "background-color, padding",
    "transition-duration": "{card.time}",
    "transition-timing-function": "{card.curve}",
  });
  root.enter = { padding: "{card.padding}" };
  root.exit = { "background-color": "{card.background}" };
};

describe("renderforge recipes: motion", () => {
  const root = '[data-cl-component="card"]:not([data-cl-part])';
  const menu = '[data-cl-component="card"][data-cl-part="menu"]';

  it("writes the transition as names and token variables, inside the one layer", () => {
    const p = project(withMotion);
    expect(p.cli("build").err).toBe("");
    const out = p.read(RULES_CSS);
    expect(out).toContain("    transition-property: background-color, padding;");
    expect(out).toContain("    transition-duration: var(--cl-card-time);");
    expect(out).toContain("    transition-timing-function: var(--cl-card-curve);");
    expect(out.match(/@layer/g)?.length).toBe(1);
    expect(out.trimEnd().endsWith("}")).toBe(true);
  });

  it("writes enter as a [data-entering] rule and an @starting-style block, exit as [data-exiting]", () => {
    const out = (() => {
      const p = project(withMotion);
      p.cli("build");
      return p.read(RULES_CSS);
    })();
    expect(out).toContain(`  ${root}[data-entering] {\n    padding: var(--cl-card-padding);\n  }`);
    expect(out).toContain(
      `  @starting-style {\n    ${root} {\n      padding: var(--cl-card-padding);\n    }\n  }`,
    );
    expect(out).toContain(
      `  ${root}[data-exiting] {\n    background-color: var(--cl-card-background);\n  }`,
    );
    // Enter and exit come after the base, so they win while they apply.
    expect(out.indexOf(`  ${root} {`)).toBeLessThan(out.indexOf(`${root}[data-entering]`));
  });

  it("points every duration of the kind at the reduced-motion token under prefers-reduced-motion", () => {
    const p = project(withMotion);
    p.cli("build");
    const out = p.read(RULES_CSS);
    expect(out).toContain(
      `  @media (prefers-reduced-motion: reduce) {\n    ${root},\n    ${menu} {\n      --cl-card-time: var(--cl-motion-reduced-duration);\n    }\n  }`,
    );
    // Only durations: the curve is left alone.
    const block = out.slice(out.indexOf("@media"));
    expect(block).not.toContain("--cl-card-curve");
    // The reduced block is last, so it wins over the declarations it re-points.
    expect(out.lastIndexOf("--cl-card-time: var(--cl-motion-enter-duration)")).toBeLessThan(
      out.indexOf("@media"),
    );
  });

  it("writes no reduced-motion block for a project that times nothing", () => {
    const p = project();
    p.cli("build");
    expect(p.read(RULES_CSS)).not.toContain("prefers-reduced-motion");
  });

  it.each([
    ["a property the part never sets", "background-color, margin"],
    ["a property named twice", "padding, padding"],
    ["a value that is not a list of names", "all 120ms"],
    ["a token reference", "{card.padding}"],
  ])("RF302: transition-property with %s fails with its path", (_label, value) => {
    const p = project((files) => {
      withMotion(files);
      rootOf(files).base["transition-property"] = value;
    });
    const run = p.cli("build");
    expect(run.status).toBe(1);
    expect(run.err).toContain("[RF302] recipe-transition-property-is-set");
    expect(p.sarif()).toEqual([
      `RF302 ${RECIPE_FILE} Token card.root.base.transition-property breaks recipe-transition-property-is-set.`,
    ]);
    expect(() => p.read(RULES_CSS)).toThrow();
  });

  it.each([
    ["a duration read from a dimension token", "transition-duration", "{card.padding}"],
    ["a curve read from a duration token", "transition-timing-function", "{card.time}"],
  ])("RF303: %s fails with its path", (_label, property, value) => {
    const p = project((files) => {
      withMotion(files);
      rootOf(files).base[property] = value;
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toEqual([
      `RF303 ${RECIPE_FILE} Token card.root.base.${property} breaks recipe-motion-token-typed.`,
    ]);
  });

  it("RF300: a raw duration or curve in a recipe fails", () => {
    for (const value of ["120ms", "0.2s", "ease-in-out", "cubic-bezier(0, 0, 1, 1)"]) {
      const p = project((files) => {
        withMotion(files);
        rootOf(files).base["transition-duration"] = value;
      });
      expect(p.sarif(), value).toEqual([
        `RF300 ${RECIPE_FILE} Token card.root.base.transition-duration breaks recipe-value-is-component-token.`,
      ]);
    }
  });

  it("RF303: a kind that holds a duration with no reduced-motion token fails", () => {
    const p = project((files) => {
      withMotion(files);
      const semantic = files["tokens/semantic/motion.json"] as { motion: { reduced?: Json } };
      delete semantic.motion.reduced;
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toContain(
      `RF303 ${RECIPE_FILE} Token card.reduced-motion breaks recipe-motion-token-typed.`,
    );
  });

  it("RF301: enter that is not an object of declarations fails", () => {
    const p = project((files) => {
      withMotion(files);
      (rootOf(files) as Part & { enter: unknown }).enter = "fade";
    });
    expect(p.cli("build").status).toBe(1);
    expect(p.sarif()).toContain(`RF301 ${RECIPE_FILE} Token card breaks recipe-shape.`);
  });
});
