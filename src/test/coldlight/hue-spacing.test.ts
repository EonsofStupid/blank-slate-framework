import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { HueSpec } from "@/lib/coldlight/color/chroma";
import { hueDistance, NEAR_HUE_DEGREES, nearHues } from "@/lib/coldlight/color/hue-spacing";

const REGISTRY: Record<string, HueSpec> = JSON.parse(
  readFileSync("tokens/scale/chroma.json", "utf8"),
).$chromaScale.hues;

describe("hue spacing", () => {
  it("measures the short way round the circle", () => {
    expect(hueDistance(355, 5)).toBe(10);
    expect(hueDistance(5, 355)).toBe(10);
    expect(hueDistance(0, 180)).toBe(180);
    expect(hueDistance(-30, 330)).toBe(0);
  });

  it("accepts any angle and warns only inside the threshold", () => {
    // crimson sits at 0: 9.9 warns, 10 does not
    expect(nearHues({ hue: 9.9, maxChroma: 0.2 }, REGISTRY).map((n) => n.name)).toContain(
      "crimson",
    );
    expect(nearHues({ hue: 7.5, maxChroma: 0.2 }, REGISTRY).map((n) => n.name)).toEqual([
      "crimson",
      "rose",
    ]);
    expect(
      nearHues({ hue: NEAR_HUE_DEGREES, maxChroma: 0.2 }, REGISTRY).map((n) => n.name),
    ).toEqual(["rose"]);
  });

  it("never warns a hue about itself", () => {
    expect(
      nearHues(new Map(Object.entries(REGISTRY)).get("teal") as HueSpec, REGISTRY, "teal"),
    ).toEqual([]);
  });

  it("compares only hues on the same curves", () => {
    // phosphor shares cyan's 210 degrees on the high-contrast curve: a different ramp
    expect(nearHues({ hue: 210, maxChroma: 0.15 }, REGISTRY, "cyan")).toEqual([]);
    expect(
      nearHues({ hue: 212, maxChroma: 0.18, lightness: "high-contrast" }, REGISTRY).map(
        (n) => n.name,
      ),
    ).toEqual(["phosphor"]);
  });

  it("finds no near-duplicates in the shipped wheel", () => {
    for (const [name, spec] of Object.entries(REGISTRY)) {
      expect(nearHues(spec, REGISTRY, name), name).toEqual([]);
    }
  });
});
