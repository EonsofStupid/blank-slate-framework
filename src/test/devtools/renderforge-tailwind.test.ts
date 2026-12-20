// @vitest-environment node
// Proves that RenderForge writes Tailwind's theme from the tokens: through the real command in
// a throwaway project (the file, RF500 and RF900 with their exit codes), and on this repository's
// committed theme, where every Tailwind variable must read a token.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { tailwindTheme } from "../../../devtools/renderforge";

const CLI = resolve("devtools/renderforge/cli.ts");
const HOOKS = pathToFileURL(resolve("devtools/renderforge/index.ts")).href;
const THEME = "src/styles/theme.css";

const MAPPINGS = `[
  { pattern: "*", namespace: "color", tier: "semantic", type: "color" },
  { pattern: "space.*", namespace: "spacing" },
  { pattern: "container.*", namespace: "container", static: true },
  { pattern: "type.family", namespace: "default-font-family" },
]`;

const config = (
  mappings: string,
) => `import { tailwindThemeFormat, validateTokens } from "${HOOKS}";
export default {
  source: ["tokens/primitive/**/*.json", "tokens/semantic/**/*.json"],
  log: { warnings: "error", verbosity: "default", errors: { brokenReferences: "throw" } },
  hooks: {
    preprocessors: { "renderforge/validate": validateTokens },
    formats: { "renderforge/tailwind-theme": tailwindThemeFormat },
  },
  preprocessors: ["renderforge/validate"],
  platforms: {
    "web-css": {
      prefix: "cl",
      transforms: ["attribute/cti", "name/kebab"],
      buildPath: "src/styles/",
      files: [{ destination: "theme.css", format: "renderforge/tailwind-theme", options: { tailwind: ${mappings} } }],
    },
  },
};
`;

const TOKENS = {
  "tokens/primitive/base.json": {
    color: { $type: "color", ink: { $value: "oklch(0.2 0 0)" } },
    space: { $type: "dimension", inline: { base: { $value: "1rem" } } },
    container: { $type: "dimension", compact: { $value: "36rem" }, base: { $value: "40rem" } },
    "font-family": { $type: "fontFamily", sans: { $value: "Inter" } },
  },
  "tokens/semantic/text.json": {
    text: { $type: "color", primary: { $value: "{color.ink}" } },
    type: { $type: "fontFamily", family: { $value: "{font-family.sans}" } },
  },
};

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function project(mappings = MAPPINGS, tokens: Record<string, unknown> = TOKENS) {
  const root = mkdtempSync(join(tmpdir(), "renderforge-tailwind-"));
  roots.push(root);
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  write("style-dictionary.config.mjs", config(mappings));
  for (const [path, json] of Object.entries(tokens)) write(path, JSON.stringify(json));
  const cli = (...args: string[]) => {
    const run = spawnSync("node", [CLI, ...args], { cwd: root, encoding: "utf8" });
    return { status: run.status, out: `${run.stdout}${run.stderr}` };
  };
  return { cli, write, read: (path: string) => readFileSync(join(root, path), "utf8") };
}

describe("renderforge/tailwind-theme: the format", () => {
  it("clears Tailwind's defaults and points each namespace at a token's variable", () => {
    const p = project();
    expect(p.cli("build").status).toBe(0);
    const css = p.read(THEME);
    expect(css).toContain("@theme inline {\n  --*: initial;\n");
    expect(css).toContain("  --color-text-primary: var(--cl-text-primary);");
    expect(css).toContain("  --spacing-inline-base: var(--cl-space-inline-base);");
    expect(css).toContain("  --default-font-family: var(--cl-type-family);");
    // A primitive colour is not a semantic one, so it is not offered to Tailwind.
    expect(css).not.toContain("--color-color-ink");
  });

  it("writes a static token as its resolved length, for container queries", () => {
    const p = project();
    p.cli("build");
    expect(p.read(THEME)).toContain("  --container-compact: 36rem;");
  });

  it.each([
    [
      "a mapping that matches no token",
      `[{ pattern: "shadow.*", namespace: "shadow" }]`,
      "shadow.*",
    ],
    [
      "two tokens on one Tailwind variable",
      `[{ pattern: "space.inline.*", namespace: "size" }, { pattern: "container.*", namespace: "size" }]`,
      "container.base",
    ],
    [
      "a static token that is not a rem length",
      `[{ pattern: "font-family.*", namespace: "container", static: true }]`,
      "font-family.sans",
    ],
  ])("fails the build with RF500 for %s, naming it", (_name, mappings, named) => {
    const run = project(mappings).cli("build");
    expect(run.status).toBe(1);
    expect(run.out).toContain("[RF500] tailwind-theme-maps-tokens");
    expect(run.out).toContain(`token: ${named}`);
  });

  it("reports a hand-edited theme as stale with RF900", () => {
    const p = project();
    p.cli("build");
    expect(p.cli("check").status).toBe(0);
    p.write(THEME, `${p.read(THEME)}@theme { --color-brand: oklch(0.6 0.2 30); }\n`);
    const run = p.cli("check");
    expect(run.status).toBe(1);
    expect(run.out).toContain("RF900");
    expect(run.out).toContain(THEME);
  });

  it("refuses a mapping that is not one", () => {
    expect(() =>
      tailwindTheme([], { tailwind: [{ pattern: "Space.*", namespace: "spacing" }] }),
    ).toThrow(/RF500/);
  });
});

describe("renderforge/tailwind-theme: this repository", () => {
  const css = readFileSync(THEME, "utf8");
  const declarations = [...css.matchAll(/^ {2}(--[a-z*-]+): (.+);$/gm)].map((m) => [m[1], m[2]]);

  it("is imported once by the stylesheet entry, straight after Tailwind", () => {
    const entry = readFileSync("src/styles.css", "utf8");
    expect(entry.match(/@import "\.\/styles\/theme\.css";/g)).toHaveLength(1);
    expect(entry).toMatch(/@import "tailwindcss"[^\n]*\n@import "\.\/styles\/theme\.css";/);
  });

  it("clears every default before it sets anything", () => {
    expect(declarations[0]).toEqual(["--*", "initial"]);
  });

  it("reads a token for every variable, or a rem length for a container", () => {
    const loose = declarations
      .slice(1)
      .filter(([name, value]) =>
        name?.startsWith("--container-")
          ? !/^\d+(\.\d+)?rem$/.test(value ?? "")
          : !/^var\(--cl-[a-z0-9-]+\)$/.test(value ?? ""),
      );
    expect(loose).toEqual([]);
  });

  it.each([
    "--color-",
    "--spacing-",
    "--text-",
    "--font-",
    "--font-weight-",
    "--leading-",
    "--radius-",
    "--blur-",
    "--transition-duration-",
    "--ease-",
    "--aspect-",
    "--container-",
  ])("fills the %s namespace", (namespace) => {
    expect(declarations.some(([name]) => name?.startsWith(namespace))).toBe(true);
  });
});
