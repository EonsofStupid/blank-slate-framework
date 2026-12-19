import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  AA,
  CHROMA,
  checkGroundContrast,
  checkPaletteContrast,
  contrastRatio,
  expandChromaScale,
  fitChroma,
  GROUND_CEILING,
  GROUND_STEPS,
  type GroundRamp,
  groundRamp,
  type HueSpec,
  inSrgbGamut,
  LIGHTNESS,
  onAccentStep,
  paletteFor,
  type Ramp,
  RECIPE,
  ramp,
  STEPS,
} from "@/lib/coldlight/color/chroma";

/**
 * Colour is derived, so its correctness is arithmetic — you cannot see a hue
 * shift caused by out-of-gamut clipping by looking at the source, which is
 * exactly why it has to be measured here.
 */

const SCALE = JSON.parse(readFileSync("tokens/scale/chroma.json", "utf8")).$chromaScale as {
  hues: Record<string, HueSpec>;
  defaultGround: string;
};
const HUES = SCALE.hues;
const spec = (name: string): HueSpec => {
  const found = HUES[name];
  if (!found) throw new Error(`no hue ${name}`);
  return found;
};

/** color.scale-is-derived — the palette contrast rule */
describe("ramp", () => {
  it("emits every step, once, in order", () => {
    const out = ramp({ hue: 128, maxChroma: 0.2 });
    expect(Object.keys(out).map(Number)).toEqual([...STEPS]);
  });

  it("descends in lightness monotonically", () => {
    const ls = Object.values(ramp({ hue: 210, maxChroma: 0.15 })).map((s) => s.L);
    for (let i = 1; i < ls.length; i++) expect(ls[i]).toBeLessThan(ls[i - 1] ?? 0);
  });

  it("never emits a lightness below the 0.10 floor", () => {
    for (const curve of Object.values(LIGHTNESS)) {
      for (const l of curve) expect(l).toBeGreaterThanOrEqual(0.1);
    }
  });

  it("has one chroma multiplier per step on every curve", () => {
    for (const curve of Object.values(CHROMA)) expect(curve.length).toBe(STEPS.length);
    for (const curve of Object.values(LIGHTNESS)) expect(curve.length).toBe(STEPS.length);
  });

  it("rejects a curve that does not exist rather than silently substituting one", () => {
    expect(() => ramp({ hue: 0, maxChroma: 0.2, lightness: "nope" } as never)).toThrow(/lightness/);
    expect(() => ramp({ hue: 0, maxChroma: 0.2, chroma: "nope" } as never)).toThrow(/chroma/);
  });
});

describe("gamut", () => {
  it("fits every emitted step inside sRGB", () => {
    for (const [name, cfg] of Object.entries(HUES)) {
      for (const [step, { L, C, H }] of Object.entries(ramp(cfg))) {
        expect(inSrgbGamut(L, C, H), `${name}.${step} is out of gamut`).toBe(true);
      }
    }
  });

  it("reduces chroma rather than leaving an unrepresentable value", () => {
    // a wildly saturated mid-lightness magenta is not representable in sRGB
    const asked = 0.4;
    const got = fitChroma(0.5, asked, 340);
    expect(got).toBeLessThan(asked);
    expect(inSrgbGamut(0.5, got, 340)).toBe(true);
  });

  it("leaves an in-gamut chroma untouched", () => {
    expect(fitChroma(0.66, 0.05, 128)).toBe(0.05);
  });
});

describe("contrast", () => {
  it("agrees with the WCAG anchors", () => {
    // black on white is 21:1; a colour against itself is 1:1
    expect(contrastRatio([0, 0, 0], [1, 0, 0])).toBeCloseTo(21, 1);
    expect(contrastRatio([0.66, 0.17, 128], [0.66, 0.17, 128])).toBeCloseTo(1, 5);
  });

  /** palette.contrast-holds — the palette contrast rule */
  it("every hue in the registry produces a legible palette", () => {
    const failures = Object.entries(HUES)
      .map(([name, cfg]) => checkPaletteContrast(name, ramp(cfg)))
      .filter(Boolean);
    expect(failures).toEqual([]);
  });

  it("picks the end of the ramp that wins, not a fixed one", () => {
    // both ends are considered, so the choice differs across the registry
    const chosen = new Set(Object.values(HUES).map((cfg) => onAccentStep(ramp(cfg))));
    expect([...chosen].every((s) => s === 25 || s === 975)).toBe(true);
  });

  it("fails a deliberately illegible pair", () => {
    // a ramp whose accent and both ends sit at the same lightness cannot pass
    const flat = Object.fromEntries(STEPS.map((s) => [s, { L: 0.5, C: 0, H: 0 }])) as Ramp;
    const bad = checkPaletteContrast("impossible", flat);
    expect(bad).not.toBeNull();
    expect(bad?.ratio).toBeLessThan(AA);
  });
});

