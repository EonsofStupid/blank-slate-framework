// @vitest-environment node
// Proves the "no hand-written stylesheet" rule against real files under the project's real
// settings, then through BeBop and on this repository.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { runBebop } from "../../../devtools/bebop";
import { type Config, runFitness } from "../../../devtools/fitness";
import { cleanKbProjects, kbProject } from "./kb-project";

afterEach(cleanKbProjects);

const real = JSON.parse(readFileSync("fitness.config.json", "utf8")) as Config;
const ENTRY = "src/styles.css";
const GENERATED = "src/styles/tokens.css";
const RULES = "src/styles/components.css";
const VALID_ENTRY =
  '/*\n * A comment may say anything: color: red; { }\n */\n@import "tailwindcss" source(none);\n@import "./styles/tokens.css";\n@source "../src";\n';

/** A valid knowledge base plus the real style settings and a valid pair of stylesheets. */
function project(changes: Record<string, string> = {}) {
  const p = kbProject();
  const config = JSON.parse(readFileSync(join(p.root, "fitness.config.json"), "utf8")) as Config;
  if (!real.style) throw new Error("fitness.config.json has no style section");
  p.write("fitness.config.json", JSON.stringify({ ...config, style: real.style }));
  p.write(ENTRY, VALID_ENTRY);
  p.write(GENERATED, ":root {\n  --surface-page: #fff;\n}\n");
  p.write(RULES, "@layer coldlight {\n}\n");
  for (const [path, text] of Object.entries(changes)) p.write(path, text);
  return p;
}

describe("fitness: style/authored-css", () => {
  it("passes when the entry holds only imports and the only other stylesheet is generated", () => {
    expect(project().fired()).toEqual([]);
  });

  it.each([
    ["src/components/card.css", ".card { color: red; }\n"],
    ["src/styles/brand.css", ":root { --brand: #f00; }\n"],
    ["src/routes/page.module.scss", ".page { margin: 0; }\n"],
    ["public/extra.less", "@c: red;\n"],
  ])("fires for the hand-written stylesheet %s", (path, text) => {
    expect(project({ [path]: text }).fired()).toEqual([`style/authored-css ${path}`]);
  });

  it.each([
    ["a custom property", ":root { --brand: #ff0000; }"],
    ["a rule", "body { background: #111; }"],
    ["a theme block", "@theme { --color-brand: #f00; }"],
    ["a utility", "@utility brand { color: red; }"],
    ["a layer", "@layer base { h1 { font-size: 2rem; } }"],
  ])("fires on the entry stylesheet for %s, at its line", (_name, css) => {
    const result = project({ [ENTRY]: `${VALID_ENTRY}${css}\n` }).run();
    expect(result.findings.map((finding) => `${finding.ruleId} ${finding.file}`)).toEqual([
      `style/authored-css ${ENTRY}`,
    ]);
    expect(result.findings[0]?.line).toBe(7);
    expect(result.findings[0]?.message).toContain(css.slice(0, 20));
  });

  it.each([
    [
      "a rule between two imports on one line",
      '@import "a.css"; body { background: red; } @import "b.css";',
    ],
    ["a stylesheet smuggled in a data URL", '@import url("data:text/css,h1{color:red}");'],
    ["an import with no closing semicolon", '@import "a.css"'],
  ])("fires on the entry stylesheet for %s", (_name, css) => {
    const fired = project({ [ENTRY]: `${VALID_ENTRY}${css}\n` }).fired();
    expect(fired).toEqual([`style/authored-css ${ENTRY}`]);
  });

  it("accepts an import split across lines and a semicolon inside a quoted path", () => {
    const entry = `${VALID_ENTRY}@import\n  "./styles/a;b.css";\n`;
    expect(project({ [ENTRY]: entry }).fired()).toEqual([]);
  });

  it("does not check styles when the project has no style settings", () => {
    const p = kbProject({ "src/components/card.css": ".card { color: red; }\n" });
    expect(p.fired()).toEqual([]);
  });

  it("reaches BeBop with the registry's remediation, and clears once the file is removed", () => {
    const p = project({ "src/components/card.css": ".card { color: red; }\n" });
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
    expect(result.findings.map((item) => item.finding.ruleId)).toEqual(["style/authored-css"]);
    expect(result.xml).toContain('<finding tool="fitness" rule="style/authored-css"');
    expect(result.xml).toContain('registered="true"');
    expect(result.xml).toContain('<location file="src/components/card.css" line="1"');
    expect(result.xml).toContain("tokens/");

    p.remove("src/components/card.css");
    expect(runBebop({ cwd: p.root }).ok).toBe(true);
  });
});

describe("fitness: this repository's stylesheets", () => {
  it("has no hand-written stylesheet and an entry that holds only imports", () => {
    const findings = runFitness({ cwd: process.cwd() }).findings.filter(
      (finding) => finding.ruleId === "style/authored-css",
    );
    expect(findings).toEqual([]);
    expect(readFileSync(ENTRY, "utf8")).toContain('@import "./styles/tokens.css";');
  });
});

