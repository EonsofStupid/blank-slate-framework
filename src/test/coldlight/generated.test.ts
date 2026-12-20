// @vitest-environment node
// This repository's committed output against its own sources: every color the stylesheet holds
// for a registered hue is what the color module computes, and the component stylesheet holds
// names only.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  css,
  groundRamp,
  type HueSpec,
  onAccentStep,
  RECIPE,
  ramp,
  STEPS,
} from "@/lib/coldlight/color/chroma";
import { nearHues } from "@/lib/coldlight/color/hue-spacing";
import { DEFAULT_GROUND, HUE_REGISTRY } from "@/lib/coldlight/generated/hues";
import { NUMBERS } from "@/lib/coldlight/generated/numbers";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { SECTION_STYLES } from "@/lib/coldlight/generated/section-styles";

const SCALE = JSON.parse(readFileSync("tokens/scale/chroma.json", "utf8")).$chromaScale as {
  hues: Record<string, HueSpec>;
  defaultGround: string;
};
const TOKENS = readFileSync("src/styles/tokens.css", "utf8");
const RULES = readFileSync("src/styles/components.css", "utf8");
const SECTIONS = readFileSync("src/styles/section-styles.css", "utf8");
const styleFile = (name: string) =>
  JSON.parse(readFileSync(`tokens/section-styles/${name}.json`, "utf8")) as {
    style: string;
    set: Record<string, string>;
  };
const varOf = (path: string) => `--cl-${path.replace(/[{}]/g, "").replaceAll(".", "-")}`;

describe("generated: the hue registry", () => {
  it("holds exactly the authored hues, sorted by name, with nothing typed twice", () => {
    expect(HUE_REGISTRY).toEqual(SCALE.hues);
    expect(Object.keys(HUE_REGISTRY)).toEqual(Object.keys(SCALE.hues).sort());
    expect(DEFAULT_GROUND).toBe(SCALE.defaultGround);
    expect(Object.keys(HUE_REGISTRY).length).toBeGreaterThanOrEqual(24);
  });

  it("has no registered hue within the warning distance of another on the same curves", () => {
    for (const [name, spec] of Object.entries(HUE_REGISTRY))
      expect(nearHues(spec, HUE_REGISTRY, name), name).toEqual([]);
  });
});

