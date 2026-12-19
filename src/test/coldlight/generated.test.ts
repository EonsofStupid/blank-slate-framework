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

const SCALE = JSON.parse(readFileSync("tokens/scale/chroma.json", "utf8")).$chromaScale as {
  hues: Record<string, HueSpec>;
  defaultGround: string;
};
const TOKENS = readFileSync("src/styles/tokens.css", "utf8");
const RULES = readFileSync("src/styles/components.css", "utf8");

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
    const selectors = lines.filter((line) => /^ {2}\[/.test(line));
    expect(selectors.length).toBeGreaterThan(20);
    for (const selector of selectors)
      expect(selector).toMatch(
        /^ {2}\[data-cl-component="[a-z-]+"\](:not\(\[data-cl-part\]\)|\[data-cl-part="[a-z-]+"\])(\[data-[a-z-]+(="[a-z-]+")?\])*( \{|,)$/,
      );
  });

  it("gives every property a value built from the kind's own variables, and no raw measure", () => {
    const declarations = lines.filter((line) => /^ {4}[a-z]/.test(line));
    expect(declarations.length).toBeGreaterThan(50);
    const selfVar = /var\(--cl-[a-z0-9-]+\)/g;
    for (const line of declarations) {
      const value = line.slice(line.indexOf(":") + 1, -1).trim();
      const rest = value
        .replace(selfVar, "")
        .replace(/color-mix\(in oklch, {2}calc\( \* 100%\), transparent\)/, "")
        .replace(/^0 0 {2}$/, "")
        .replace(/^blur\(\)$/, "");
      expect(rest, line).toMatch(/^[a-z-]*$/);
    }
  });

  it("declares each kind's variables as references, never as copied values", () => {
    const own = lines.filter((line) => /^ {4}--cl-/.test(line));
    expect(own.length).toBeGreaterThan(50);
    for (const line of own) expect(line).toMatch(/^ {4}--cl-[a-z0-9-]+: var\(--cl-[a-z0-9-]+\);$/);
  });
});

describe("generated: numbers", () => {
  it("gives the wheel a ring: an inner radius inside the outer one", () => {
    expect(NUMBERS["cl-color-wheel-inner-radius"]).toBeGreaterThan(0);
    expect(NUMBERS["cl-color-wheel-inner-radius"]).toBeLessThan(
      NUMBERS["cl-color-wheel-outer-radius"],
    );
  });
});