describe("fitness: style/inline-style", () => {
  const FILE = "src/lib/coldlight/components/thing.tsx";
  const view = (attribute: string) =>
    `export const Thing = () => (\n  <div\n    ${attribute}\n  />\n);\n`;

  it("passes when a style prop is given clStyle() and nothing else", () => {
    expect(project({ [FILE]: view("style={clStyle(look.cssVars, vars)}") }).fired()).toEqual([]);
  });

  it.each([
    ["an object of values", 'style={{ color: "red" }}'],
    ["an object of variables, without the helper", 'style={{ "--cl-x": "1" }}'],
    ["a variable holding a style", "style={surface}"],
    ["a call to something else", "style={cssVars(look)}"],
    ["a string", 'style="color: red"'],
    ["spaces around the equals sign", 'style = {{ color: "red" }}'],
    ["a spread object that carries a style", '{...{ style: { color: "red" } }}'],
  ])("fires for %s, at its line", (_name, attribute) => {
    const result = project({ [FILE]: view(attribute) }).run();
    expect(
      result.findings.map((finding) => `${finding.ruleId} ${finding.file}:${finding.line}`),
    ).toEqual([`style/inline-style ${FILE}:3`]);
  });

  it("fires once for each style prop on a line, and in routes and domains too", () => {
    const two = "export const A = () => <a style={x}><b style={y} /></a>;\n";
    const fired = project({
      "src/routes/page.tsx": two,
      "src/domain/shop/cart/ui/Cart.tsx": view("style={x}"),
    }).fired();
    expect(fired.sort()).toEqual(
      [
        "style/inline-style src/domain/shop/cart/ui/Cart.tsx",
        "style/inline-style src/routes/page.tsx",
        "style/inline-style src/routes/page.tsx",
      ].sort(),
    );
  });

  it("leaves the React Aria adapter and tests alone, and ignores files that are not markup", () => {
    const fired = project({
      "src/adapters/aria/index.tsx": view("style={NO_FILL}"),
      "src/test/thing.test.tsx": view("style={x}"),
      "src/lib/notes.ts": "// style={x}\n",
      "src/lib/coldlight/primitives/paint.tsx":
        "export const paint = (look: Look) => ({ ...look.dataAttrs, style: clStyle(look.cssVars) });\nexport type P = { style?: string };\n",
    }).fired();
    expect(fired).toEqual([]);
  });

  it("has no inline style outside clStyle() in this repository", () => {
    const result = runFitness({ cwd: process.cwd() });
    expect(result.findings.filter((finding) => finding.ruleId === "style/inline-style")).toEqual(
      [],
    );
  });
});

describe("fitness: style/tailwind-layout-only", () => {
  const FILE = "src/lib/coldlight/components/thing.tsx";
  const DOMAIN = "src/domain/shop/cart/ui/Cart.tsx";
  const view = (classes: string, attribute = "className") =>
    `export const Thing = () => (\n  <div\n    ${attribute}="${classes}"\n  />\n);\n`;

  it("passes for layout utilities, including ones named after tokens", () => {
    const layout =
      "mx-auto flex min-w-inline-none max-w-wide flex-col items-start justify-between gap-block-base grid-cols-13 w-full overflow-x-auto text-left border-collapse outline-hidden @compact:flex-row";
    expect(project({ [FILE]: view(layout), [DOMAIN]: view(layout, "layout") }).fired()).toEqual([]);
  });

  it.each([
    ["a background colour", "bg-blue-500"],
    ["a token colour", "bg-surface-page"],
    ["a text colour", "text-text-muted"],
    ["a text size", "text-sm"],
    ["a font weight", "font-bold"],
    ["a line height", "leading-tight"],
    ["a case change", "uppercase"],
    ["a shadow", "shadow-md"],
    ["a drop shadow", "drop-shadow"],
    ["a border colour", "border-line-subtle"],
    ["a radius", "rounded-control"],
    ["an opacity", "opacity-50"],
    ["a duration", "duration-150"],
    ["a colour behind a variant", "hover:bg-accent-hover"],
    ["an important colour", "!text-red-600"],
    ["an arbitrary value", "w-[13px]"],
    ["an arbitrary layout", "lg:grid-cols-[20rem_minmax(0,1fr)]"],
    ["an arbitrary property", "[mask-type:luminance]"],
    ["an arbitrary variant", "[&>*]:flex"],
  ])("fires for %s, at its line", (_name, name) => {
    const result = project({ [FILE]: view(`flex ${name}`) }).run();
    expect(
      result.findings.map((finding) => `${finding.ruleId} ${finding.file}:${finding.line}`),
    ).toEqual([`style/tailwind-layout-only ${FILE}:3`]);
    expect(result.findings[0]?.message).toContain(name);
  });

  it("reads a layout prop, a class list in braces and domain code too", () => {
    const fired = project({
      [FILE]: view("flex font-bold", "layout"),
      [DOMAIN]: "export const A = () => <a className={'shadow-md'} />;\n",
    }).fired();
    expect(fired.sort()).toEqual(
      [`style/tailwind-layout-only ${DOMAIN}`, `style/tailwind-layout-only ${FILE}`].sort(),
    );
  });

  it("leaves routes, adapters and tests to other rules", () => {
    const fired = project({
      "src/routes/page.tsx": view("bg-blue-500"),
      "src/adapters/motion/index.tsx": view("shadow-md"),
      "src/test/thing.test.tsx": view("text-red-600"),
    }).fired();
    expect(fired).toEqual([]);
  });

  it("has no look or arbitrary value in a Tailwind class in this repository", () => {
    const result = runFitness({ cwd: process.cwd() });
    expect(
      result.findings.filter((finding) => finding.ruleId === "style/tailwind-layout-only"),
    ).toEqual([]);
  });
});
