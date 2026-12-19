// The chroma scale: one line per hue in tokens/scale/chroma.json becomes every step of its
// ramp, its palette and its ground. The arithmetic is not here. The project hands it in, so
// the build and the browser run one copy and this tool stays free of the project's source.
import { isAbsolute, relative } from "node:path";
import { type } from "arktype";
import { HEADER } from "./formats.ts";
import { formatViolations, type Violation } from "./rules.ts";

interface Color {
  L: number;
  C: number;
  H: number;
}
type Steps = Record<string, Color>;
type TokenTree = { [key: string]: TokenTree | string };

/** What the project's colour module must offer. `HueSpec` is the project's own type. */
export interface ChromaMaths<HueSpec> {
  ramp(spec: HueSpec): Steps;
  groundRamp(spec: { hue: number }): Steps;
  css(color: Color): string;
  paletteFor(name: string, steps: never): Record<string, Record<string, unknown>>;
  checkPaletteContrast(name: string, steps: never): { name: string; ratio: number } | null;
  checkGroundContrast(name: string, steps: never): { name: string; ratio: number } | null;
}

const Scale = type({
  hues: {
    "[string]": {
      hue: "0 <= number < 360",
      maxChroma: "0 < number <= 0.4",
      "lightness?": "string",
      "chroma?": "string",
    },
  },
  defaultGround: "string",
});
type Hue = (typeof Scale.infer)["hues"][string];

const isChromatic = (hue: Hue) => hue.lightness === undefined && hue.chroma === undefined;

/**
 * The parser and the format for a chroma scale. Create one per config: the format writes the
 * registry the parser read in the same build.
 */
export function chromaScale<HueSpec>(maths: ChromaMaths<HueSpec>) {
  let registry: [string, Hue][] = [];
  let ground = "";

  function parse({ contents, filePath }: { contents: string; filePath?: string }) {
    // Style Dictionary hands over an absolute path; findings name files from the project root.
    const given = filePath ?? "tokens/scale";
    const file = (isAbsolute(given) ? relative(process.cwd(), given) : given).replace(/\\/g, "/");
    const node = JSON.parse(contents) as { $chromaScale?: unknown; [key: string]: unknown };
    if (node.$chromaScale === undefined) return node;
    const scale = Scale(node.$chromaScale);
    if (scale instanceof type.errors)
      throw new Error(`The chroma scale in ${file} is not valid: ${scale.summary}`);

    registry = Object.entries(scale.hues).sort(([a], [b]) => a.localeCompare(b));
    ground = scale.defaultGround;
    const color: TokenTree = { $type: "color" };
    const palette: TokenTree = { $type: "color" };
    const grounds: TokenTree = { $type: "color" };
    const failed: Violation[] = [];

    for (const [name, hue] of registry) {
      const steps = maths.ramp(hue as HueSpec);
      const base = maths.groundRamp({ hue: hue.hue });
      const literal = (ramp: Steps) =>
        Object.fromEntries(
          Object.entries(ramp).map(([step, value]) => [step, { $value: maths.css(value) }]),
        );
      color[name] = literal(steps);
      grounds[name] = literal(base);
      palette[name] = maths.paletteFor(name, steps as never) as TokenTree;
      if (maths.checkPaletteContrast(name, steps as never))
        failed.push({ rule: "RF200", path: `palette.${name}`, file });
      if (maths.checkGroundContrast(name, base as never))
        failed.push({ rule: "RF200", path: `ground.${name}`, file });
    }
    if (failed.length > 0) throw new Error(formatViolations(failed));

    // The wheel's ring: one stop per chromatic hue at its own angle, closed at 360 degrees.
    const ring = registry
      .filter(([, hue]) => isChromatic(hue))
      .sort(([, a], [, b]) => a.hue - b.hue)
      .map(([, hue]) => ({
        angle: hue.hue,
        value: maths.css(maths.ramp(hue as HueSpec)["500"] as Color),
      }));
    const first = ring[0];
    const stops = [...ring, ...(first ? [{ ...first, angle: 360 }] : [])]
      .map((stop) => `${stop.value} ${stop.angle}deg`)
      .join(", ");

    const { $chromaScale: _scale, ...rest } = node;
    return {
      ...rest,
      color,
      palette,
      ground: grounds,
      wheel: { ring: { $type: "gradient", $value: `conic-gradient(from 90deg, ${stops})` } },
    };
  }

  /** hues.ts: the registry the browser reads, sorted by name. */
  function huesFormat(): string {
    return [
      `// ${HEADER}`,
      'import type { HueSpec } from "../color/chroma";',
      "",
      `export const HUE_REGISTRY: Readonly<Record<string, HueSpec>> = ${JSON.stringify(Object.fromEntries(registry), null, 2)};`,
      "",
      `export const DEFAULT_GROUND = ${JSON.stringify(ground)};`,
      "",
    ].join("\n");
  }

  return { parser: { pattern: /scale[\\/][^\\/]+\.json$/, parser: parse }, huesFormat };
}
