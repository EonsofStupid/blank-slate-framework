// The fluid scale: one line per step in tokens/scale/fluid/ becomes a token per axis that
// grows from a smallest to a largest value as the viewport grows. The tokens stay
// platform-neutral: each holds its smallest value and carries the largest value, the viewport
// range and the axis as plain data. Only the `renderforge/fluid-clamp` transform, which a CSS
// platform lists, writes `clamp()`.
import { isAbsolute, relative } from "node:path";
import { type } from "arktype";

/** Where a fluid token keeps its plain data. */
export const FLUID_EXTENSION = "renderforge.fluid";

export const FLUID_AXES = ["inline", "block"] as const;
export type FluidAxis = (typeof FLUID_AXES)[number];

/** The viewport unit that follows each axis, whatever the writing mode. */
const UNIT: Record<FluidAxis, string> = { inline: "vi", block: "vb" };

const REM = /^(0|[0-9]+(\.[0-9]+)?)rem$/;
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

const Range = type({ from: REM, to: REM });
const Scale = type({
  viewport: { inline: Range, block: Range },
  scales: { "[string]": { "[string]": { min: REM, max: REM } } },
});

/** What one fluid token carries besides its smallest value. */
export interface Fluid {
  min: string;
  max: string;
  /** The viewport size at which the value is still `min`. */
  from: string;
  /** The viewport size from which the value is `max`. */
  to: string;
  axis: FluidAxis;
}

const FluidData = type({
  min: REM,
  max: REM,
  from: REM,
  to: REM,
  axis: "'inline' | 'block'",
});

const rem = (value: string) => Number(value.slice(0, -3));
const round = (value: number) => Number(value.toFixed(4));

/**
 * The CSS for one fluid value: `min` up to the viewport size `from`, `max` from `to`, and a
 * straight line between. The slope is in a viewport unit and the offset in rem, so a reader's
 * own font size still scales the result.
 */
export function fluidClamp(fluid: Fluid): string {
  const [min, max, from, to] = [fluid.min, fluid.max, fluid.from, fluid.to].map(rem) as [
    number,
    number,
    number,
    number,
  ];
  if (min === max) return `${min}rem`;
  if (to <= from) throw new Error(`A fluid range must grow: from ${fluid.from} to ${fluid.to}.`);
  const slope = (max - min) / (to - from);
  const offset = round(min - slope * from);
  const growth = `${round(slope * 100)}${UNIT[fluid.axis]}`;
  const sign = offset < 0 ? "-" : "+";
  const preferred = offset === 0 ? growth : `${growth} ${sign} ${Math.abs(offset)}rem`;
  // clamp() wants its smaller bound first, whichever way the value moves.
  return `clamp(${Math.min(min, max)}rem, ${preferred}, ${Math.max(min, max)}rem)`;
}

type TokenTree = { [key: string]: TokenTree | string | Fluid };

/** The fluid data a token carries, or undefined when it is not a fluid token. */
export function fluidOf(token: { $extensions?: unknown }): Fluid | undefined {
  const extensions = token.$extensions as Record<string, unknown> | undefined;
  const data = extensions?.[FLUID_EXTENSION];
  if (data === undefined) return undefined;
  const fluid = FluidData(data);
  if (fluid instanceof type.errors)
    throw new Error(`A fluid token carries data that is not valid: ${fluid.summary}`);
  return fluid;
}

/**
 * The parser for tokens/scale/fluid/*.json. For every scale it writes `<scale>.<axis>.<step>`,
 * once per axis, and the viewport range as `fluid.viewport.<axis>.from` and `.to`.
 */
export function parseFluidScale({ contents, filePath }: { contents: string; filePath?: string }) {
  const given = filePath ?? "tokens/scale/fluid";
  const file = (isAbsolute(given) ? relative(process.cwd(), given) : given).replace(/\\/g, "/");
  const node = JSON.parse(contents) as { $fluidScale?: unknown; [key: string]: unknown };
  if (node.$fluidScale === undefined) return node;
  const scale = Scale(node.$fluidScale);
  if (scale instanceof type.errors)
    throw new Error(`The fluid scale in ${file} is not valid: ${scale.summary}`);

  const out: TokenTree = {};
  const viewport: TokenTree = {};
  for (const axis of FLUID_AXES) {
    const range = scale.viewport[axis];
    if (rem(range.to) <= rem(range.from))
      throw new Error(`The fluid scale in ${file} is not valid: viewport.${axis} must grow.`);
    viewport[axis] = { from: { $value: range.from }, to: { $value: range.to } };
  }
  out.fluid = { viewport: { $type: "dimension", ...viewport } };

  for (const [name, steps] of Object.entries(scale.scales)) {
    if (!NAME.test(name) || name === "fluid")
      throw new Error(`The fluid scale in ${file} is not valid: "${name}" is not a scale name.`);
    const group: TokenTree = { $type: "dimension" };
    for (const axis of FLUID_AXES) {
      const range = scale.viewport[axis];
      group[axis] = Object.fromEntries(
        Object.entries(steps).map(([step, bounds]) => [
          step,
          {
            $value: bounds.min,
            $extensions: {
              [FLUID_EXTENSION]: { ...bounds, from: range.from, to: range.to, axis },
            },
          },
        ]),
      ) as TokenTree;
    }
    out[name] = group;
  }
  const { $fluidScale: _scale, ...rest } = node;
  return { ...rest, ...out };
}

/** Registered as the `renderforge/fluid-scale` parser. It reads only tokens/scale/fluid/. */
export const fluidScaleParser = {
  pattern: /scale[\\/]fluid[\\/][^\\/]+\.json$/,
  parser: parseFluidScale,
};

/**
 * Registered as the `renderforge/fluid-clamp` transform. A platform that lists it gets
 * `clamp()`; one that does not gets each token's smallest value, a plain length.
 */
export const fluidClampTransform = {
  type: "value" as const,
  filter: (token: { $extensions?: unknown }) => fluidOf(token) !== undefined,
  transform: (token: { $extensions?: unknown }) => fluidClamp(fluidOf(token) as Fluid),
};
