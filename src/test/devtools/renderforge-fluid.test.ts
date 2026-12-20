// @vitest-environment node
// The fluid scale end to end: the authored steps stay plain lengths in the token tree, the
// parser writes one token per axis, and only the CSS platform's transform writes clamp().
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  FLUID_AXES,
  FLUID_EXTENSION,
  fluidClamp,
  fluidClampTransform,
  fluidOf,
  parseFluidScale,
} from "../../../devtools/renderforge";

const SOURCE = "tokens/scale/fluid/steps.json";
const TOKENS_CSS = readFileSync("src/styles/tokens.css", "utf8");
const MANIFEST = readFileSync("src/lib/coldlight/generated/manifest.json", "utf8");
const AUTHORED = JSON.parse(readFileSync(SOURCE, "utf8")).$fluidScale as {
  viewport: Record<string, { from: string; to: string }>;
  scales: Record<string, Record<string, { min: string; max: string }>>;
};

/** What clamp() gives at one viewport size, in rem, read back out of the CSS it wrote. */
function evaluate(css: string, viewportRem: number): number {
  const match = /^clamp\(([\d.]+)rem, ([\d.]+)v[ib](?: ([+-]) ([\d.]+)rem)?, ([\d.]+)rem\)$/.exec(
    css,
  );
  if (!match) return Number(css.replace("rem", ""));
  const [, low, slope, sign, offset, high] = match;
  const preferred =
    (Number(slope) / 100) * viewportRem + (sign === "-" ? -1 : 1) * Number(offset ?? 0);
  return Math.min(Math.max(preferred, Number(low)), Number(high));
}

const scale = (
  scales: Record<string, unknown>,
  viewport: Record<string, unknown> = {
    inline: { from: "20rem", to: "90rem" },
    block: { from: "30rem", to: "60rem" },
  },
) => JSON.stringify({ $fluidScale: { viewport, scales } });

describe("renderforge: fluid clamp", () => {
  it("is the smallest value up to the range, the largest after it, and a line between", () => {
    const fluid = { min: "1rem", max: "2rem", from: "20rem", to: "90rem", axis: "inline" } as const;
    const css = fluidClamp(fluid);
    expect(css).toBe("clamp(1rem, 1.4286vi + 0.7143rem, 2rem)");
    expect(evaluate(css, 10)).toBe(1);
    expect(evaluate(css, 20)).toBeCloseTo(1, 3);
    expect(evaluate(css, 55)).toBeCloseTo(1.5, 3);
    expect(evaluate(css, 90)).toBeCloseTo(2, 3);
    expect(evaluate(css, 200)).toBe(2);
  });

  it("follows the block axis with vb, and writes a plain length when nothing grows", () => {
    expect(
      fluidClamp({ min: "1rem", max: "3rem", from: "30rem", to: "60rem", axis: "block" }),
    ).toBe("clamp(1rem, 6.6667vb - 1rem, 3rem)");
    expect(fluidClamp({ min: "0rem", max: "0rem", from: "1rem", to: "2rem", axis: "inline" })).toBe(
      "0rem",
    );
  });

  it("puts the smaller bound first when a value shrinks as the viewport grows", () => {
    const css = fluidClamp({
      min: "2rem",
      max: "1rem",
      from: "20rem",
      to: "40rem",
      axis: "inline",
    });
    expect(css.startsWith("clamp(1rem,")).toBe(true);
    expect(css.endsWith(", 2rem)")).toBe(true);
  });
});