describe("generated: the token stylesheet", () => {
  it.each(Object.entries(SCALE.hues))(
    "writes %s exactly as the color module computes it",
    (name, spec) => {
      const steps = ramp(spec);
      for (const step of STEPS)
        expect(TOKENS).toContain(`--cl-color-${name}-${step}: ${css(steps[step])};`);
      for (const [step, value] of Object.entries(groundRamp({ hue: spec.hue })))
        expect(TOKENS).toContain(`--cl-ground-${name}-${step}: ${css(value)};`);
      for (const [binding, step] of Object.entries(RECIPE))
        expect(TOKENS).toContain(
          `--cl-palette-${name}-${binding.replace(".", "-")}: var(--cl-color-${name}-${step});`,
        );
      expect(TOKENS).toContain(
        `--cl-palette-${name}-text-on-accent: var(--cl-color-${name}-${onAccentStep(steps)});`,
      );
    },
  );

  it("writes the wheel's ring from the chromatic hues, in angle order, closed at 360", () => {
    const chromatic = Object.values(SCALE.hues)
      .filter((spec) => spec.lightness === undefined && spec.chroma === undefined)
      .sort((a, b) => a.hue - b.hue);
    expect(chromatic.length).toBe(24);
    const stops = chromatic.map((spec) => `${css(ramp(spec)[500])} ${spec.hue}deg`);
    const first = chromatic[0] as HueSpec;
    stops.push(`${css(ramp(first)[500])} 360deg`);
    expect(TOKENS).toContain(`--cl-wheel-ring: conic-gradient(from 90deg, ${stops.join(", ")});`);
  });

  it("holds no color that is not OKLCH", () => {
    expect(TOKENS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });

  it("keeps component tokens out of the root, where an ancestor's accent could not reach them", () => {
    for (const kind of Object.keys(RECIPES)) expect(TOKENS).not.toContain(`--cl-${kind}-`);
  });
});

describe("generated: the component stylesheet", () => {
  const lines = RULES.split("\n");

  it("is one cascade layer", () => {
    expect(lines[1]).toBe("@layer coldlight {");
    expect(RULES.match(/@layer/g)?.length).toBe(1);
    expect(RULES).not.toContain("!important");
  });

  it("selects only on ColdLight's attributes and a state or variant attribute", () => {
    // A rule inside a container query sits two spaces deeper.
    const selectors = lines.filter((line) => /^ {2}( {2})?\[/.test(line));
    expect(selectors.length).toBeGreaterThan(20);
    for (const selector of selectors)
      expect(selector).toMatch(
        /^ {2}( {2})?\[data-cl-component="[a-z-]+"\](:not\(\[data-cl-part\]\)|\[data-cl-part="[a-z-]+"\])(\[data-[a-z-]+(="[a-z-]+")?\])*( \{|,)$/,
      );
  });

  // Three at-rules exist inside the layer: a container query below a rem length (layout), the
  // starting style an element enters from, and the one reduced-motion block (motion).
  it("holds no at-rule but a container query, a starting style or reduced motion, each holding rules", () => {
    const atRules = lines.filter((line) => /^\s*@/.test(line));
    const queries = atRules.filter((line) => line !== "@layer coldlight {");
    expect(queries.some((line) => line.includes("@container"))).toBe(true);
    for (const line of queries)
      expect(line).toMatch(
        /^ {2}(@container \(inline-size < [0-9.]+rem\)|@starting-style|@media \(prefers-reduced-motion: reduce\)) \{$/,
      );
    for (const [index, line] of lines.entries())
      if (queries.includes(line)) expect(lines[index + 1], line).toMatch(/^ {4}\[/);
  });

  it("gives every property a value built from the kind's own variables, and no raw measure", () => {
    const declarations = lines.filter((line) => /^ {4}( {2})?[a-z]/.test(line));
    expect(declarations.length).toBeGreaterThan(50);
    const selfVar = /var\(--cl-[a-z0-9-]+\)/g;
    for (const line of declarations) {
      const value = line.slice(line.indexOf(":") + 1, -1).trim();
      // A transition lists the properties it animates: names only, never a value.
      if (line.trim().startsWith("transition-property:")) {
        for (const name of value.split(", ")) expect(name, line).toMatch(/^[a-z]+(-[a-z]+)*$/);
        continue;
      }
      const rest = value
        .replace(selfVar, "")
        .replace(/color-mix\(in oklch, {2}calc\( \* 100%\), transparent\)/, "")
        .replace(/^0 0 {2}$/, "")
        .replace(/^blur\(\)$/, "")
        // depth(): two inner edges of one width, mirrored, then a cast shadow.
        .replace(/^inset +0 0 , inset calc\( \* -1\) calc\( \* -1\) 0 0 , +$/, "")
        // Layout: named areas, track lists, auto-fit and capped columns, a whole axis.
        .replace(/^("[a-z. ]+" ?)+$/, "")
        .replace(/^( *(minmax\(0, 1fr\)|auto) *)+$/, "")
        .replace(/^repeat\(auto-fit, minmax\(min\(100%, \), 1fr\)\)$/, "")
        .replace(
          /^repeat\(auto-fill, minmax\(min\(100%, max\(, \(100% - \( - 1\) \* \) \/ \)\), 1fr\)\)$/,
          "",
        )
        .replace(/^1 \/ -1$/, "");
      expect(rest, line).toMatch(/^[a-z-]*$/);
    }
  });

  it("declares each kind's variables as references, never as copied values", () => {
    const own = lines.filter((line) => /^ {4}--cl-/.test(line));
    expect(own.length).toBeGreaterThan(50);
    for (const line of own) expect(line).toMatch(/^ {4}--cl-[a-z0-9-]+: var\(--cl-[a-z0-9-]+\);$/);
  });
});

describe("generated: the section-style stylesheet", () => {
  /** Each block's declarations, by style name. */
  const blocks = Object.fromEntries(
    [...SECTIONS.matchAll(/ {2}\[data-cl-section-style="([a-z-]+)"\] \{\n([\s\S]*?)\n {2}\}/g)].map(
      (match) => [match[1] ?? "", (match[2] ?? "").split("\n").map((line) => line.trim())],
    ),
  );
  const blockOf = (name: string) => blocks[name] ?? [];
  const namesIn = (lines: string[]) => lines.map((line) => line.slice(0, line.indexOf(":")));

  it("holds one block per authored style, in one cascade layer, and nothing else", () => {
    expect(Object.keys(blocks)).toEqual([...SECTION_STYLES]);
    expect(SECTION_STYLES).toEqual(["flat", "glass", "retro"]);
    expect(SECTIONS.match(/@layer coldlight \{/g)?.length).toBe(1);
    expect(SECTIONS.match(/\{/g)?.length).toBe(1 + SECTION_STYLES.length);
  });

  it("writes every authored choice as a reference from one variable to another", () => {
    for (const name of SECTION_STYLES) {
      const { set } = styleFile(name);
      expect(Object.keys(set).length).toBeGreaterThan(0);
      for (const [target, value] of Object.entries(set))
        expect(blocks[name], `${name}: ${target}`).toContain(
          `${varOf(target)}: var(${varOf(value)});`,
        );
    }
  });

  it("declares the same variables in every block, so a nested style takes nothing from the outer one", () => {
    const union = [
      ...new Set(SECTION_STYLES.flatMap((name) => Object.keys(styleFile(name).set).map(varOf))),
    ].sort();
    expect(union.length).toBeGreaterThanOrEqual(12);
    for (const name of SECTION_STYLES) expect(namesIn(blocks[name] ?? [])).toEqual(union);
  });

  it("writes back the value from outside any section for what a style leaves alone", () => {
    // flat sets no line width; retro does. Flat must restore the one the root declares.
    expect(styleFile("flat").set["shape.line"]).toBeUndefined();
    expect(styleFile("retro").set["shape.line"]).toBe("{stroke.heavy}");
    const root = /--cl-shape-line: (var\(--cl-[a-z0-9-]+\));/.exec(TOKENS)?.[1];
    expect(root).toBe("var(--cl-stroke-hairline)");
    expect(blockOf("flat")).toContain(`--cl-shape-line: ${root};`);
    expect(blockOf("retro")).toContain("--cl-shape-line: var(--cl-stroke-heavy);");
  });

  it("holds variables only: no measure, no color, no property", () => {
    for (const lines of Object.values(blocks))
      for (const line of lines) expect(line).toMatch(/^--cl-[a-z0-9-]+: var\(--cl-[a-z0-9-]+\);$/);
  });

  it.each(["shape", "depth", "material", "type"])(
    "gives every two styles different %s values",
    (category) => {
      const of = (name: string) =>
        (blocks[name] ?? []).filter((line) => line.startsWith(`--cl-${category}-`)).join("\n");
      for (const name of SECTION_STYLES) expect(of(name)).not.toBe("");
      expect(new Set(SECTION_STYLES.map(of)).size).toBe(SECTION_STYLES.length);
    },
  );
});

describe("generated: numbers", () => {
  it("gives the wheel a ring: an inner radius inside the outer one", () => {
    expect(NUMBERS["cl-color-wheel-inner-radius"]).toBeGreaterThan(0);
    expect(NUMBERS["cl-color-wheel-inner-radius"]).toBeLessThan(
      NUMBERS["cl-color-wheel-outer-radius"],
    );
  });
});
