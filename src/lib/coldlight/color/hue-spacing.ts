/**
 * Hue spacing on the colour wheel — any angle is allowed, a crowded one warns.
 *
 * tokens/scale/chroma.json spaces its 24 chromatic hues 15 degrees apart
 * because OKLCH's just-noticeable hue difference is roughly 8-12 degrees at
 * mid lightness. The wheel does not snap to that grid: the operator may place a
 * hue at any angle. It warns when the new angle sits within NEAR_HUE_DEGREES of
 * a registered hue, because two hues that close read as one colour with two
 * names, and every palette and material built from them doubles for nothing.
 *
 * Only hues on the same curves are compared. A neutral (graphite, slate) or a
 * high-contrast hue (signal, phosphor) shares an angle with a brand hue on
 * purpose — it is a different ramp, not a near-duplicate.
 */
import type { ChromaCurve, HueSpec, LightnessCurve } from "./chroma";

/** Upper end of OKLCH's just-noticeable hue difference. */
export const NEAR_HUE_DEGREES = 10;

/** Shortest distance between two angles on the circle, 0..180. */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

export interface NearHue {
  name: string;
  hue: number;
  distance: number;
}

const curves = (spec: HueSpec): [LightnessCurve, ChromaCurve] => [
  spec.lightness ?? "brand",
  spec.chroma ?? "linear-to-500",
];

/**
 * Registered hues closer than NEAR_HUE_DEGREES to `candidate`, nearest first.
 * `self` names the hue being edited, so moving a hue never warns about itself.
 * An empty result means no warning.
 */
export function nearHues(
  candidate: HueSpec,
  registry: Readonly<Record<string, HueSpec>>,
  self?: string,
): NearHue[] {
  const [cl, cc] = curves(candidate);
  const out: NearHue[] = [];
  for (const [name, spec] of Object.entries(registry)) {
    if (name === self) continue;
    const [l, c] = curves(spec);
    if (l !== cl || c !== cc) continue;
    const distance = hueDistance(candidate.hue, spec.hue);
    if (distance < NEAR_HUE_DEGREES) out.push({ name, hue: spec.hue, distance });
  }
  return out.sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name));
}