describe("renderforge: the fluid scale parser", () => {
  it("writes each step once per axis, holding plain lengths and the range as data", () => {
    const tree = parseFluidScale({
      contents: scale({ space: { roomy: { min: "1rem", max: "2rem" } } }),
      filePath: "tokens/scale/fluid/x.json",
    }) as {
      space: { $type: string } & Record<
        string,
        { roomy: { $value: string; $extensions: unknown } }
      >;
      fluid: { viewport: { inline: unknown } };
    };
    for (const axis of FLUID_AXES) {
      const token = tree.space[axis]?.roomy as { $value: string; $extensions: unknown };
      expect(token.$value).toBe("1rem");
      expect(JSON.stringify(token)).not.toContain("clamp");
      expect(fluidOf(token)).toEqual({
        min: "1rem",
        max: "2rem",
        from: axis === "inline" ? "20rem" : "30rem",
        to: axis === "inline" ? "90rem" : "60rem",
        axis,
      });
    }
    expect(tree.space.$type).toBe("dimension");
    expect(tree.fluid.viewport.inline).toEqual({
      from: { $value: "20rem" },
      to: { $value: "90rem" },
    });
  });

  it("leaves a file without a fluid scale alone", () => {
    const plain = { size: { $type: "dimension", a: { $value: "1rem" } } };
    expect(parseFluidScale({ contents: JSON.stringify(plain) })).toEqual(plain);
  });

  it.each([
    ["a length that is not rem", scale({ space: { a: { min: "4px", max: "8px" } } })],
    ["a bare number", scale({ space: { a: { min: "1", max: "2" } } })],
    [
      "a clamp() written by hand",
      scale({ space: { a: { min: "clamp(1rem, 2vi, 3rem)", max: "3rem" } } }),
    ],
    ["a step with no largest value", scale({ space: { a: { min: "1rem" } } })],
    [
      "a range that shrinks",
      scale(
        { space: { a: { min: "1rem", max: "2rem" } } },
        {
          inline: { from: "90rem", to: "20rem" },
          block: { from: "30rem", to: "60rem" },
        },
      ),
    ],
    ["a scale named fluid", scale({ fluid: { a: { min: "1rem", max: "2rem" } } })],
  ])("refuses %s", (_label, contents) => {
    expect(() => parseFluidScale({ contents, filePath: SOURCE })).toThrow(/fluid scale/);
  });

  it("only rewrites tokens that carry fluid data", () => {
    expect(fluidClampTransform.filter({})).toBe(false);
    const token = {
      $extensions: {
        [FLUID_EXTENSION]: { min: "1rem", max: "2rem", from: "20rem", to: "90rem", axis: "inline" },
      },
    };
    expect(fluidClampTransform.filter(token)).toBe(true);
    expect(fluidClampTransform.transform(token)).toBe(fluidClamp(fluidOf(token) as never));
  });
});

describe("renderforge: this repository's fluid scales", () => {
  it("authors space and text size, each written for both axes as clamp() in the stylesheet", () => {
    expect(Object.keys(AUTHORED.scales).sort()).toEqual(["space", "text-size"]);
    for (const [name, steps] of Object.entries(AUTHORED.scales))
      for (const [step, bounds] of Object.entries(steps))
        for (const axis of FLUID_AXES) {
          const range = AUTHORED.viewport[axis] as { from: string; to: string };
          const css = fluidClamp({ ...bounds, ...range, axis });
          expect(TOKENS_CSS).toContain(`--cl-${name}-${axis}-${step}: ${css};`);
          const from = Number(range.from.replace("rem", ""));
          const to = Number(range.to.replace("rem", ""));
          expect(evaluate(css, from), `${name}.${axis}.${step}`).toBeCloseTo(
            Number(bounds.min.replace("rem", "")),
            3,
          );
          expect(evaluate(css, to), `${name}.${axis}.${step}`).toBeCloseTo(
            Number(bounds.max.replace("rem", "")),
            3,
          );
        }
  });

  it("keeps clamp() out of the token source and the manifest", () => {
    const values = JSON.stringify({ viewport: AUTHORED.viewport, scales: AUTHORED.scales });
    expect(values).not.toMatch(/clamp\(|[0-9]v[iwhb]\b/);
    expect(MANIFEST).not.toContain("clamp(");
  });

  it("grows each step: the largest value is never below the smallest", () => {
    for (const steps of Object.values(AUTHORED.scales))
      for (const bounds of Object.values(steps))
        expect(Number(bounds.max.replace("rem", ""))).toBeGreaterThanOrEqual(
          Number(bounds.min.replace("rem", "")),
        );
  });
});