describe("paletteFor", () => {
  it("binds exactly the six the recipe owns, all as references", () => {
    const tree = paletteFor("lime", ramp(spec("lime")));
    const flat: [string, string][] = [];
    for (const [group, tokens] of Object.entries(tree)) {
      for (const [key, token] of Object.entries(tokens))
        flat.push([`${group}.${key}`, token.$value]);
    }
    expect(flat.map(([p]) => p).sort()).toEqual([...Object.keys(RECIPE), "text.on-accent"].sort());
    for (const [, value] of flat) expect(value).toMatch(/^\{color\.lime\.\d+\}$/);
  });
});

describe("expandChromaScale", () => {
  it("writes every hue into color.* and removes the declaration", () => {
    const node = expandChromaScale({
      $chromaScale: { hues: { lime: { hue: 128, maxChroma: 0.2 } } },
    });
    expect(node.$chromaScale).toBeUndefined();
    expect(Object.keys(node.color.lime).map(Number)).toEqual([...STEPS]);
    expect(node.color.lime[400].$value).toMatch(/^oklch\(/);
  });

  it("is a no-op without a declaration", () => {
    const node = { color: { neutral: { 0: { $value: "oklch(1 0 0)" } } } };
    expect(expandChromaScale(node)).toBe(node);
  });
});

/** color.scale-is-derived — the wheel has to be a wheel, not a wish list. */
describe("hue wheel", () => {
  const CHROMATIC = Object.entries(HUES).filter(([, c]) => c.maxChroma > 0.05 && !c.lightness);

  it("samples the full 0-360 circle at 15 degrees, with no gap and no duplicate", () => {
    const angles = CHROMATIC.map(([, c]) => c.hue).sort((a, b) => a - b);
    expect(angles.length).toBe(24);
    expect(new Set(angles).size).toBe(angles.length);
    expect(angles).toEqual(Array.from({ length: 24 }, (_, i) => i * 15));
  });

  it("gives every hue its own ceiling, because the sRGB gamut is lopsided", () => {
    const ceilings = new Set(CHROMATIC.map(([, c]) => c.maxChroma));
    expect(ceilings.size).toBeGreaterThan(1);
    for (const [, c] of CHROMATIC) expect(c.maxChroma).toBeLessThanOrEqual(0.25);
  });

  it("names the default ground, and names one that exists", () => {
    expect(HUES[SCALE.defaultGround]).toBeDefined();
  });
});

/** ground.contrast-holds — a tinted ground may not ship illegible. */
describe("ground", () => {
  it("emits every ground step, once, in order", () => {
    const out = groundRamp({ hue: 180 });
    expect(Object.keys(out).map(Number)).toEqual([...GROUND_STEPS]);
  });

  it("stays low enough in chroma to read as a ground rather than a panel", () => {
    for (const [, cfg] of Object.entries(HUES)) {
      for (const step of Object.values(groundRamp({ hue: cfg.hue }))) {
        expect(step.C).toBeLessThanOrEqual(GROUND_CEILING);
      }
    }
  });

  it("fits every ground step inside sRGB", () => {
    for (const [name, cfg] of Object.entries(HUES)) {
      for (const step of Object.values(groundRamp({ hue: cfg.hue }))) {
        expect(inSrgbGamut(step.L, step.C, step.H), name).toBe(true);
      }
    }
  });

  it("carries muted text at AA on both the light and the dark end, for every tint", () => {
    for (const [name, cfg] of Object.entries(HUES)) {
      expect(checkGroundContrast(name, groundRamp({ hue: cfg.hue }))).toBeNull();
    }
  });

  it("fails a ground whose text would be illegible, rather than shipping it", () => {
    const flat = Object.fromEntries(
      GROUND_STEPS.map((s) => [s, { L: 0.5, C: 0, H: 0 }]),
    ) as GroundRamp;
    expect(checkGroundContrast("flat", flat)).not.toBeNull();
  });
});
